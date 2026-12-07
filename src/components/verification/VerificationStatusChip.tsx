/** Nhãn trạng thái xác thực kinh doanh nhỏ trên thẻ website (Dashboard) — bấm để mở hộp thoại xác thực */
import { BadgeCheck, Clock3, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SiteVerificationStatus } from '../../types';

const CHIP: Record<SiteVerificationStatus, { label: string; title: string; className: string; Icon: typeof BadgeCheck }> = {
  verified: {
    label: 'Đã xác thực',
    title: 'Website đang hiện huy hiệu "Đã xác thực kinh doanh"',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    Icon: BadgeCheck,
  },
  pending: {
    label: 'Chờ duyệt',
    title: 'Hồ sơ xác thực kinh doanh đang chờ VNGOWEB duyệt',
    className: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    Icon: Clock3,
  },
  rejected: {
    label: 'Gửi lại hồ sơ',
    title: 'Hồ sơ xác thực chưa được duyệt — bấm để xem lý do và gửi lại',
    className: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    Icon: ShieldAlert,
  },
  none: {
    label: 'Xác thực kinh doanh',
    title: 'Gửi giấy phép kinh doanh để website hiện huy hiệu "Đã xác thực kinh doanh"',
    className: 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary',
    Icon: ShieldCheck,
  },
};

export default function VerificationStatusChip({
  status = 'none', onClick, className = '',
}: {
  status?: SiteVerificationStatus;
  onClick?: () => void;
  className?: string;
}) {
  const c = CHIP[status] ?? CHIP.none;
  const Icon = c.Icon;
  return (
    <button
      type="button"
      onClick={onClick}
      title={c.title}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition-colors cursor-pointer ${c.className} ${className}`}
    >
      <Icon aria-hidden className="w-3 h-3" />
      {c.label}
    </button>
  );
}
