/**
 * Nhãn giao diện của bộ menu dùng chung (nút trang, "Xem thêm"...) — 4 ngôn ngữ nội dung site
 * (vi/en/zh/ko). Đây là chữ của CHÍNH điều khiển, không phải nội dung chủ quán nhập.
 */
export interface MenuUiLabels {
  region: string;
  pagination: string;
  prev: string;
  next: string;
  goToPage: (page: number) => string;
  slide: (page: number, total: number) => string;
  range: (from: number, to: number, total: number) => string;
  /** Như `range` nhưng đơn vị là NHÓM món (pager lật theo nhóm) */
  rangeGroups: (from: number, to: number, total: number) => string;
  showMore: (count: number) => string;
  showMoreGroups: (count: number) => string;
  /** Đơn vị PHÒNG (villa/homestay) — vùng, điều hướng, khoảng, "Xem thêm N phòng" */
  roomsRegion: string;
  roomsPagination: string;
  rangeRooms: (from: number, to: number, total: number) => string;
  showMoreRooms: (count: number) => string;
  showLess: string;
  all: string;
  /** Gợi ý trên màn hình cảm ứng: danh sách lướt ngang được */
  swipeHint: string;
}

const LABELS: Record<'vi' | 'en' | 'zh' | 'ko', MenuUiLabels> = {
  vi: {
    region: 'Thực đơn',
    pagination: 'Chuyển trang thực đơn',
    prev: 'Trang trước',
    next: 'Trang sau',
    goToPage: p => `Tới trang ${p}`,
    slide: (p, n) => `Trang ${p}/${n}`,
    range: (a, b, n) => (a === b ? `Món ${a} / ${n}` : `Món ${a}–${b} / ${n}`),
    rangeGroups: (a, b, n) => (a === b ? `Nhóm ${a} / ${n}` : `Nhóm ${a}–${b} / ${n}`),
    showMore: n => `Xem thêm ${n} món`,
    showMoreGroups: n => `Xem thêm ${n} nhóm món`,
    roomsRegion: 'Danh sách phòng',
    roomsPagination: 'Chuyển trang danh sách phòng',
    rangeRooms: (a, b, n) => (a === b ? `Phòng ${a} / ${n}` : `Phòng ${a}–${b} / ${n}`),
    showMoreRooms: n => `Xem thêm ${n} phòng`,
    showLess: 'Thu gọn',
    all: 'Tất cả',
    swipeHint: 'Vuốt ngang để xem thêm',
  },
  en: {
    region: 'Menu',
    pagination: 'Menu pages',
    prev: 'Previous page',
    next: 'Next page',
    goToPage: p => `Go to page ${p}`,
    slide: (p, n) => `Page ${p} of ${n}`,
    range: (a, b, n) => (a === b ? `Item ${a} of ${n}` : `Items ${a}–${b} of ${n}`),
    rangeGroups: (a, b, n) => (a === b ? `Category ${a} of ${n}` : `Categories ${a}–${b} of ${n}`),
    showMore: n => `Show ${n} more`,
    showMoreGroups: n => `Show ${n} more ${n === 1 ? 'category' : 'categories'}`,
    roomsRegion: 'Rooms',
    roomsPagination: 'Room list pages',
    rangeRooms: (a, b, n) => (a === b ? `Room ${a} of ${n}` : `Rooms ${a}–${b} of ${n}`),
    showMoreRooms: n => `Show ${n} more ${n === 1 ? 'room' : 'rooms'}`,
    showLess: 'Show less',
    all: 'All',
    swipeHint: 'Swipe to see more',
  },
  zh: {
    region: '菜单',
    pagination: '菜单分页',
    prev: '上一页',
    next: '下一页',
    goToPage: p => `转到第 ${p} 页`,
    slide: (p, n) => `第 ${p}/${n} 页`,
    range: (a, b, n) => (a === b ? `第 ${a} 项，共 ${n} 项` : `第 ${a}–${b} 项，共 ${n} 项`),
    rangeGroups: (a, b, n) => (a === b ? `第 ${a} 类，共 ${n} 类` : `第 ${a}–${b} 类，共 ${n} 类`),
    showMore: n => `查看更多 ${n} 项`,
    showMoreGroups: n => `查看更多 ${n} 个分类`,
    roomsRegion: '房型列表',
    roomsPagination: '房型分页',
    rangeRooms: (a, b, n) => (a === b ? `第 ${a} 间，共 ${n} 间` : `第 ${a}–${b} 间，共 ${n} 间`),
    showMoreRooms: n => `查看更多 ${n} 间房`,
    showLess: '收起',
    all: '全部',
    swipeHint: '左右滑动查看更多',
  },
  ko: {
    region: '메뉴',
    pagination: '메뉴 페이지',
    prev: '이전 페이지',
    next: '다음 페이지',
    goToPage: p => `${p}페이지로 이동`,
    slide: (p, n) => `${n}페이지 중 ${p}페이지`,
    range: (a, b, n) => (a === b ? `${n}개 중 ${a}번째` : `${n}개 중 ${a}–${b}`),
    rangeGroups: (a, b, n) => (a === b ? `${n}개 카테고리 중 ${a}번째` : `${n}개 카테고리 중 ${a}–${b}`),
    showMore: n => `${n}개 더 보기`,
    showMoreGroups: n => `카테고리 ${n}개 더 보기`,
    roomsRegion: '객실 목록',
    roomsPagination: '객실 목록 페이지',
    rangeRooms: (a, b, n) => (a === b ? `객실 ${n}개 중 ${a}번째` : `객실 ${n}개 중 ${a}–${b}`),
    showMoreRooms: n => `객실 ${n}개 더 보기`,
    showLess: '접기',
    all: '전체',
    swipeHint: '좌우로 밀어서 더 보기',
  },
};

export function getMenuLabels(lang?: string): MenuUiLabels {
  return LABELS[(lang ?? 'vi') as keyof typeof LABELS] ?? LABELS.vi;
}
