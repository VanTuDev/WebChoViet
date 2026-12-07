/**
 * Bộ công cụ menu co giãn cho template FnB — xem chú thích đầu từng file:
 * - MenuPager.tsx  : chia trang / carousel / "Xem thêm" giữ nguyên layout gốc của template
 * - MenuPhoto.tsx  : ảnh món + ô minh hoạ khi món chưa có ảnh
 * - menuData.ts    : quy ước ảnh theo vị trí, `_sample`, nhóm món (tab lọc thật)
 */
export { MenuPager, MenuPagerControls, useMenuPager, MENU_FOCUS_EVENT } from './MenuPager';
export type { MenuPagerApi, MenuPagerTheme, MenuPagerUnit, MenuFocusDetail } from './MenuPager';
export { default as MenuPhoto, pickDishIcon } from './MenuPhoto';
export {
  createMenuImageResolver, menuImageKey, sampleIndexOf, isSampleAt,
  deriveCategories, hasRealCategories, filterByCategory, hasText,
} from './menuData';
export type { MenuImageSource } from './menuData';
export { getMenuLabels } from './labels';
