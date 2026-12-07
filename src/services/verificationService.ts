/**
 * Xác thực kinh doanh + báo cáo website — khớp BackEnd-WebChoViet/src/verification/*.
 * - Chủ site: xem trạng thái, gửi hồ sơ (1–3 ảnh/PDF giấy phép kinh doanh).
 * - Khách truy cập: báo cáo website (nút "!" trên site public), không cần đăng nhập.
 */
import { apiFetch } from './apiClient';
import type { SiteVerificationStatus } from '../types';

export type VerificationReviewStatus = 'pending' | 'approved' | 'rejected' | 'superseded';

export interface OwnerVerificationView {
  siteId: string;
  status: SiteVerificationStatus;
  verifiedAt: string | null;
  latest: {
    businessName: string;
    registrationNumber: string;
    submittedAt: string;
    reviewStatus: VerificationReviewStatus;
    reviewNote: string;
    reviewedAt: string | null;
    documentCount: number;
  } | null;
}

export const MAX_VERIFICATION_FILES = 3;
export const MAX_VERIFICATION_FILE_BYTES = 10 * 1024 * 1024;
export const VERIFICATION_ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf';

export async function getVerificationStatus(siteId: string): Promise<OwnerVerificationView> {
  return apiFetch<OwnerVerificationView>(`/verification/sites/${encodeURIComponent(siteId)}`);
}

export interface SubmitVerificationInput {
  files: File[];
  businessName: string;
  registrationNumber?: string;
  note?: string;
}

export async function submitVerification(
  siteId: string,
  input: SubmitVerificationInput,
  onProgress?: (percent: number) => void,
): Promise<OwnerVerificationView> {
  const form = new FormData();
  for (const f of input.files) form.append('files', f, f.name);
  form.append('businessName', input.businessName.trim());
  if (input.registrationNumber?.trim()) form.append('registrationNumber', input.registrationNumber.trim());
  if (input.note?.trim()) form.append('note', input.note.trim());
  return apiFetch<OwnerVerificationView>(
    `/verification/sites/${encodeURIComponent(siteId)}`,
    {
      method: 'POST',
      data: form,
      onUploadProgress: e => {
        if (onProgress && e.total) onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
      },
    },
    'Gửi hồ sơ thất bại. Vui lòng thử lại.',
  );
}

export type SiteReportReason = 'fake_business' | 'scam' | 'wrong_info' | 'inappropriate' | 'other';
export const SITE_REPORT_REASONS: SiteReportReason[] = ['fake_business', 'scam', 'wrong_info', 'inappropriate', 'other'];

export async function reportSite(
  slug: string,
  payload: { reason: SiteReportReason; message?: string; reporterEmail?: string; website?: string },
): Promise<void> {
  await apiFetch(`/verification/report/${encodeURIComponent(slug)}`, { method: 'POST', data: payload }, 'Không gửi được báo cáo.');
}
