/**
 * ─── useHeaderScrollSpy ───────────────────────────────────────────────────────
 *
 * Làm cho mục menu trên header của template LUÔN khớp với section đang hiển thị:
 *   • cuộn tay  → mục tương ứng section đang nằm ở vùng đọc được tô sáng;
 *   • bấm mục `<a href="#id">` (kể cả nút CTA trong trang trỏ tới `#id`) → mục đó sáng NGAY,
 *     không nhấp nháy qua các section nằm giữa trong lúc cuộn mượt.
 *
 * Hook được gắn 1 lần duy nhất ở lớp bọc `<TemplateFrame>` (→ `.tpl-font`) mà các trang host
 * (PublicSitePage, TemplatePreviewPage, TemplateEditorPage) dùng, nên MỌI template — kể cả
 * template mới — tự có hành vi này. Template KHÔNG phải tự viết scrollspy.
 *
 * Cách hook nhận biết mục menu (không cần khai báo gì thêm trong template):
 *   • là `<a href="#id">` nằm trong `<header>` hoặc `<nav>`, không nằm trong `<footer>`;
 *   • `#id` trỏ tới 1 phần tử có thật trong template (riêng `#top` = đầu trang, không cần id);
 *   • KHÔNG có `data-track` (nút CTA: Đặt bàn/Đặt phòng... không phải mục menu);
 *   • KHÔNG phải logo/tên quán: link về đầu trang mà chữ to hơn hẳn các mục còn lại, hoặc
 *     `data-field` chứa "brand"/"logo".
 *   Ghi đè thủ công: `data-nav-spy="off"` (bỏ qua link này) / `data-nav-spy="on"` (ép tính).
 *
 * Kết quả hook ghi ra DOM:
 *   • `aria-current="location"` trên mục đang active (mỗi nhóm link anh em chỉ 1 mục, nên 2 mục
 *     cùng trỏ `#contact` thì chỉ mục vừa bấm — hoặc mục đầu — sáng);
 *   • `scroll-margin-top` = chiều cao header cố định/dính cho các section đích chưa tự khai báo
 *     (`scroll-mt-*`), để tiêu đề section không bị header che sau khi bấm.
 *   Giao diện active mặc định (gạch chân) nằm ở `.tpl-font a[aria-current="location"]` trong
 *   index.css. Template muốn đổi màu mục active: `aria-[current=location]:text-[#xxx]`.
 *
 * Hook độc lập với vùng cuộn: dùng toạ độ viewport + lắng nghe `scroll` ở pha capture trên
 * document của chính template, nên chạy đúng cả khi template nằm trong khung cuộn riêng (editor
 * desktop) hoặc trong iframe điện thoại (editor mobile — document khác với trang chính).
 */
import { useEffect, type RefObject } from 'react';

interface SpyLink {
  el: HTMLAnchorElement;
  id: string;
  /** Danh sách menu chứa link (tổ tiên gần nhất có ≥2 đích khác nhau) — mỗi danh sách chỉ tô 1 mục */
  group: Element | null;
}

/** Sau khi bấm link, giữ mục vừa bấm trong lúc trình duyệt cuộn mượt tới đích */
const CLICK_GRACE_MS = 1200;
/** Cuộn "dừng" khi không có sự kiện scroll trong khoảng này */
const SCROLL_IDLE_MS = 160;

export function useHeaderScrollSpy(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    const win = root?.ownerDocument.defaultView;
    if (!root || !win) return;
    const doc = root.ownerDocument;

    let links: SpyLink[] = [];
    let scroller: HTMLElement = (doc.scrollingElement ?? doc.documentElement) as HTMLElement;
    let header: HTMLElement | null = null;
    let clicked: { id: string; el: Element | null; at: number } | null = null;
    let lastScrollAt = 0;
    let lastSignature = '';
    let updateFrame = 0;
    let rescanFrame = 0;
    let idleTimer = 0;
    const marginOwned = new WeakSet<HTMLElement>();

    const findTarget = (id: string): HTMLElement | null =>
      root.querySelector<HTMLElement>(`#${CSS.escape(id)}`) ?? doc.getElementById(id);

    const idOf = (a: Element): string => {
      const raw = a.getAttribute('href') ?? '';
      if (raw.length < 2 || raw[0] !== '#') return '';
      try { return decodeURIComponent(raw.slice(1)); } catch { return raw.slice(1); }
    };

    // ── Hình học vùng nhìn thấy (viewport hoặc khung cuộn riêng) ─────────────
    const isDocScroller = () => scroller === doc.scrollingElement || scroller === doc.documentElement || scroller === doc.body;
    const getView = () => {
      if (isDocScroller()) {
        return { top: 0, height: win.innerHeight, scrollTop: scroller.scrollTop, scrollHeight: scroller.scrollHeight };
      }
      const r = scroller.getBoundingClientRect();
      return { top: r.top, height: scroller.clientHeight, scrollTop: scroller.scrollTop, scrollHeight: scroller.scrollHeight };
    };

    const findScroller = (): HTMLElement => {
      for (let e = root.parentElement; e && e !== doc.body && e !== doc.documentElement; e = e.parentElement) {
        const oy = win.getComputedStyle(e).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && e.scrollHeight > e.clientHeight + 1) return e;
      }
      return (doc.scrollingElement ?? doc.documentElement) as HTMLElement;
    };

    /** Phần header cố định/dính đang che vùng nhìn thấy */
    const headerCover = (viewTop: number): number => {
      if (!header) return 0;
      const pos = win.getComputedStyle(header).position;
      if (pos !== 'fixed' && pos !== 'sticky') return 0;
      return Math.max(0, header.getBoundingClientRect().bottom - viewTop);
    };

    const topOf = (id: string, el: HTMLElement | null, view: ReturnType<typeof getView>): number | null => {
      if (el) {
        const r = el.getBoundingClientRect();
        return r.width === 0 && r.height === 0 ? null : r.top; // section ẩn (display:none)
      }
      return id === 'top' ? view.top - view.scrollTop : null;
    };

    // ── Quét link menu + đích ────────────────────────────────────────────────
    const scan = () => {
      scroller = findScroller();
      header = root.querySelector<HTMLElement>('header') ?? root.querySelector<HTMLElement>('nav');

      const found: SpyLink[] = [];
      root.querySelectorAll<HTMLAnchorElement>('header a[href^="#"], nav a[href^="#"]').forEach(a => {
        const mode = a.getAttribute('data-nav-spy');
        if (mode === 'off' || a.closest('footer')) return;
        if (mode !== 'on' && a.hasAttribute('data-track')) return;
        const id = idOf(a);
        if (!id) return;
        if (id !== 'top' && !findTarget(id)) return;
        found.push({ el: a, id, group: a.parentElement });
      });

      // Loại logo/tên quán: link về đầu trang mà chữ to hơn hẳn mặt bằng các mục menu
      if (found.length > 1) {
        const sizes = found.map(l => parseFloat(win.getComputedStyle(l.el).fontSize) || 0).sort((x, y) => x - y);
        const median = sizes[Math.floor(sizes.length / 2)];
        const view = getView();
        links = found.filter(l => {
          if (l.el.getAttribute('data-nav-spy') === 'on') return true;
          if (/brand|logo/i.test(l.el.getAttribute('data-field') ?? '')) return false;
          const t = findTarget(l.id);
          const atTop = l.id === 'top' || (t !== null && t.getBoundingClientRect().top - view.top + view.scrollTop < 240);
          if (!atTop) return true;
          const fs = parseFloat(win.getComputedStyle(l.el).fontSize) || 0;
          return fs < median + 1.5;
        });
      } else {
        links = found;
      }

      // Nhóm theo danh sách menu: ancestor gần nhất chứa ≥2 đích khác nhau. Nhờ vậy 2 mục cùng trỏ
      // 1 section (vd "Đặt bàn" và "Địa điểm" → #contact) không sáng cùng lúc, còn bản mobile/dropdown
      // nằm ở danh sách khác vẫn được tô riêng.
      for (const l of links) {
        let group: Element | null = l.el.parentElement;
        for (let a: Element | null = l.el.parentElement; a && a !== root; a = a.parentElement) {
          const inside = links.filter(o => a!.contains(o.el));
          if (new Set(inside.map(o => o.id)).size >= 2) { group = a; break; }
        }
        l.group = group;
      }

      applyScrollMargins();
      lastSignature = '';
      update();
    };

    const applyScrollMargins = () => {
      if (!header) return;
      const pos = win.getComputedStyle(header).position;
      if (pos !== 'fixed' && pos !== 'sticky') return;
      const h = Math.round(header.getBoundingClientRect().height);
      if (h <= 0) return;
      for (const l of links) {
        const t = findTarget(l.id);
        if (!t) continue;
        if (marginOwned.has(t) || win.getComputedStyle(t).scrollMarginTop === '0px') {
          t.style.scrollMarginTop = `${h}px`;
          marginOwned.add(t);
        }
      }
    };

    // ── Tính mục active ──────────────────────────────────────────────────────
    const compute = (): string | null => {
      const view = getView();
      const cover = headerCover(view.top);
      const now = Date.now();
      const scrolling = now - lastScrollAt < SCROLL_IDLE_MS;

      const ids = [...new Set(links.map(l => l.id))];
      const tops = new Map<string, number>();
      for (const id of ids) {
        const top = topOf(id, findTarget(id), view);
        if (top !== null) tops.set(id, top);
      }

      // Mục vừa bấm: giữ trong lúc cuộn mượt; khi cuộn dừng mà đích đã ra khỏi màn hình thì thôi
      if (clicked) {
        const t = findTarget(clicked.id);
        let stillValid = true;
        if (!scrolling && now - clicked.at > CLICK_GRACE_MS) {
          if (t) {
            const r = t.getBoundingClientRect();
            stillValid = r.top < view.top + view.height * 0.9 && r.bottom > view.top + cover;
          } else {
            stillValid = view.scrollTop < view.height * 0.5; // #top
          }
        }
        if (stillValid && (tops.has(clicked.id) || ids.includes(clicked.id))) return clicked.id;
        clicked = null;
      }

      if (tops.size === 0) return null;

      const atBottom = view.scrollHeight > view.height + 8 && view.scrollTop + view.height >= view.scrollHeight - 3;
      if (atBottom) {
        let best: string | null = null;
        let bestTop = -Infinity;
        for (const [id, top] of tops) {
          if (top < view.top + view.height - 24 && top >= bestTop) { best = id; bestTop = top; }
        }
        return best;
      }

      const line = view.top + cover + Math.min(180, Math.max(60, view.height * 0.28));
      let best: string | null = null;
      let bestTop = -Infinity;
      for (const [id, top] of tops) {
        if (top <= line && top >= bestTop) { best = id; bestTop = top; }
      }
      return best;
    };

    const update = () => {
      updateFrame = 0;
      const activeId = compute();
      const pickEl = clicked && clicked.id === activeId ? clicked.el : null;
      const signature = `${activeId ?? ''}|${links.length}|${pickEl ? links.findIndex(l => l.el === pickEl) : -1}`;
      if (signature === lastSignature) return;
      lastSignature = signature;

      const chosen = new Map<Element | null, SpyLink>();
      if (activeId) {
        for (const l of links) {
          if (l.id !== activeId) continue;
          const cur = chosen.get(l.group);
          if (!cur || (pickEl === l.el)) chosen.set(l.group, l);
        }
      }
      const on = new Set([...chosen.values()].map(l => l.el));
      for (const l of links) {
        if (on.has(l.el)) { if (l.el.getAttribute('aria-current') !== 'location') l.el.setAttribute('aria-current', 'location'); }
        else if (l.el.hasAttribute('aria-current')) l.el.removeAttribute('aria-current');
      }
    };

    const scheduleUpdate = () => {
      if (updateFrame) return;
      updateFrame = win.requestAnimationFrame(update);
    };
    const scheduleRescan = () => {
      if (rescanFrame) return;
      rescanFrame = win.requestAnimationFrame(() => { rescanFrame = 0; scan(); });
    };

    // ── Sự kiện ──────────────────────────────────────────────────────────────
    const onScroll = () => {
      lastScrollAt = Date.now();
      scheduleUpdate();
      win.clearTimeout(idleTimer);
      idleTimer = win.setTimeout(scheduleUpdate, SCROLL_IDLE_MS + 40);
    };

    const onClick = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!a || !root.contains(a)) return;
      const id = idOf(a);
      if (!id || !links.some(l => l.id === id)) return;
      const spyLink = links.find(l => l.el === a);
      clicked = { id, el: spyLink ? a : null, at: Date.now() };
      lastSignature = '';
      update(); // sáng ngay, không chờ khung hình kế
    };

    // Người dùng tự cuộn (bánh xe/chạm/phím) → trả quyền cho vị trí cuộn thực tế
    const onUserScroll = () => {
      if (!clicked) return;
      clicked = null;
      lastSignature = '';
      scheduleUpdate();
    };

    const onResize = () => scheduleRescan();

    doc.addEventListener('scroll', onScroll, { capture: true, passive: true });
    doc.addEventListener('wheel', onUserScroll, { passive: true });
    doc.addEventListener('touchstart', onUserScroll, { passive: true });
    doc.addEventListener('keydown', onUserScroll);
    root.addEventListener('click', onClick);
    win.addEventListener('resize', onResize);

    // Nội dung template đổi (đổi ngôn ngữ, mở/đóng menu mobile portal...) → quét lại
    const mo = new win.MutationObserver(scheduleRescan);
    mo.observe(root, { childList: true, subtree: true });

    scan();
    // Ảnh/phông tải xong làm section dịch chỗ → tính lại 1 lần sau khi trang ổn định
    const settle = win.setTimeout(scan, 600);

    return () => {
      doc.removeEventListener('scroll', onScroll, { capture: true } as EventListenerOptions);
      doc.removeEventListener('wheel', onUserScroll);
      doc.removeEventListener('touchstart', onUserScroll);
      doc.removeEventListener('keydown', onUserScroll);
      root.removeEventListener('click', onClick);
      win.removeEventListener('resize', onResize);
      mo.disconnect();
      win.clearTimeout(idleTimer);
      win.clearTimeout(settle);
      if (updateFrame) win.cancelAnimationFrame(updateFrame);
      if (rescanFrame) win.cancelAnimationFrame(rescanFrame);
      for (const l of links) l.el.removeAttribute('aria-current');
    };
  }, [rootRef]);
}
