import { createContext, useContext, type ReactNode } from 'react';

/**
 * Cách hiển thị danh sách món khi nhiều hơn sức chứa của layout template:
 * - `carousel` — chia trang, trượt ngang (mặc định)
 * - `more`     — hiện trang đầu + nút "Xem thêm N món"
 * - `all`      — hiện toàn bộ, lưới dài ra
 */
export type MenuDisplayMode = 'carousel' | 'more' | 'all';

export const MENU_DISPLAY_MODES: readonly MenuDisplayMode[] = ['carousel', 'more', 'all'];

/**
 * Tuỳ chọn hiển thị cấp-site (không phụ thuộc ngôn ngữ) — lưu ở `site.customData._settings`
 * (customData là object tự do ở backend nên không cần đổi schema/DTO).
 */
export interface SiteDisplaySettings {
  menuDisplay?: MenuDisplayMode;
}

/** Key dành riêng trong `site.customData` (cạnh vi/en/zh/ko) */
export const SITE_SETTINGS_KEY = '_settings';

export function readSiteSettings(customData: Record<string, unknown> | undefined): SiteDisplaySettings {
  const raw = customData?.[SITE_SETTINGS_KEY];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const menuDisplay = (raw as Record<string, unknown>).menuDisplay;
  return MENU_DISPLAY_MODES.includes(menuDisplay as MenuDisplayMode)
    ? { menuDisplay: menuDisplay as MenuDisplayMode }
    : {};
}

interface TemplateCustomState {
  /** Deep partial override of the template's i18n data */
  customData: Record<string, unknown>;
  /** Map of imageKey → dataURL/URL override */
  images: Record<string, string>;
  /** Tuỳ chọn hiển thị cấp-site (vd kiểu hiển thị menu) */
  settings?: SiteDisplaySettings;
  /**
   * Website đang hiển thị template — form của template (đặt phòng/đặt bàn...) cần `slug` để gửi về
   * đúng chủ site. `live=false` (editor, xem trước template) → form chỉ minh hoạ, không gửi thật.
   */
  site?: { slug: string; name: string; live: boolean };
}

const EMPTY: TemplateCustomState = { customData: {}, images: {} };

const Ctx = createContext<TemplateCustomState>(EMPTY);

export function TemplateCustomProvider({
  value,
  children,
}: {
  value: TemplateCustomState;
  children: ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Use inside template components to get customized data + images.
 *  Falls back to empty (templates render normally outside the editor). */
export const useTemplateCustom = () => useContext(Ctx);
