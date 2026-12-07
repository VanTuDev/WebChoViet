import { BellRing, CheckCircle2, PhoneCall, XCircle, type LucideIcon } from 'lucide-react';
import type { InquiryStatus } from '../../../../services/inquiryService';

/** Nhãn + màu của từng bước xử lý yêu cầu (Mini ERP) */
export const STATUS_META: Record<InquiryStatus, { label: string; short: string; Icon: LucideIcon; chip: string; active: string }> = {
  new: {
    label: 'Mới — chưa liên hệ',
    short: 'Mới',
    Icon: BellRing,
    chip: 'bg-amber-50 text-amber-800 ring-amber-200',
    active: 'bg-amber-500 text-white ring-amber-500',
  },
  contacted: {
    label: 'Đã liên hệ khách',
    short: 'Đã liên hệ',
    Icon: PhoneCall,
    chip: 'bg-sky-50 text-sky-800 ring-sky-200',
    active: 'bg-sky-600 text-white ring-sky-600',
  },
  confirmed: {
    label: 'Đã chốt đặt phòng',
    short: 'Đã chốt',
    Icon: CheckCircle2,
    chip: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    active: 'bg-emerald-600 text-white ring-emerald-600',
  },
  cancelled: {
    label: 'Khách huỷ / không chốt',
    short: 'Đã huỷ',
    Icon: XCircle,
    chip: 'bg-slate-100 text-slate-600 ring-slate-200',
    active: 'bg-slate-600 text-white ring-slate-600',
  },
};

const WEEKDAY = new Intl.DateTimeFormat('vi-VN', { weekday: 'short' });

/** "2026-12-24" → "24/12/2026 (Th 5)" */
export function formatStayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y} (${WEEKDAY.format(date)})`;
}

/** Ngày nhận phòng còn bao lâu — để chủ site ưu tiên khách sắp đến */
export function arrivalHint(checkIn: string): { text: string; urgent: boolean } | null {
  const [y, m, d] = checkIn.split('-').map(Number);
  if (!y || !m || !d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return { text: 'Ngày nhận phòng đã qua', urgent: false };
  if (days === 0) return { text: 'Nhận phòng hôm nay', urgent: true };
  if (days === 1) return { text: 'Nhận phòng ngày mai', urgent: true };
  if (days <= 7) return { text: `Còn ${days} ngày tới ngày nhận phòng`, urgent: days <= 3 };
  return null;
}

/** "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước", rồi ngày cụ thể */
export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return `${min} phút trước`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} ngày trước`;
  return new Date(iso).toLocaleDateString('vi-VN');
}

export const fullDateTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
