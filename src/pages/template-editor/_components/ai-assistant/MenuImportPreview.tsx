import type { MenuList } from '../../../../utils/aiMenuImport';

type Obj = Record<string, unknown>;

interface Section {
  title?: string;
  items: Obj[];
}

const text = (v: unknown) => (typeof v === 'string' ? v : '');

/** Chia danh sách thành các mục có tên nhóm: theo tên nhóm của template, hoặc theo field `category` của từng món */
function toSections(lists: MenuList[]): Section[] {
  const out: Section[] = [];
  for (const list of lists) {
    if (list.groupTitle) {
      out.push({ title: list.groupTitle, items: list.items });
      continue;
    }
    // Danh sách phẳng: gom các món LIỀN NHAU cùng `category` (giữ đúng thứ tự trong ảnh)
    let current: Section | null = null;
    for (const item of list.items) {
      const category = text(item.category).trim() || undefined;
      if (!current || current.title !== category) {
        current = { title: category, items: [] };
        out.push(current);
      }
      current.items.push(item);
    }
  }
  return out;
}

/**
 * Xem trước thực đơn AI đọc từ ảnh: danh sách món (tên — giá) theo nhóm, cuộn được.
 * Mục đích là để chủ quán ĐỐI CHIẾU với ảnh gốc trước khi bấm Áp dụng — AI có thể đọc nhầm chữ nhỏ,
 * nên hiện đủ mọi món chứ không rút gọn "+N thay đổi khác" như bản xem trước thông thường.
 */
export default function MenuImportPreview({ lists }: { lists: MenuList[] }) {
  const sections = toSections(lists);
  const total = lists.reduce((sum, l) => sum + l.items.length, 0);
  const groupCount = sections.filter(s => s.title).length;

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-violet-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-violet-100 bg-violet-100/60 px-2.5 py-1.5 text-[11px] font-semibold text-violet-800">
        <span>Thực đơn đọc từ ảnh</span>
        <span className="tabular-nums">
          {total} món{groupCount > 1 ? ` · ${groupCount} nhóm` : ''}
        </span>
      </div>

      <div className="max-h-56 space-y-2.5 overflow-y-auto px-2.5 py-2" tabIndex={0} aria-label="Danh sách món đọc được">
        {sections.map((section, si) => (
          <section key={si} aria-label={section.title}>
            {section.title && (
              <h4 className="mb-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-600">{section.title}</h4>
            )}
            <ul className="divide-y divide-gray-100">
              {section.items.map((item, i) => (
                <li key={i} className="flex items-baseline justify-between gap-3 py-1 text-[11px] leading-snug">
                  <span className="min-w-0 text-gray-800">
                    {text(item.name)}
                    {text(item.desc) && <span className="block text-[10px] text-gray-400">{text(item.desc)}</span>}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-gray-700">{text(item.price) || '—'}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
