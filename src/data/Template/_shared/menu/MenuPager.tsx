/**
 * ─── MenuPager — danh sách món co giãn cho template FnB ────────────────────────
 *
 * Vấn đề: mỗi template thiết kế layout menu cho đúng N món mẫu (3 thẻ ảnh, lưới 2x2...).
 * Quán thật có 30-100 món → lưới dài vô tận hoặc vỡ bố cục.
 *
 * Cách giải: chia món thành TRANG, mỗi trang vẽ lại bằng CHÍNH layout gốc của template
 * (`renderPage`) — giữ nguyên thiết kế, chỉ thêm điều hướng trang khi cần:
 * - ≤ 1 trang  → render y hệt trước đây, không thêm nút nào.
 * - `carousel` → các trang xếp ngang, vuốt/cuộn snap từng trang, nút ‹ › + chấm/số trang.
 * - `more`     → hiện trang đầu + nút "Xem thêm N món" (mở rộng tại chỗ).
 * - `all`      → hiện toàn bộ.
 * Chế độ lấy từ cài đặt của site (`settings.menuDisplay`, chủ quán chọn trong editor).
 *
 * Mọi món đều nằm trong DOM (không ảo hoá) → Google/AI đọc được trọn menu (SEO/GEO).
 *
 * Số món/trang co theo màn hình (`pageSize` từ md trở lên, `mobilePageSize` dưới md) —
 * đo bằng matchMedia của CHÍNH document chứa component, nên đúng cả trong khung xem trước
 * điện thoại (iframe) của editor.
 *
 * Carousel tự co chiều cao theo TRANG ĐANG XEM (trang cuối ít món / nhóm ngắn không để lại
 * khoảng trống lớn bên dưới).
 *
 * Danh sách lồng nhau (pager lật theo NHÓM món, trong mỗi nhóm lại có pager món): pager bên
 * trong đặt `nested` → không bao giờ thành carousel lồng carousel (vuốt ngang xung đột),
 * chế độ carousel tự chuyển thành "Xem thêm" trong nhóm.
 *
 * Lưu ý khi dùng: trong `renderPage`, delay của Reveal tính theo chỉ số TRONG TRANG
 * (`i`), còn data-field/ảnh dùng chỉ số GỐC (`start + i`).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, MoveHorizontal } from 'lucide-react';
import { useTemplateCustom, type MenuDisplayMode } from '../../../../context/TemplateCustomContext';
import { getMenuLabels } from './labels';

/** Sự kiện editor phát ra khi chủ quán mở 1 món trong panel → preview tự lật tới trang chứa món */
export const MENU_FOCUS_EVENT = 'vngo:menu-focus';
export interface MenuFocusDetail {
  path: string;
  index: number;
}

const MD_QUERY = '(min-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
/** Quá số trang này thì thay hàng chấm bằng bộ đếm "3 / 12" cho gọn */
const MAX_DOTS = 7;

function useMatchMedia(ref: RefObject<HTMLElement | null>, query: string, fallback: boolean): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : fallback,
  );
  useLayoutEffect(() => {
    const win = ref.current?.ownerDocument?.defaultView ?? (typeof window !== 'undefined' ? window : null);
    if (!win?.matchMedia) return;
    const mql = win.matchMedia(query);
    setMatches(mql.matches);
    const onChange = () => setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [ref, query]);
  return matches;
}

export interface MenuPagerOptions {
  itemCount: number;
  /** Số món mỗi trang từ md (≥768px) — nên là bội số số cột lưới của template */
  pageSize: number;
  /** Số món mỗi trang trên điện thoại — mặc định bằng `pageSize` */
  mobilePageSize?: number;
  /** Ép chế độ (bỏ qua cài đặt site) */
  mode?: MenuDisplayMode;
  /** Đổi giá trị (vd tab nhóm món đang chọn) → quay về trang 1 */
  resetKey?: unknown;
  /** Đường dẫn danh sách trong nội dung (vd "menu.items") — để editor lật tới món đang sửa */
  path?: string;
  /** Chỉ số GỐC của từng món đang hiển thị (khi danh sách đã lọc theo tab) — cho sự kiện focus */
  sourceIndexes?: readonly number[];
  /** Nằm bên trong 1 pager khác (vd món trong từng nhóm của pager nhóm) → carousel đổi thành "Xem thêm" */
  nested?: boolean;
}

export interface MenuPagerApi {
  mode: MenuDisplayMode;
  size: number;
  pageCount: number;
  page: number;
  /** Đang ở chế độ carousel VÀ có > 1 trang */
  paged: boolean;
  expanded: boolean;
  setExpanded: (v: boolean) => void;
  canPrev: boolean;
  canNext: boolean;
  goTo: (page: number) => void;
  prev: () => void;
  next: () => void;
  rootRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
}

export function useMenuPager({
  itemCount, pageSize, mobilePageSize, mode: forcedMode, resetKey, path, sourceIndexes, nested = false,
}: MenuPagerOptions): MenuPagerApi {
  const { settings } = useTemplateCustom();
  const baseMode: MenuDisplayMode = forcedMode ?? settings?.menuDisplay ?? 'carousel';
  const mode: MenuDisplayMode = nested && baseMode === 'carousel' ? 'more' : baseMode;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDesktop = useMatchMedia(rootRef, MD_QUERY, true);
  const reducedMotion = useMatchMedia(rootRef, REDUCED_MOTION_QUERY, false);

  const size = Math.max(1, Math.floor(isDesktop ? pageSize : (mobilePageSize ?? pageSize)));
  const pageCount = Math.max(1, Math.ceil(itemCount / size));
  const paged = mode === 'carousel' && pageCount > 1;

  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const pageRef = useRef(0);
  pageRef.current = page;

  const scrollTrackTo = useCallback((target: number, smooth: boolean) => {
    const track = trackRef.current;
    const pageEl = track?.children[target] as HTMLElement | undefined;
    if (!track || !pageEl) return;
    const padLeft = parseFloat(track.ownerDocument.defaultView?.getComputedStyle(track).paddingLeft ?? '0') || 0;
    track.scrollTo({ left: pageEl.offsetLeft - padLeft, behavior: smooth && !reducedMotion ? 'smooth' : 'auto' });
  }, [reducedMotion]);

  /** Khi lật trang mà đầu danh sách đã trôi lên khỏi màn hình (trang dài) → cuộn về đầu danh sách */
  const bringIntoView = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top;
    if (top < 0) root.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }, [reducedMotion]);

  const goTo = useCallback((target: number) => {
    const clamped = Math.min(Math.max(target, 0), pageCount - 1);
    setPage(clamped);
    scrollTrackTo(clamped, true);
    bringIntoView();
  }, [pageCount, scrollTrackTo, bringIntoView]);

  // Đổi tab / đổi số món mỗi trang / bật-tắt carousel → về trang đầu ngay (không animate)
  useEffect(() => {
    setPage(0);
    setExpanded(false);
    if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [resetKey, size, paged]);

  // Số món giảm (xoá món trong editor) → không đứng ở trang không còn tồn tại
  useEffect(() => {
    if (pageRef.current > pageCount - 1) {
      setPage(pageCount - 1);
      scrollTrackTo(pageCount - 1, false);
    }
  }, [pageCount, scrollTrackTo]);

  // Vuốt/cuộn tay → cập nhật trang hiện tại theo vị trí cuộn
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !paged) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const first = track.children[0] as HTMLElement | undefined;
        const second = track.children[1] as HTMLElement | undefined;
        if (!first) return;
        const stride = second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
        if (stride <= 0) return;
        const current = Math.round(track.scrollLeft / stride);
        if (current !== pageRef.current) setPage(Math.min(Math.max(current, 0), pageCount - 1));
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
    };
  }, [paged, pageCount]);

  // Máy tính: KÉO CHUỘT ngang để lướt trang giống vuốt trên điện thoại (cảm ứng/touchpad trình duyệt
  // đã tự cuộn). Kéo quá ~15% bề ngang (tối đa 80px) → sang trang kề; kéo ít → bật về trang cũ.
  // Kéo xong thì nuốt cú click sinh ra lúc thả chuột (không mở nhầm link/nút món đang nằm dưới con trỏ).
  useEffect(() => {
    const track = trackRef.current;
    const win = track?.ownerDocument.defaultView;
    if (!track || !win || !paged) return;
    const DRAG_START_PX = 6;
    let pointerId = -1;
    let startX = 0;
    let startLeft = 0;
    let startPage = 0;
    let pressed = false;
    let dragging = false;
    let restoreTimer = 0;

    const reset = () => {
      track.style.cursor = '';
      track.style.userSelect = '';
      win.clearTimeout(restoreTimer);
      // bật lại snap SAU khi cuộn mượt tới trang đích xong (bật ngay sẽ giật về điểm snap gần nhất)
      restoreTimer = win.setTimeout(() => { track.style.scrollSnapType = ''; }, 450);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      startPage = pageRef.current;
      pressed = true;
      dragging = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!pressed || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_START_PX) return;
        dragging = true;
        win.clearTimeout(restoreTimer);
        track.setPointerCapture(pointerId);
        track.style.scrollSnapType = 'none';
        track.style.cursor = 'grabbing';
        track.style.userSelect = 'none';
        win.getSelection()?.removeAllRanges();
      }
      track.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!pressed || e.pointerId !== pointerId) return;
      pressed = false;
      if (!dragging) return;
      dragging = false;
      if (track.hasPointerCapture(pointerId)) track.releasePointerCapture(pointerId);
      const dx = e.clientX - startX;
      const threshold = Math.min(80, track.clientWidth * 0.15);
      const target = dx <= -threshold ? startPage + 1 : dx >= threshold ? startPage - 1 : startPage;
      goTo(e.type === 'pointercancel' ? startPage : target);
      reset();
      const swallow = (ev: MouseEvent) => { ev.preventDefault(); ev.stopPropagation(); };
      track.addEventListener('click', swallow, { capture: true, once: true });
      win.setTimeout(() => track.removeEventListener('click', swallow, { capture: true }), 0);
    };
    // Ảnh/link mặc định kéo-thả được → chặn để thao tác kéo là lướt trang
    const onDragStart = (e: DragEvent) => e.preventDefault();

    track.addEventListener('pointerdown', onDown);
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerup', onUp);
    track.addEventListener('pointercancel', onUp);
    track.addEventListener('dragstart', onDragStart);
    return () => {
      win.clearTimeout(restoreTimer);
      track.style.scrollSnapType = '';
      track.style.cursor = '';
      track.style.userSelect = '';
      track.removeEventListener('pointerdown', onDown);
      track.removeEventListener('pointermove', onMove);
      track.removeEventListener('pointerup', onUp);
      track.removeEventListener('pointercancel', onUp);
      track.removeEventListener('dragstart', onDragStart);
    };
  }, [paged, goTo]);

  // Editor: chủ quán mở món thứ i trong panel → lật tới trang chứa món đó / mở rộng "Xem thêm"
  useEffect(() => {
    const doc = rootRef.current?.ownerDocument;
    if (!doc || !path) return;
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent<MenuFocusDetail>).detail;
      if (!detail || detail.path !== path) return;
      const position = sourceIndexes ? sourceIndexes.indexOf(detail.index) : detail.index;
      if (position < 0 || position >= itemCount) return;
      const target = Math.floor(position / size);
      if (mode === 'carousel' && pageCount > 1) {
        setPage(target);
        scrollTrackTo(target, true);
      } else if (mode === 'more' && target > 0) {
        setExpanded(true);
      }
    };
    doc.addEventListener(MENU_FOCUS_EVENT, onFocus);
    return () => doc.removeEventListener(MENU_FOCUS_EVENT, onFocus);
  }, [path, sourceIndexes, itemCount, size, mode, pageCount, scrollTrackTo]);

  return {
    mode, size, pageCount, page, paged, expanded, setExpanded,
    canPrev: page > 0,
    canNext: page < pageCount - 1,
    goTo,
    prev: () => goTo(pageRef.current - 1),
    next: () => goTo(pageRef.current + 1),
    rootRef, trackRef,
  };
}

// ── Giao diện điều hướng ───────────────────────────────────────────────────────

export interface MenuPagerTheme {
  /** Màu nhấn (nút, chấm trang đang chọn) — theo bảng màu template */
  accent?: string;
  /** Nền sáng/tối nơi đặt nút */
  tone?: 'light' | 'dark';
}

function themeVars({ accent = '#8B5A2B', tone = 'light' }: MenuPagerTheme): CSSProperties {
  return {
    '--mp-accent': accent,
    '--mp-on-accent': tone === 'dark' ? '#111111' : '#ffffff',
    '--mp-line': tone === 'dark' ? 'rgba(255,255,255,0.28)' : `color-mix(in srgb, ${accent} 32%, transparent)`,
    '--mp-dot': tone === 'dark' ? 'rgba(255,255,255,0.28)' : `color-mix(in srgb, ${accent} 26%, transparent)`,
    '--mp-muted': tone === 'dark' ? 'rgba(255,255,255,0.62)' : `color-mix(in srgb, ${accent} 72%, #555555)`,
  } as CSSProperties;
}

const ARROW_BTN =
  'inline-flex items-center justify-center w-10 h-10 rounded-full border border-(--mp-line) ' +
  'text-(--mp-accent) bg-transparent transition-colors duration-200 cursor-pointer ' +
  'hover:bg-(--mp-accent) hover:text-(--mp-on-accent) hover:border-(--mp-accent) ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--mp-accent) ' +
  'disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-(--mp-accent)';

/** Nút ‹ › + chấm trang/bộ đếm + dòng "Món 7–12 / 48" — đặt tự do (dưới danh sách hoặc cạnh tiêu đề) */
export function MenuPagerControls({
  pager, itemCount, lang, theme = {}, className = '', compact = false, unit = 'item',
}: {
  pager: MenuPagerApi;
  itemCount: number;
  lang?: string;
  theme?: MenuPagerTheme;
  className?: string;
  /** Chỉ 2 nút mũi tên (đặt cạnh tiêu đề section) */
  compact?: boolean;
  /** Đơn vị đếm trong dòng "Món 7–12 / 48" — 'group' khi lật theo nhóm món */
  unit?: MenuPagerUnit;
}) {
  const l = getMenuLabels(lang);
  if (!pager.paged) return null;
  const from = pager.page * pager.size + 1;
  const to = Math.min(itemCount, (pager.page + 1) * pager.size);

  return (
    <nav aria-label={unit === 'room' ? l.roomsPagination : l.pagination} className={`flex flex-col items-center gap-2 ${className}`} style={themeVars(theme)}>
      <div className="flex items-center gap-3">
        <button type="button" className={ARROW_BTN} onClick={pager.prev} disabled={!pager.canPrev} aria-label={l.prev}>
          <ChevronLeft aria-hidden className="w-5 h-5" />
        </button>
        {!compact && (pager.pageCount <= MAX_DOTS ? (
          <ol className="flex items-center gap-1.5 list-none m-0 p-0">
            {Array.from({ length: pager.pageCount }, (_, i) => (
              <li key={i} className="flex">
                <button
                  type="button"
                  onClick={() => pager.goTo(i)}
                  aria-label={l.goToPage(i + 1)}
                  aria-current={i === pager.page ? 'true' : undefined}
                  className="h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--mp-accent)"
                  style={{ width: i === pager.page ? 24 : 8, background: i === pager.page ? 'var(--mp-accent)' : 'var(--mp-dot)' }}
                />
              </li>
            ))}
          </ol>
        ) : (
          <span className="min-w-18 text-center text-sm font-semibold tabular-nums text-(--mp-accent)">
            {pager.page + 1} / {pager.pageCount}
          </span>
        ))}
        <button type="button" className={ARROW_BTN} onClick={pager.next} disabled={!pager.canNext} aria-label={l.next}>
          <ChevronRight aria-hidden className="w-5 h-5" />
        </button>
      </div>
      {!compact && (
        <p className="m-0 flex flex-wrap items-center justify-center gap-x-1.5 text-xs tabular-nums text-(--mp-muted)">
          <span aria-live="polite">
            {unit === 'group' ? l.rangeGroups(from, to, itemCount) : unit === 'room' ? l.rangeRooms(from, to, itemCount) : l.range(from, to, itemCount)}
          </span>
          {/* Màn hình cảm ứng: nhắc khách là lướt ngang được (trình đọc màn hình đã có nút trang) */}
          <span aria-hidden className="hidden pointer-coarse:inline-flex items-center gap-1">
            <span>·</span>
            <MoveHorizontal className="w-3.5 h-3.5" />
            {l.swipeHint}
          </span>
        </p>
      )}
    </nav>
  );
}

// ── Component trọn gói ─────────────────────────────────────────────────────────

/** Đơn vị phần tử của pager: món (mặc định), nhóm món, hay phòng (villa/homestay) */
export type MenuPagerUnit = 'item' | 'group' | 'room';

export interface MenuPagerProps<T> extends Omit<MenuPagerOptions, 'itemCount'>, MenuPagerTheme {
  items: readonly T[];
  /** Vẽ 1 trang bằng layout gốc của template. `start` = chỉ số (trong `items`) của món đầu trang */
  renderPage: (pageItems: T[], start: number) => ReactNode;
  lang?: string;
  className?: string;
  /** 'bottom' (mặc định) | 'none' — template tự đặt `MenuPagerControls` ở chỗ khác qua `pager` */
  controls?: 'bottom' | 'none';
  /** Dùng API điều khiển dựng sẵn bên ngoài (khi template gắn nút mũi tên vào tiêu đề section) */
  pager?: MenuPagerApi;
  /** Nhãn vùng cho trình đọc màn hình */
  ariaLabel?: string;
  /** Đơn vị đếm trên nút "Xem thêm"/dòng khoảng — 'group' khi mỗi phần tử là 1 nhóm món */
  unit?: MenuPagerUnit;
}

export function MenuPager<T>(props: MenuPagerProps<T>) {
  const internal = useMenuPager({
    itemCount: props.items.length,
    pageSize: props.pageSize,
    mobilePageSize: props.mobilePageSize,
    mode: props.mode,
    resetKey: props.resetKey,
    path: props.path,
    sourceIndexes: props.sourceIndexes,
    nested: props.nested,
  });
  const pager = props.pager ?? internal;
  return <MenuPagerView {...props} pager={pager} />;
}

function MenuPagerView<T>({
  items, renderPage, lang, className = '', controls = 'bottom', pager, accent, tone, ariaLabel, unit = 'item', nested = false,
}: MenuPagerProps<T> & { pager: MenuPagerApi }) {
  const l = getMenuLabels(lang);
  const theme = { accent, tone };
  const pages = useMemo(() => {
    const out: { items: T[]; start: number }[] = [];
    for (let start = 0; start < items.length; start += pager.size) {
      out.push({ items: items.slice(start, start + pager.size), start });
    }
    return out;
  }, [items, pager.size]);
  const isCarousel = pager.mode === 'carousel' && pages.length > 1;

  // Carousel: chiều cao khung = chiều cao TRANG ĐANG XEM (+ padding) — theo dõi cả khi trang
  // đổi kích thước (ảnh tải xong, "Xem thêm" trong nhóm mở ra, đổi cỡ màn hình)
  const { trackRef, page } = pager;
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!isCarousel || !track) return;
    const pageEl = track.children[page] as HTMLElement | undefined;
    const win = track.ownerDocument.defaultView;
    if (!pageEl || !win) return;
    const apply = () => {
      const cs = win.getComputedStyle(track);
      const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      track.style.height = `${Math.ceil(pageEl.getBoundingClientRect().height + pad)}px`;
    };
    apply();
    const RO = (win as typeof window).ResizeObserver ?? (typeof ResizeObserver !== 'undefined' ? ResizeObserver : undefined);
    if (!RO) return;
    const ro = new RO(apply);
    ro.observe(pageEl);
    return () => ro.disconnect();
  }, [isCarousel, page, pages.length, pager.size, trackRef]);

  // ── Hiện tất cả / chỉ 1 trang ──
  if (pager.mode === 'all' || pages.length <= 1) {
    return (
      <div ref={pager.rootRef} className={className}>
        {renderPage(items.slice(), 0)}
      </div>
    );
  }

  // ── Xem thêm ──
  if (pager.mode === 'more') {
    const rest = items.slice(pager.size);
    return (
      <div ref={pager.rootRef} className={className} style={{ scrollMarginTop: 96, ...themeVars(theme) }}>
        {renderPage(items.slice(0, pager.size), 0)}
        {/* Phần còn lại vẫn nằm trong DOM khi thu gọn (hidden) — công cụ tìm kiếm/AI đọc đủ menu */}
        <div hidden={!pager.expanded} className={nested ? 'pt-3' : 'pt-6'}>
          {renderPage(rest, pager.size)}
        </div>
        <div className={nested ? 'flex justify-start pt-4' : 'flex justify-center pt-8'}>
          <button
            type="button"
            aria-expanded={pager.expanded}
            onClick={() => {
              const next = !pager.expanded;
              pager.setExpanded(next);
              // Thu gọn khi đầu danh sách đã trôi khỏi màn hình → đưa người xem về lại đầu danh sách
              if (!next && (pager.rootRef.current?.getBoundingClientRect().top ?? 0) < 0) {
                pager.rootRef.current?.scrollIntoView({ block: 'start' });
              }
            }}
            className={`inline-flex items-center gap-2 rounded-full border border-(--mp-line) font-semibold text-(--mp-accent) transition-colors cursor-pointer hover:bg-(--mp-accent) hover:text-(--mp-on-accent) hover:border-(--mp-accent) ${nested ? 'px-4 py-1.5 text-xs' : 'px-6 py-3 text-sm'}`}
          >
            {pager.expanded
              ? l.showLess
              : unit === 'group' ? l.showMoreGroups(rest.length) : unit === 'room' ? l.showMoreRooms(rest.length) : l.showMore(rest.length)}
            {pager.expanded ? <ChevronUp aria-hidden className="w-4 h-4" /> : <ChevronDown aria-hidden className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  }

  // ── Carousel ──
  return (
    <div ref={pager.rootRef} className={className} style={{ scrollMarginTop: 96 }}>
      <div
        ref={pager.trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel ?? (unit === 'room' ? l.roomsRegion : l.region)}
        tabIndex={0}
        className="relative flex items-start gap-8 overflow-x-auto overflow-y-hidden snap-x snap-mandatory -mx-2 px-2 -my-4 py-4 scroll-px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-x-contain focus-visible:outline-none transition-[height] duration-300 ease-out motion-reduce:transition-none pointer-fine:cursor-grab"
      >
        {pages.map((p, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={l.slide(i + 1, pages.length)}
            inert={i !== pager.page}
            className="w-full min-w-0 shrink-0 snap-start snap-always"
          >
            {renderPage(p.items, p.start)}
          </div>
        ))}
      </div>
      {controls === 'bottom' && (
        <MenuPagerControls pager={pager} itemCount={items.length} lang={lang} theme={theme} unit={unit} className="pt-8" />
      )}
    </div>
  );
}
