/**
 * ─── Thực đơn do trợ lý AI đọc từ ảnh — xử lý thuần (không React) ───────────────
 *
 * AI trả về `updates` theo đúng cấu trúc schema của từng template (mỗi mẫu 1 kiểu: danh sách phẳng
 * `menu.items`, nhóm `menu.groups[i].items`, nhóm cố định `menu.coffee.items`...). Module này không
 * biết từng kiểu — chỉ nhận ra "mảng object có name + price" ở BẤT KỲ đâu trong `updates`, rồi:
 *
 * 1. `findMenuLists`        — liệt kê các danh sách món đó (để xem trước + biết path cần thay).
 * 2. `normalizeImportedMenus` — chuẩn hoá từng món cho khớp cách template đọc dữ liệu:
 *    - ĐỦ MỌI field như món mẫu trong schema (thiếu → rỗng). Bắt buộc, vì lúc hiển thị template gộp món
 *      của chủ quán lên món MẪU cùng vị trí (`deepMerge`): field nào thiếu sẽ "mượn" chữ của món mẫu
 *      (vd món đầu tiên mang nhãn "HOT" của mẫu, hay nhóm cũ của món mẫu).
 *    - `_sample: -1` — món do chủ quán nhập (xem quy ước ở `_shared/menu/menuData.ts`) → không bao giờ
 *      mượn ảnh mẫu của món mẫu cùng vị trí; thiếu ảnh thì template hiện ô minh hoạ theo tên món.
 * 3. `omitMenuLists`        — bản `updates` đã bỏ các danh sách món, để phần xem trước thông thường
 *    chỉ còn liệt kê thay đổi khác (tên nhóm, tiêu đề...).
 * 4. `menuPhotoKeyMatcher`  — nhận diện key ảnh THEO VỊ TRÍ của các danh sách bị thay (`menu_items_3`),
 *    để gỡ ảnh cũ của món cũ khỏi vị trí mà món mới chiếm.
 * 5. `applyAssistantUpdate` — gộp 1 đề xuất đã được chủ quán bấm "Áp dụng" vào nội dung + ảnh của site.
 */

import { deepMerge } from './deepMerge';

type Obj = Record<string, unknown>;

export interface MenuList {
  /** Đường dẫn tới mảng món trong `updates`, vd ["menu", "groups", "0", "items"] */
  path: string[];
  /** Chính mảng trong cây `updates` (cùng tham chiếu — sửa phần tử tại chỗ sẽ ghi vào `updates`) */
  items: Obj[];
  /** Tên nhóm: `title` của object chứa mảng (menu.groups[i].title), hoặc tên khoá nhóm (signature/coffee...) */
  groupTitle?: string;
}

function isObj(v: unknown): v is Obj {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** Mảng món: ≥ 1 phần tử, mọi phần tử là object có `name` chuỗi, và có ít nhất 1 phần tử có `price` */
function isMenuArray(node: unknown[]): node is Obj[] {
  return (
    node.length > 0 &&
    node.every(el => isObj(el) && typeof el.name === 'string') &&
    node.some(el => 'price' in (el as Obj))
  );
}

export function getAtPath(root: unknown, path: readonly string[]): unknown {
  let cur: unknown = root;
  for (const key of path) {
    if (Array.isArray(cur)) cur = cur[Number(key)];
    else if (isObj(cur)) cur = cur[key];
    else return undefined;
  }
  return cur;
}

/**
 * Tên nhóm của 1 danh sách món. `title` của object chứa mảng CHỈ là tên nhóm khi object đó là 1 nhóm:
 *   - phần tử của mảng nhóm        menu.groups[2]  { title, items }
 *   - 1 trong ≥ 2 nhóm cố định     menu.coffee / menu.tea  { title, items }
 * Còn với danh sách phẳng `menu.items`, `menu.title` là tiêu đề CẢ mục thực đơn (không phải nhóm).
 */
function groupTitleOf(root: Obj, path: string[]): string | undefined {
  const container = getAtPath(root, path.slice(0, -1));
  const grand = getAtPath(root, path.slice(0, -2));
  const key = path[path.length - 1] ?? '';

  const title = isObj(container) && typeof container.title === 'string' ? container.title.trim() : '';
  if (title) {
    const isGroupInArray = Array.isArray(grand);
    const isOneOfFixedGroups =
      isObj(grand) && Object.values(grand).filter(v => isObj(v) && Array.isArray(v.items)).length >= 2;
    return isGroupInArray || isOneOfFixedGroups ? title : undefined;
  }
  // Nhóm cố định dạng object keyed không có `title` (menuSection.items.signature) → dùng tên khoá
  return key && key !== 'items' && !/^\d+$/.test(key) ? key : undefined;
}

export function findMenuLists(updates: Obj): MenuList[] {
  const out: MenuList[] = [];

  const walk = (node: unknown, path: string[]) => {
    if (Array.isArray(node)) {
      if (isMenuArray(node)) {
        out.push({ path, items: node, groupTitle: groupTitleOf(updates, path) });
        return;
      }
      node.forEach((child, i) => walk(child, [...path, String(i)]));
      return;
    }
    if (isObj(node)) {
      for (const [k, v] of Object.entries(node)) walk(v, [...path, k]);
    }
  };

  walk(updates, []);
  return out;
}

/** Giá trị rỗng cùng kiểu với mẫu: chuỗi → '', số → 0, bool → false, mảng → [] (object lồng nhau bỏ qua) */
function emptyLike(sample: unknown): unknown {
  if (typeof sample === 'string') return '';
  if (typeof sample === 'number') return 0;
  if (typeof sample === 'boolean') return false;
  if (Array.isArray(sample)) return [];
  return undefined;
}

/** Khung field của món theo món mẫu trong schema: { name:'', price:'', desc:'', badge:'' ... } */
function itemShape(sampleList: unknown): Obj {
  const shape: Obj = {};
  if (!Array.isArray(sampleList)) return shape;
  for (const sample of sampleList) {
    if (!isObj(sample)) continue;
    for (const [k, v] of Object.entries(sample)) {
      if (k.startsWith('_') || k in shape) continue;
      const empty = emptyLike(v);
      if (empty !== undefined) shape[k] = empty;
    }
  }
  return shape;
}

const TEXT_KEYS = new Set(['name', 'price', 'desc', 'category', 'badge', 'tag']);

function normalizeItem(item: Obj, shape: Obj): Obj {
  const out: Obj = {};
  for (const [k, v] of Object.entries(item)) {
    if (typeof v === 'string') out[k] = v.replace(/\s+/g, ' ').trim();
    // AI đôi khi trả giá dạng số (99000) — các field chữ luôn lưu chuỗi
    else if (typeof v === 'number' && TEXT_KEYS.has(k)) out[k] = String(v);
    else out[k] = v;
  }
  for (const [k, empty] of Object.entries(shape)) {
    if (out[k] === undefined || out[k] === null) out[k] = empty;
  }
  out._sample = -1;
  return out;
}

/** Chuẩn hoá mọi danh sách món trong `updates` (xem ghi chú đầu file). Trả bản MỚI, không sửa bản gốc. */
export function normalizeImportedMenus(updates: Obj, schema: Obj): Obj {
  const clone = JSON.parse(JSON.stringify(updates)) as Obj;
  for (const list of findMenuLists(clone)) {
    const shape = itemShape(getAtPath(schema, list.path));
    list.items.forEach((item, i) => {
      list.items[i] = normalizeItem(item, shape);
    });
  }
  return clone;
}

/** `updates` đã gỡ các danh sách món và tên nhóm của chúng (phần còn lại: tiêu đề mục, nhãn tab...) */
export function omitMenuLists(updates: Obj): Obj {
  const clone = JSON.parse(JSON.stringify(updates)) as Obj;
  for (const list of findMenuLists(clone)) {
    const parent = getAtPath(clone, list.path.slice(0, -1));
    const key = list.path[list.path.length - 1];
    if (Array.isArray(parent)) parent[Number(key)] = null;
    else if (isObj(parent)) {
      delete parent[key];
      // Tên nhóm đã hiện làm tiêu đề từng mục trong bản xem trước danh sách món → khỏi lặp lại ở "thay đổi khác"
      if (list.groupTitle && typeof parent.title === 'string' && parent.title.trim() === list.groupTitle) delete parent.title;
    }
  }
  return clone;
}

/** Key ảnh theo vị trí của món trong các danh sách này: ["menu","items"] → "menu_items_<số>" */
export function menuPhotoKeyMatcher(listPaths: readonly (readonly string[])[]): (imageKey: string) => boolean {
  const prefixes = listPaths.map(p => `${p.join('_')}_`);
  return imageKey => prefixes.some(prefix => imageKey.startsWith(prefix) && /^\d+$/.test(imageKey.slice(prefix.length)));
}

/** Tuỳ chọn kèm theo khi áp dụng đề xuất của trợ lý AI */
export interface AiApplyOptions {
  /** Đường dẫn các danh sách món bị thay hẳn bằng thực đơn đọc từ ảnh, vd [["menu","items"]] */
  replacedMenuPaths?: string[][];
}

/**
 * Áp dụng đề xuất AI vào tab ngôn ngữ đang sửa: gộp `updates` vào `customData` (mảng được THAY theo độ dài
 * của đề xuất — xem `deepMerge`) và, với thực đơn đọc từ ảnh, gỡ ảnh chủ quán đã tải cho các món CŨ.
 * Ảnh món lưu THEO VỊ TRÍ (`menu_items_3`) nên nếu giữ lại, ảnh của món cũ sẽ dính sang món mới chiếm vị
 * trí đó (ảnh cà phê cạnh tên "Sashimi"); gỡ đi thì món mới hiện ô minh hoạ theo tên món. Trả bản MỚI.
 */
export function applyAssistantUpdate(
  current: { customData: Obj; images: Record<string, string> },
  updates: Obj,
  options?: AiApplyOptions,
): { customData: Obj; images: Record<string, string> } {
  const customData = deepMerge(current.customData, updates);
  const isStaleMenuPhoto = options?.replacedMenuPaths?.length ? menuPhotoKeyMatcher(options.replacedMenuPaths) : null;
  const images = isStaleMenuPhoto
    ? Object.fromEntries(Object.entries(current.images).filter(([key]) => !isStaleMenuPhoto(key)))
    : current.images;
  return { customData, images };
}
