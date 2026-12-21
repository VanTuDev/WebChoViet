// Admin service — gọi các endpoint /admin/* của backend (JWT + role admin bắt buộc,
// xem BackEnd-WebChoViet/src/admin). Response backend đã bọc chuẩn { success, data }.
import { apiFetch } from './apiClient';

// ── Types — khớp AdminService backend (admin.service.ts) ───────────────────────

export interface AdminStats {
  totalUsers: number;
  newUsersLast7Days: number;
  totalSites: number;
  publishedSites: number;
  viewsLast30Days: number;
  clicksLast30Days: number;
  revenue: {
    last30Days: number;
    allTime: number;
    activeSubscriptions: number;
    pendingPayments: number;
  };
}

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'ultra';
  role: 'user' | 'admin';
  isSuspended: boolean;
  hasUnlimitedAccess: boolean;
  siteCount: number;
  createdAt: string;
}

interface AdminUserList {
  items: AdminUserListItem[];
  total: number;
  page: number;
  limit: number;
}

interface ListUsersParams {
  search?: string;
  plan?: 'free' | 'pro' | 'ultra';
  page?: number;
  limit?: number;
}

interface PlatformDaily {
  date: string;
  views: number;
  clicks: number;
  leaves: number;
  sessions: number;
}

export interface PlatformAnalytics {
  days: number;
  daily: PlatformDaily[];
  totals: { views: number; clicks: number; uniqueVisitors: number; bounceRate: number };
  topSites: { slug: string; views: number }[];
  deviceBreakdown: { mobile: number; tablet: number; desktop: number };
  userGrowth: { date: string; count: number }[];
  planDistribution: { free: number; pro: number; ultra: number };
  dailyRevenue: { date: string; amount: number; subscriptionAmount: number; templateAmount: number }[];
  conversionFunnel: { registered: number; withSite: number; publishedSite: number; paying: number };
}

// ── Public service API ──────────────────────────────────────────────────────────

export function fetchAdminStats(): Promise<AdminStats> {
  return apiFetch<AdminStats>('/admin/stats');
}

export function fetchAdminUsers(params: ListUsersParams = {}): Promise<AdminUserList> {
  const q = new URLSearchParams();
  if (params.search) q.set('search', params.search);
  if (params.plan) q.set('plan', params.plan);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const qs = q.toString();
  return apiFetch<AdminUserList>(`/admin/users${qs ? `?${qs}` : ''}`);
}

export function toggleSuspendUser(userId: string): Promise<{ id: string; isSuspended: boolean }> {
  return apiFetch(`/admin/users/${userId}/toggle-suspend`, { method: 'PATCH' });
}

/** Đổi vai trò user ⇄ admin (không áp dụng cho chính mình — backend từ chối). */
export function setUserRole(userId: string, role: 'user' | 'admin'): Promise<{ id: string; role: 'user' | 'admin' }> {
  return apiFetch(`/admin/users/${userId}/role`, { method: 'PATCH', data: { role } });
}

/** Cấp/thu hồi "quyền AS" — bỏ giới hạn draft/published/thanh toán template, không đổi gói thật. */
export function toggleUnlimitedAccessUser(userId: string): Promise<{ id: string; hasUnlimitedAccess: boolean }> {
  return apiFetch(`/admin/users/${userId}/toggle-unlimited-access`, { method: 'PATCH' });
}

export function fetchPlatformAnalytics(
  range: number | { fromDate: string; toDate: string },
): Promise<PlatformAnalytics> {
  const qs = typeof range === 'number'
    ? `days=${range}`
    : `fromDate=${range.fromDate}&toDate=${range.toDate}`;
  return apiFetch<PlatformAnalytics>(`/admin/analytics?${qs}`);
}

// ── Sites management ────────────────────────────────────────────────────────────

export interface AdminSiteListItem {
  id: string;
  slug: string;
  name: string;
  templateId: string;
  status: 'draft' | 'published';
  isPending: boolean;
  planLocked: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerAvatar?: string;
  createdAt: string;
  updatedAt: string;
}

interface AdminSiteList {
  items: AdminSiteListItem[];
  total: number;
  page: number;
  limit: number;
}

interface ListSitesParams {
  search?: string;
  status?: 'draft' | 'published';
  page?: number;
  limit?: number;
}

export function fetchAdminSites(params: ListSitesParams = {}): Promise<AdminSiteList> {
  const q = new URLSearchParams();
  if (params.search) q.set('search', params.search);
  if (params.status) q.set('status', params.status);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const qs = q.toString();
  return apiFetch<AdminSiteList>(`/admin/sites${qs ? `?${qs}` : ''}`);
}

export function toggleSitePending(siteId: string): Promise<{ id: string; isPending: boolean }> {
  return apiFetch(`/admin/sites/${siteId}/toggle-pending`, { method: 'PATCH' });
}

export function deleteSite(siteId: string): Promise<{ message: string }> {
  return apiFetch(`/admin/sites/${siteId}`, { method: 'DELETE' });
}

// ── Payments ─────────────────────────────────────────────────────────────────

export interface AdminPaymentListItem {
  id: string;
  userId: string;
  /** 'subscription' = mua gói Pro/Ultra, 'template' = mua 1 template cụ thể để xuất bản site */
  kind: 'subscription' | 'template';
  /** Subscription: planId (pro/ultra). Template: templateId. */
  itemLabel: string;
  orderCode: number;
  amount: number;
  status: 'pending' | 'success' | 'failed' | 'refunded';
  paidAt: string | null;
  createdAt: string;
  note?: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
}

export interface AdminPaymentTotals {
  successAmount: number;
  pendingAmount: number;
  failedCount: number;
  refundedAmount: number;
}

interface AdminPaymentList {
  items: AdminPaymentListItem[];
  total: number;
  page: number;
  limit: number;
  totals: AdminPaymentTotals;
}

interface ListPaymentsParams {
  search?: string;
  status?: 'pending' | 'success' | 'failed' | 'refunded';
  page?: number;
  limit?: number;
}

export function fetchAdminPayments(params: ListPaymentsParams = {}): Promise<AdminPaymentList> {
  const q = new URLSearchParams();
  if (params.search) q.set('search', params.search);
  if (params.status) q.set('status', params.status);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const qs = q.toString();
  return apiFetch<AdminPaymentList>(`/admin/payments${qs ? `?${qs}` : ''}`);
}

// ── Cash flow — gộp theo người dùng ─────────────────────────────────────────────

export interface AdminUserCashFlowItem {
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  plan: 'free' | 'pro' | 'ultra';
  orderCount: number;
  successCount: number;
  successAmount: number;
  pendingCount: number;
  pendingAmount: number;
  failedCount: number;
  lastOrderAt: string;
}

interface AdminUserCashFlowList {
  items: AdminUserCashFlowItem[];
  total: number;
  page: number;
  limit: number;
}

interface ListPaymentsByUserParams {
  search?: string;
  page?: number;
  limit?: number;
}

export function fetchAdminPaymentsByUser(params: ListPaymentsByUserParams = {}): Promise<AdminUserCashFlowList> {
  const q = new URLSearchParams();
  if (params.search) q.set('search', params.search);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const qs = q.toString();
  return apiFetch<AdminUserCashFlowList>(`/admin/payments/by-user${qs ? `?${qs}` : ''}`);
}

// ── Templates (giá theo từng gói — Free/Pro/Ultra) ─────────────────────────────

export function updateTemplateAccess(
  templateId: string,
  price: number,
  proPrice: number | null,
  ultraPrice: number | null,
): Promise<{ price: number; proPrice: number | null; ultraPrice: number | null }> {
  return apiFetch(`/admin/templates/${templateId}`, { method: 'PATCH', data: { price, proPrice, ultraPrice } });
}
