/** Trang quản trị "Xác thực & Báo cáo" — khớp BackEnd-WebChoViet/src/verification/verification-admin.controller.ts */
import { apiFetch } from './apiClient';
import type { SiteVerificationStatus } from '../types';
import type { SiteReportReason, VerificationReviewStatus } from './verificationService';

export interface AdminVerificationSummary {
  pendingVerifications: number;
  openReports: number;
}

export interface AdminVerificationDoc {
  format: string;
  bytes: number;
  originalName: string;
  previewUrl: string;
  originalUrl: string;
}

export interface AdminSiteBrief {
  name: string;
  slug: string;
  status: 'draft' | 'published';
  verificationStatus: SiteVerificationStatus;
  isPending: boolean;
}

export interface AdminVerificationItem {
  id: string;
  siteId: string;
  status: VerificationReviewStatus;
  businessName: string;
  registrationNumber: string;
  note: string;
  reviewNote: string;
  createdAt: string;
  reviewedAt: string | null;
  documents: AdminVerificationDoc[];
  site: AdminSiteBrief | null;
  owner: { name: string; email: string } | null;
  openReports: number;
}

export interface AdminReportItem {
  id: string;
  siteId: string;
  slug: string;
  reason: SiteReportReason;
  reasonLabel: string;
  message: string;
  reporterEmail: string;
  status: 'open' | 'resolved';
  createdAt: string;
  resolvedAt: string | null;
  site: (AdminSiteBrief & { verificationRequestedAt: string | null }) | null;
  owner: { name: string; email: string } | null;
  siteOpenReports: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const fetchVerificationSummary = () =>
  apiFetch<AdminVerificationSummary>('/admin/verifications/summary');

export const fetchAdminVerifications = (status: 'pending' | 'approved' | 'rejected', page = 1, limit = 12) =>
  apiFetch<Paged<AdminVerificationItem>>(`/admin/verifications?status=${status}&page=${page}&limit=${limit}`);

export const approveVerification = (id: string) =>
  apiFetch<{ id: string; status: VerificationReviewStatus }>(`/admin/verifications/${id}/approve`, { method: 'PATCH' });

export const rejectVerification = (id: string, reason: string) =>
  apiFetch<{ id: string; status: VerificationReviewStatus }>(`/admin/verifications/${id}/reject`, { method: 'PATCH', data: { reason } });

export const revokeSiteVerification = (siteId: string, reason: string) =>
  apiFetch(`/admin/sites/${encodeURIComponent(siteId)}/revoke-verification`, { method: 'PATCH', data: { reason } });

export const requestSiteVerification = (siteId: string) =>
  apiFetch<{ siteId: string; sent: boolean }>(`/admin/sites/${encodeURIComponent(siteId)}/request-verification`, { method: 'POST' });

export const fetchAdminReports = (status: 'open' | 'resolved', page = 1, limit = 15) =>
  apiFetch<Paged<AdminReportItem>>(`/admin/reports?status=${status}&page=${page}&limit=${limit}`);

export const resolveReport = (id: string) =>
  apiFetch<{ id: string; status: 'resolved' }>(`/admin/reports/${id}/resolve`, { method: 'PATCH' });

/**
 * Sự kiện báo "số hồ sơ chờ duyệt / báo cáo chưa xử lý vừa đổi" — trang Xác thực & Báo cáo phát ra sau
 * mỗi thao tác, AdminLayout nghe để cập nhật badge ở sidebar mà không cần reload.
 */
export const VERIFICATION_SUMMARY_EVENT = 'vngoweb:admin-verification-summary';
export const notifyVerificationSummaryChanged = () => window.dispatchEvent(new Event(VERIFICATION_SUMMARY_EVENT));
