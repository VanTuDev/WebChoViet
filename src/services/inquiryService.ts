/**
 * Mini ERP — yêu cầu đặt phòng/tư vấn khách gửi từ website (khớp BackEnd-WebChoViet/src/inquiries).
 * - `submitBookingRequest`: form công khai trên template (không cần đăng nhập).
 * - Còn lại: chủ site xem/xử lý trong Dashboard → Mini ERP.
 */
import { apiFetch } from './apiClient';

export type InquiryKind = 'room_booking' | 'table_booking' | 'appointment';
export type InquiryStatus = 'new' | 'contacted' | 'confirmed' | 'cancelled';
export const INQUIRY_STATUSES: InquiryStatus[] = ['new', 'contacted', 'confirmed', 'cancelled'];

export interface BookingRequestPayload {
  kind?: InquiryKind;
  name: string;
  phone: string;
  facebook?: string;
  item?: string;
  checkIn?: string;
  checkOut?: string;
  note?: string;
  lang?: string;
  /** honeypot — luôn để trống */
  website?: string;
}

export async function submitBookingRequest(slug: string, payload: BookingRequestPayload): Promise<void> {
  await apiFetch(`/inquiries/public/${encodeURIComponent(slug)}`, { method: 'POST', data: payload }, 'Không gửi được yêu cầu.');
}

export interface Inquiry {
  id: string;
  siteId: string;
  siteName: string;
  siteSlug: string;
  kind: InquiryKind;
  name: string;
  phone: string;
  facebook: string;
  item: string;
  checkIn: string;
  checkOut: string;
  nights: number | null;
  note: string;
  lang: string;
  status: InquiryStatus;
  ownerNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryPage {
  items: Inquiry[];
  total: number;
  page: number;
  limit: number;
}

export interface InquirySummary {
  newCount: number;
  total: number;
  bySite: Record<string, number>;
}

export function fetchInquiries(params: { siteId?: string; status?: InquiryStatus | ''; q?: string; page?: number; limit?: number }) {
  const qs = new URLSearchParams();
  if (params.siteId) qs.set('siteId', params.siteId);
  if (params.status) qs.set('status', params.status);
  if (params.q) qs.set('q', params.q);
  qs.set('page', String(params.page ?? 1));
  qs.set('limit', String(params.limit ?? 20));
  return apiFetch<InquiryPage>(`/inquiries?${qs.toString()}`, undefined, 'Không tải được danh sách yêu cầu.');
}

export const fetchInquirySummary = () => apiFetch<InquirySummary>('/inquiries/summary');

export const updateInquiry = (id: string, patch: { status?: InquiryStatus; ownerNote?: string }) =>
  apiFetch<Inquiry>(`/inquiries/${encodeURIComponent(id)}`, { method: 'PATCH', data: patch }, 'Không cập nhật được yêu cầu.');

export const deleteInquiry = (id: string) =>
  apiFetch<{ id: string }>(`/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' }, 'Không xoá được yêu cầu.');

/** Sự kiện báo số yêu cầu mới vừa đổi (trang Mini ERP → badge sidebar Dashboard) */
export const INQUIRY_SUMMARY_EVENT = 'vngoweb:inquiry-summary';
export const notifyInquirySummaryChanged = () => window.dispatchEvent(new Event(INQUIRY_SUMMARY_EVENT));

/** SĐT Việt Nam → dạng dùng cho tel:/Zalo ("+84 905 123 456" → "0905123456") */
export function normalizeVnPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('84') && digits.length >= 11 ? `0${digits.slice(2)}` : digits;
}

/** Chỉ trả URL khi đúng là link Facebook/Messenger (dữ liệu khách nhập — không tin thẳng làm href) */
export function safeFacebookHref(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const host = url.hostname.toLowerCase();
    return /(^|\.)(facebook\.com|fb\.com|fb\.me|m\.me|messenger\.com)$/.test(host) ? url.toString() : null;
  } catch {
    return null;
  }
}
