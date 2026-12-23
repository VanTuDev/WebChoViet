import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { SiteConfig } from '../types';
import { type SnackbarState } from '../components/Snackbar/Snackbar';
import { type ConfirmDialogState } from '../components/ConfirmDialog/ConfirmDialog';
import { getAllSiteConfigs, deleteSiteConfig as apiDeleteSiteConfig } from '../services/siteConfigService';
import { type AuthUser, fetchMe, logoutRequest } from '../services/authService';
import { getToken, setToken } from '../services/authToken';

// ── Types ──────────────────────────────────────────────────────────────────────

interface AppContextType {
  // Template-editor sites
  siteConfigs: SiteConfig[];
  siteConfigsLoaded: boolean;
  loadSiteConfigs: () => Promise<void>;
  upsertSiteConfig: (config: SiteConfig) => void;
  removeSiteConfig: (id: string) => Promise<void>;
  // Snackbar — replaces window.alert. State + dismiss render ở RootLayout (trong route tree).
  snackbar: SnackbarState | null;
  showSnackbar: (message: string, type?: 'success' | 'error') => void;
  dismissSnackbar: () => void;
  // ConfirmDialog — replaces window.confirm
  confirmDialog: ConfirmDialogState | null;
  showConfirm: (dialog: ConfirmDialogState) => void;
  dismissConfirm: () => void;
  // LoginModal — mở được từ bất kỳ đâu trong app, không cần route riêng
  loginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  // Auth — Google OAuth session
  user: AuthUser | null;
  authLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ── Context ────────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextType | null>(null);

// AppProvider CHỈ cung cấp state/actions, KHÔNG tự render Snackbar/ConfirmDialog/LoginModal:
// ở main.tsx, AppProvider bọc NGOÀI <RouterProvider>, nên JSX render trực tiếp ở đây sẽ nằm
// ngoài cây Router — LoginModal dùng <Link>, cần Router context mới hoạt động được. Overlay
// UI được render ở RootLayout (src/layouts/RootLayout.tsx), đứng trong route tree.
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const snackbarCounter = useRef(0);

  // ── Auth state ──────────────────────────────────────────────────────────────
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // fetchMe() trả null cho CẢ 401 (token hết hạn — đã tự xoá token phía
  // authService) LẪN lỗi mạng thoáng qua (đã catch bên trong, xem authService.ts).
  // Nếu không phân biệt 2 trường hợp này, 1 request /auth/me trục trặc mạng
  // ngay lúc app vừa tải lại (hay gặp nhất sau khi PayOS redirect người dùng về
  // /payment-result) sẽ khiến isAuthenticated=false dù token vẫn còn nguyên
  // trong localStorage — RequireAuth coi như chưa đăng nhập, văng về Landing
  // Page kèm nút "Đăng nhập" dù phiên thực ra vẫn hợp lệ. Vì vậy: hễ token vẫn
  // còn sau khi fetchMe() thất bại (nghĩa là KHÔNG phải 401 — 401 đã tự xoá
  // token) thì thử lại vài lần trước khi kết luận là chưa đăng nhập. Sau đó vẫn
  // thử tiếp ở nền (server đang khởi động lại, máy vừa mở chưa có mạng...) để
  // phiên tự khôi phục, không bắt user đăng nhập lại khi token vẫn còn hạn.
  useEffect(() => {
    if (!getToken()) { setAuthLoading(false); return; }

    let cancelled = false;
    const RETRY_DELAYS_MS = [800, 2000];
    const BACKGROUND_RETRY_MS = 10_000;

    const restoreSession = async () => {
      for (let tries = 0; !cancelled; tries++) {
        const me = await fetchMe();
        if (cancelled) return;
        if (me) {
          setUser(me);
          setAuthLoading(false);
          // RequireAuth có thể đã mở modal đăng nhập trong lúc mất kết nối
          if (tries > RETRY_DELAYS_MS.length) setLoginModalOpen(false);
          return;
        }
        if (!getToken()) { setAuthLoading(false); return; }
        if (tries >= RETRY_DELAYS_MS.length) setAuthLoading(false);
        const delay = RETRY_DELAYS_MS[tries] ?? BACKGROUND_RETRY_MS;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    };

    void restoreSession();
    return () => { cancelled = true; };
  }, []);

  const login = async (token: string) => {
    setToken(token);
    setAuthLoading(true);
    const me = await fetchMe();
    setUser(me);
    setAuthLoading(false);
  };

  /** Gọi lại /auth/me — dùng sau khi gói thay đổi (vd vừa thanh toán xong) để cập nhật user.plan ngay. */
  const refreshUser = async () => {
    const me = await fetchMe();
    // null mà token vẫn còn = lỗi mạng thoáng qua, không phải hết phiên → giữ user hiện tại
    if (me || !getToken()) setUser(me);
  };

  const logout = async () => {
    await logoutRequest(); // đã tự xoá token phía client bên trong
    setUser(null);
    setSiteConfigs([]);
    setSiteConfigsLoaded(false);
  };

  // ── SiteConfig state ────────────────────────────────────────────────────────
  // Backend scope sẵn theo owner qua JWT (GET /sites/my) — không cần lọc phía client.
  const [siteConfigs, setSiteConfigs] = useState<SiteConfig[]>([]);
  const [siteConfigsLoaded, setSiteConfigsLoaded] = useState(false);

  const loadSiteConfigs = async () => {
    try {
      setSiteConfigs(await getAllSiteConfigs());
    } catch {
      setSiteConfigs([]);
    } finally {
      setSiteConfigsLoaded(true);
    }
  };

  // Chỉ load site sau khi biết chắc trạng thái đăng nhập — /sites/my cần JWT hợp lệ.
  useEffect(() => {
    if (authLoading) return;
    if (!user) { setSiteConfigs([]); setSiteConfigsLoaded(true); return; }
    loadSiteConfigs();
  }, [authLoading, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const upsertSiteConfig = (config: SiteConfig) => {
    setSiteConfigs(prev => {
      const idx = prev.findIndex(c => c.id === config.id);
      if (idx >= 0) return prev.map((c, i) => (i === idx ? config : c));
      return [config, ...prev];
    });
  };

  const removeSiteConfig = async (id: string) => {
    await apiDeleteSiteConfig(id);
    setSiteConfigs(prev => prev.filter(c => c.id !== id));
  };

  const showSnackbar = (message: string, type: 'success' | 'error' = 'success') =>
    setSnackbar({ id: ++snackbarCounter.current, message, type });

  const showConfirm = (dialog: ConfirmDialogState) => setConfirmDialog(dialog);
  const openLoginModal = () => setLoginModalOpen(true);

  return (
    <AppContext.Provider
      value={{
        siteConfigs, siteConfigsLoaded, loadSiteConfigs,
        upsertSiteConfig, removeSiteConfig,
        snackbar, showSnackbar, dismissSnackbar: () => setSnackbar(null),
        confirmDialog, showConfirm, dismissConfirm: () => setConfirmDialog(null),
        loginModalOpen, openLoginModal, closeLoginModal: () => setLoginModalOpen(false),
        user, authLoading, isAuthenticated: !!user,
        login, logout, refreshUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>');
  return ctx;
}
