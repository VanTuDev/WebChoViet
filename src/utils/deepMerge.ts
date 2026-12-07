type Obj = Record<string, unknown>;

export interface DeepMergeOptions {
  /**
   * Cách gộp khi `override` là MẢNG (mặc định `'replace'`):
   * - `'replace'` — override QUYẾT ĐỊNH độ dài mảng: xoá món trong editor là xoá thật, menu
   *   nhập từ ảnh có 80 món thì hiện đủ 80 món (không bị nội dung mẫu chèn thêm/cắt bớt).
   * - `'patch'` — hành vi cũ: độ dài = max(base, override), không bao giờ làm mất phần tử.
   *   Dùng khi gộp đề xuất của trợ lý AI (AI có thể trả thiếu phần tử dù không định xoá).
   */
  arrays?: 'replace' | 'patch';
}

function isObj(v: unknown): v is Obj {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Khung RỖNG cùng cấu trúc với `sample` (string → '', số → 0, mảng → [], object → đệ quy).
 * Dùng cho phần tử nằm ngoài độ dài mảng mẫu (món thêm mới): template đọc field con như
 * `item.features.map(...)` không bị crash, nhưng cũng không "mượn" chữ của món mẫu khác.
 */
function emptyShape(sample: unknown): unknown {
  if (typeof sample === 'string') return '';
  if (typeof sample === 'number') return 0;
  if (typeof sample === 'boolean') return false;
  if (Array.isArray(sample)) return [];
  if (isObj(sample)) {
    const out: Obj = {};
    for (const [k, v] of Object.entries(sample)) out[k] = emptyShape(v);
    return out;
  }
  return sample;
}

/**
 * @param explicitEmpty Trong phần tử của 1 mảng override (dữ liệu "sở hữu" trọn vẹn — món do chủ
 *   quán thêm/nhập), chuỗi rỗng là GIÁ TRỊ THẬT (vd món không có mô tả) thay vì "dùng nội dung mẫu".
 */
function mergeObjects(base: Obj, override: Obj, opts: DeepMergeOptions, explicitEmpty: boolean): Obj {
  const result: Obj = { ...base };

  for (const key of Object.keys(override)) {
    const overrideVal = override[key];
    const baseVal = result[key];

    if (Array.isArray(baseVal)) {
      if (Array.isArray(overrideVal)) {
        result[key] = mergeArrays(baseVal, overrideVal, opts);
      } else if (isObj(overrideVal)) {
        result[key] = mergeIndexedPatch(baseVal, overrideVal, opts);
      } else if (overrideVal !== undefined && (explicitEmpty || overrideVal !== '')) {
        result[key] = overrideVal;
      }
    } else if (isObj(overrideVal) && isObj(baseVal)) {
      result[key] = mergeObjects(baseVal, overrideVal, opts, explicitEmpty);
    } else if (overrideVal !== undefined && (explicitEmpty || overrideVal !== '')) {
      result[key] = overrideVal;
    }
  }

  return result;
}

/** Cả 2 đều là mảng */
function mergeArrays(base: unknown[], override: unknown[], opts: DeepMergeOptions): unknown[] {
  if (opts.arrays === 'patch') {
    // Hành vi cũ — giữ nguyên từng nhánh để không đổi kết quả của luồng trợ lý AI.
    const maxLen = Math.max(base.length, override.length);
    return Array.from({ length: maxLen }, (_, i) => {
      const b = base[i];
      const o = override[i];
      if (o === undefined) return b;
      if (b === undefined) return o;
      if (isObj(o) && isObj(b)) return mergeObjects(b, o, opts, false);
      return o;
    });
  }

  const shape = base.length > 0 ? emptyShape(base[0]) : undefined;
  return override.map((o, i) => {
    const b = i < base.length ? base[i] : shape;
    if (o === undefined || o === null) return b;
    if (isObj(o) && isObj(b)) return mergeObjects(b, o, opts, true);
    return o;
  });
}

/**
 * Override dạng object chỉ số `{ "0": {...}, "3": {...} }` — bản vá theo field (dữ liệu cũ do
 * editor ghi trước khi `setAtPath` giữ nguyên mảng). Vá từng phần tử, giữ độ dài base; chỉ số
 * vượt quá base (món thêm ở dữ liệu cũ, trước đây bị mất khi hiển thị) được nối thêm theo thứ tự.
 */
function mergeIndexedPatch(base: unknown[], indexed: Obj, opts: DeepMergeOptions): unknown[] {
  const result = base.map((baseItem, i) => {
    const patch = indexed[String(i)];
    if (patch === undefined) return baseItem;
    if (isObj(patch) && isObj(baseItem)) return mergeObjects(baseItem, patch, opts, false);
    return patch;
  });

  const extraIndexes = Object.keys(indexed)
    .filter(k => /^\d+$/.test(k) && Number(k) >= base.length)
    .map(Number)
    .sort((a, b) => a - b);
  if (extraIndexes.length > 0) {
    const shape = base.length > 0 ? emptyShape(base[0]) : undefined;
    for (const idx of extraIndexes) {
      const patch = indexed[String(idx)];
      if (patch === undefined || patch === null) continue;
      result.push(isObj(patch) && isObj(shape) ? mergeObjects(shape, patch, opts, true) : patch);
    }
  }
  return result;
}

/**
 * Deep-merge `override` vào `base` — trả về object mới, không mutate.
 *
 * Dùng cho: nội dung template (`translations[lang]`) + `customData` của chủ site (deep-partial).
 * Xem `DeepMergeOptions.arrays` để biết quy ước gộp mảng.
 */
export function deepMerge<T extends Record<string, unknown>>(
  base: T,
  override: Record<string, unknown>,
  options: DeepMergeOptions = {},
): T {
  if (!isObj(override)) return { ...base };
  return mergeObjects(base, override, options, false) as T;
}
