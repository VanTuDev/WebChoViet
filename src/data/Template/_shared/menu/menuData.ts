/**
 * ─── Dữ liệu danh sách món co giãn — tiện ích thuần (không React) ───────────────
 *
 * Quy ước dùng chung giữa template ↔ Template Editor ↔ nhập menu bằng AI:
 *
 * 1. ẢNH THEO VỊ TRÍ — ảnh chủ quán tải cho món thứ i của danh sách `menu.items` lưu ở
 *    `site.images["menu_items_<i>"]` (path nối bằng "_", giống quy ước cũ của EditorPanel).
 *    Editor tự dời key khi xoá/đổi thứ tự món.
 *
 * 2. `_sample` — món này có nguồn gốc là món MẪU thứ mấy của template (để giữ đúng ảnh mẫu
 *    khi chủ quán xoá/đổi thứ tự): số ≥ 0 = món mẫu tại chỉ số đó; -1 = món của chủ quán
 *    (thêm tay / nhập từ ảnh menu) → không bao giờ mượn ảnh mẫu; không có field = dữ liệu cũ,
 *    coi như món mẫu tại đúng vị trí hiện tại (hành vi trước đây).
 *
 * 3. `category` — nhóm của món trong danh sách phẳng; khi món có ≥ 2 nhóm khác nhau, template
 *    hiện tab lọc theo nhóm thật (xem `deriveCategories`).
 */

/** Key ảnh theo vị trí: ('menu.items', 3) → "menu_items_3" */
export function menuImageKey(path: string, index: number): string {
  return `${path.split('.').join('_')}_${index}`;
}

/** Chỉ số món mẫu gốc của item (xem quy ước `_sample` ở đầu file); -1 = không có ảnh mẫu */
export function sampleIndexOf(item: unknown, index: number): number {
  const raw = item && typeof item === 'object' ? (item as Record<string, unknown>)._sample : undefined;
  return typeof raw === 'number' && Number.isInteger(raw) ? raw : index;
}

export interface MenuImageSource {
  /** Đường dẫn danh sách, vd "menu.items" hoặc "menu.groups.0.items" */
  path: string;
  /** Ảnh mặc định của template theo thứ tự món mẫu */
  defaults?: readonly (string | undefined)[];
  /** Key slot ảnh cũ trong mục "Ảnh" của editor theo thứ tự món mẫu, vd ["drink1","drink2"] */
  legacyKeys?: readonly (string | undefined)[];
}

/**
 * Tạo hàm tra ảnh cho món: ảnh chủ quán tải theo vị trí → ảnh slot cũ của đúng món mẫu →
 * ảnh mặc định của món mẫu → undefined (template hiện ô minh hoạ `MenuPhoto`).
 */
export function createMenuImageResolver(images: Record<string, string>) {
  return (source: MenuImageSource, index: number, item: unknown): string | undefined => {
    const custom = images[menuImageKey(source.path, index)];
    if (custom) return custom;
    const s = sampleIndexOf(item, index);
    if (s < 0) return undefined;
    const legacyKey = source.legacyKeys?.[s];
    if (legacyKey && images[legacyKey]) return images[legacyKey];
    return source.defaults?.[s] || undefined;
  };
}

/** Món có phải món mẫu gốc không (để giữ badge/nhãn trang trí chỉ dành cho món mẫu) */
export function isSampleAt(item: unknown, index: number, sampleIndex: number): boolean {
  return sampleIndexOf(item, index) === sampleIndex;
}

/** Nhóm món thật trong danh sách phẳng — theo thứ tự xuất hiện, bỏ trống/trùng */
export function deriveCategories<T>(items: readonly T[], getCategory: (item: T) => unknown): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const raw = getCategory(item);
    const cat = typeof raw === 'string' ? raw.trim() : '';
    if (cat && !seen.has(cat.toLowerCase())) {
      seen.add(cat.toLowerCase());
      out.push(cat);
    }
  }
  return out;
}

/** Danh sách có thật sự chia nhóm không (≥ 2 nhóm) — đủ điều kiện hiện tab lọc thật */
export function hasRealCategories(categories: readonly string[]): boolean {
  return categories.length >= 2;
}

/** Lọc món theo nhóm (null = tất cả), giữ chỉ số gốc để data-field/ảnh trỏ đúng món */
export function filterByCategory<T>(
  items: readonly T[],
  category: string | null,
  getCategory: (item: T) => unknown,
): { item: T; index: number }[] {
  const wanted = category?.trim().toLowerCase() ?? null;
  const out: { item: T; index: number }[] = [];
  items.forEach((item, index) => {
    if (wanted === null) {
      out.push({ item, index });
      return;
    }
    const raw = getCategory(item);
    if (typeof raw === 'string' && raw.trim().toLowerCase() === wanted) out.push({ item, index });
  });
  return out;
}

/** Chuỗi có nội dung thật (ẩn khối trống thay vì để khoảng trắng/viền thừa) */
export function hasText(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}
