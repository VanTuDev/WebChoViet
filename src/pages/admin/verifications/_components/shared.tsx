/** Phần dùng chung của trang "Xác thực & Báo cáo": định dạng thời gian/dung lượng, chip trạng thái, nút xác nhận 2 bước, form lý do */
import { useEffect, useId, useState, type ReactNode } from 'react';
import { BadgeCheck, Clock3, Loader2, ShieldAlert, ShieldQuestion } from 'lucide-react';
import type { SiteVerificationStatus } from '../../../../types';

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('vi-VN', {
    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

export function timeAgo(iso?: string | null): string {
  if (!iso) return '';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return `${min} phút trước`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return formatDateTime(iso);
}

/** `<time>` hiển thị "x phút trước", di chuột xem giờ chính xác */
export function RelativeTime({ iso, prefix }: { iso?: string | null; prefix?: string }) {
  if (!iso) return null;
  return (
    <time dateTime={iso} title={formatDateTime(iso)}>
      {prefix ? `${prefix} ` : ''}{timeAgo(iso)}
    </time>
  );
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const SITE_CHIP: Record<SiteVerificationStatus, { label: string; className: string; Icon: typeof BadgeCheck }> = {
  verified: { label: 'Đã xác thực', className: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30', Icon: BadgeCheck },
  pending: { label: 'Đang chờ duyệt', className: 'bg-amber-500/10 text-amber-300 border-amber-500/30', Icon: Clock3 },
  rejected: { label: 'Bị từ chối', className: 'bg-rose-500/10 text-rose-300 border-rose-500/30', Icon: ShieldAlert },
  none: { label: 'Chưa xác thực', className: 'bg-slate-500/10 text-slate-300 border-slate-600', Icon: ShieldQuestion },
};

export function SiteVerificationChip({ status }: { status: SiteVerificationStatus }) {
  const c = SITE_CHIP[status] ?? SITE_CHIP.none;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${c.className}`}>
      <c.Icon aria-hidden className="h-3 w-3" />
      {c.label}
    </span>
  );
}

export function Chip({ children, tone = 'slate', className = '' }: {
  children: ReactNode;
  tone?: 'slate' | 'rose' | 'amber' | 'emerald' | 'violet' | 'sky';
  className?: string;
}) {
  const tones = {
    slate: 'bg-slate-500/10 text-slate-300 border-slate-600',
    rose: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    violet: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
    sky: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  } as const;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export const BTN = 'inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
export const BTN_APPROVE = `${BTN} bg-emerald-500 text-slate-950 hover:bg-emerald-400`;
export const BTN_DANGER = `${BTN} border border-rose-500/40 text-rose-300 hover:bg-rose-500/10`;
export const BTN_DANGER_SOLID = `${BTN} bg-rose-500 text-white hover:bg-rose-400`;
export const BTN_NEUTRAL = `${BTN} border border-slate-700 text-slate-200 hover:bg-slate-800`;
export const BTN_PRIMARY = `${BTN} bg-primary-container text-white hover:brightness-110`;

/**
 * Nút 2 bước cho thao tác ảnh hưởng tới khách (khoá website...): bấm lần 1 đổi sang "Bấm lần nữa để xác nhận",
 * tự huỷ sau 4 giây — nhanh hơn hộp thoại confirm() nhưng vẫn chống bấm nhầm.
 */
export function ConfirmButton({
  children, confirmLabel, onConfirm, className, confirmClassName, disabled, busy,
}: {
  children: ReactNode;
  confirmLabel: ReactNode;
  onConfirm: () => void;
  className: string;
  confirmClassName: string;
  disabled?: boolean;
  busy?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [armed]);

  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={() => {
        if (armed) { setArmed(false); onConfirm(); } else setArmed(true);
      }}
      className={armed ? confirmClassName : className}
    >
      {busy && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {armed ? confirmLabel : children}
    </button>
  );
}

/** Form nhập lý do (từ chối / thu hồi) — có sẵn lý do mẫu bấm 1 chạm, lý do được gửi kèm email cho chủ website */
export function ReasonForm({
  label, presets, submitLabel, busy, onSubmit, onCancel,
}: {
  label: string;
  presets: string[];
  submitLabel: string;
  busy?: boolean;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [text, setText] = useState('');
  const trimmed = text.trim();

  const addPreset = (p: string) => {
    if (text.includes(p)) return;
    setText(prev => (prev.trim() ? `${prev.trim().replace(/[.;,]?$/, '.')} ${p}` : p).slice(0, 500));
  };

  return (
    <form
      onSubmit={e => { e.preventDefault(); if (trimmed && !busy) onSubmit(trimmed); }}
      className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-3.5 sm:p-4 space-y-3"
    >
      <label htmlFor={id} className="block text-xs font-semibold text-rose-200">{label}</label>
      <ul className="flex flex-wrap gap-1.5" aria-label="Lý do mẫu">
        {presets.map(p => {
          const picked = text.includes(p);
          return (
            <li key={p}>
              <button
                type="button"
                onClick={() => addPreset(p)}
                aria-pressed={picked}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  picked
                    ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                    : 'border-slate-700 text-slate-300 hover:border-rose-400/50 hover:text-rose-200'
                }`}
              >
                {p}
              </button>
            </li>
          );
        })}
      </ul>
      <textarea
        id={id}
        value={text}
        onChange={e => setText(e.target.value)}
        maxLength={500}
        rows={3}
        autoFocus
        placeholder="Lý do sẽ được gửi kèm email cho chủ website..."
        className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-rose-400/60 focus:outline-none"
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] text-slate-500">{text.length}/500 ký tự</span>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className={`${BTN_NEUTRAL} flex-1 sm:flex-none`}>Huỷ</button>
          <button type="submit" disabled={!trimmed || busy} className={`${BTN_DANGER_SOLID} flex-1 sm:flex-none`}>
            {busy && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

export function errorMessage(err: unknown, fallback = 'Thao tác thất bại, vui lòng thử lại.'): string {
  return err instanceof Error && err.message ? err.message : fallback;
}
