import { useEffect, useState } from 'react';
import {
  BedDouble, CalendarDays, Check, Copy, Facebook, Globe, Loader2, MessageCircle, NotebookPen, Phone, Trash2,
} from 'lucide-react';
import {
  INQUIRY_STATUSES, normalizeVnPhone, safeFacebookHref, type Inquiry, type InquiryStatus,
} from '../../../../services/inquiryService';
import { STATUS_META, arrivalHint, formatStayDate, fullDateTime, timeAgo } from './inquiryMeta';

const LANG_LABEL: Record<string, string> = { en: 'Tiếng Anh', zh: 'Tiếng Trung', ko: 'Tiếng Hàn' };

interface Props {
  inquiry: Inquiry;
  /** Hiện tên website (khi chủ có nhiều site và đang xem tất cả) */
  showSite: boolean;
  highlighted: boolean;
  onStatus: (inquiry: Inquiry, status: InquiryStatus) => Promise<void>;
  onSaveNote: (inquiry: Inquiry, note: string) => Promise<void>;
  onDelete: (inquiry: Inquiry) => void;
  /** Bấm Gọi/Zalo trên yêu cầu "Mới" → tự chuyển sang "Đã liên hệ" */
  onContacted: (inquiry: Inquiry) => void;
}

/** Thẻ 1 yêu cầu đặt phòng — thông tin khách, liên hệ nhanh, bước xử lý, ghi chú nội bộ */
export default function InquiryCard({ inquiry: q, showSite, highlighted, onStatus, onSaveNote, onDelete, onContacted }: Props) {
  const meta = STATUS_META[q.status];
  const phone = normalizeVnPhone(q.phone);
  const fbHref = q.facebook ? safeFacebookHref(q.facebook) : null;
  const hint = q.checkIn && (q.status === 'new' || q.status === 'contacted') ? arrivalHint(q.checkIn) : null;

  const [busy, setBusy] = useState<InquiryStatus | null>(null);
  const [note, setNote] = useState(q.ownerNote);
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setNote(q.ownerNote), [q.ownerNote]);

  const changeStatus = async (s: InquiryStatus) => {
    if (s === q.status || busy) return;
    setBusy(s);
    try { await onStatus(q, s); } finally { setBusy(null); }
  };

  const saveNote = async () => {
    setSavingNote(true);
    try {
      await onSaveNote(q, note);
      setNoteSaved(true);
      window.setTimeout(() => setNoteSaved(false), 2000);
    } finally {
      setSavingNote(false);
    }
  };

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch { /* trình duyệt chặn clipboard — bỏ qua */ }
  };

  const contacted = () => { if (q.status === 'new') onContacted(q); };
  const titleId = `inq-${q.id}-name`;

  return (
    <article
      id={`inquiry-${q.id}`}
      aria-labelledby={titleId}
      className={`scroll-mt-24 bg-white rounded-2xl border shadow-sm transition-shadow ${
        highlighted ? 'border-primary ring-4 ring-primary/15 shadow-lg' : q.status === 'new' ? 'border-amber-200' : 'border-gray-100'
      }`}
    >
      {/* ── Đầu thẻ: khách + trạng thái + thời gian ── */}
      <header className="flex flex-wrap items-start justify-between gap-3 px-4 sm:px-5 pt-4">
        <div className="min-w-0">
          <h3 id={titleId} className="text-base font-bold text-gray-900 truncate">{q.name}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
            <time dateTime={q.createdAt} title={fullDateTime(q.createdAt)}>{timeAgo(q.createdAt)}</time>
            {showSite && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1"><Globe aria-hidden className="h-3 w-3" />{q.siteName}</span>
              </>
            )}
            {LANG_LABEL[q.lang] && (
              <>
                <span aria-hidden>·</span>
                <span>Khách xem bằng {LANG_LABEL[q.lang]}</span>
              </>
            )}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${meta.chip}`}>
          <meta.Icon aria-hidden className="h-3.5 w-3.5" />
          {meta.short}
        </span>
      </header>

      {/* ── Thông tin đặt phòng ── */}
      <dl className="grid gap-x-6 gap-y-3 px-4 sm:px-5 pt-4 sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <dt className="sr-only">Phòng</dt>
          <BedDouble aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
          <dd className="text-sm text-gray-800">{q.item || <span className="text-gray-500">Chưa chọn phòng — nhờ bạn tư vấn</span>}</dd>
        </div>
        {q.checkIn && q.checkOut && (
          <div className="flex items-start gap-2.5">
            <dt className="sr-only">Lưu trú</dt>
            <CalendarDays aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
            <dd className="text-sm text-gray-800">
              <span className="font-medium">{formatStayDate(q.checkIn)}</span>
              <span className="text-gray-400"> → </span>
              <span className="font-medium">{formatStayDate(q.checkOut)}</span>
              {q.nights ? <span className="ml-1.5 inline-block whitespace-nowrap rounded-md bg-gray-100 px-1.5 py-0.5 text-xs font-semibold text-gray-700">{q.nights} đêm</span> : null}
              {hint && (
                <span className={`mt-1 block text-xs font-semibold ${hint.urgent ? 'text-rose-600' : 'text-gray-500'}`}>{hint.text}</span>
              )}
            </dd>
          </div>
        )}
        <div className="flex items-start gap-2.5">
          <dt className="sr-only">Số điện thoại</dt>
          <Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
          <dd className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 tabular-nums">
            {q.phone}
            <button
              type="button"
              onClick={copyPhone}
              className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              aria-label={copied ? 'Đã sao chép số điện thoại' : 'Sao chép số điện thoại'}
              title={copied ? 'Đã sao chép' : 'Sao chép'}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </dd>
        </div>
        {q.facebook && (
          <div className="flex items-start gap-2.5 min-w-0">
            <dt className="sr-only">Facebook</dt>
            <Facebook aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
            <dd className="min-w-0 text-sm">
              {fbHref ? (
                <a href={fbHref} target="_blank" rel="noopener noreferrer nofollow" className="block truncate text-blue-700 hover:underline">{q.facebook}</a>
              ) : (
                <span className="block truncate text-gray-700">{q.facebook}</span>
              )}
            </dd>
          </div>
        )}
      </dl>

      {q.note && (
        <blockquote className="mx-4 sm:mx-5 mt-4 rounded-xl bg-gray-50 px-3.5 py-2.5 text-sm leading-relaxed text-gray-700 whitespace-pre-line">
          <span className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-gray-400">Ghi chú của khách</span>
          {q.note}
        </blockquote>
      )}

      {/* ── Liên hệ nhanh ── */}
      <p className="flex flex-wrap gap-2 px-4 sm:px-5 pt-4">
        <a
          href={`tel:${phone}`}
          onClick={contacted}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          <Phone aria-hidden className="h-4 w-4" /> Gọi khách
        </a>
        <a
          href={`https://zalo.me/${phone}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={contacted}
          className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
        >
          <MessageCircle aria-hidden className="h-4 w-4" /> Nhắn Zalo
        </a>
        {fbHref && (
          <a
            href={fbHref}
            target="_blank"
            rel="noopener noreferrer nofollow"
            onClick={contacted}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Facebook aria-hidden className="h-4 w-4" /> Facebook
          </a>
        )}
      </p>

      {/* ── Bước xử lý ── */}
      <fieldset className="mx-4 sm:mx-5 mt-5">
        <legend className="mb-2 text-[11px] font-bold uppercase tracking-wide text-gray-400">Trạng thái xử lý</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {INQUIRY_STATUSES.map(s => {
            const m = STATUS_META[s];
            const on = q.status === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                disabled={!!busy}
                onClick={() => changeStatus(s)}
                title={m.label}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold ring-1 transition-colors cursor-pointer disabled:cursor-wait ${
                  on ? m.active : 'bg-white text-gray-600 ring-gray-200 hover:bg-gray-50'
                }`}
              >
                {busy === s ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <m.Icon aria-hidden className="h-3.5 w-3.5" />}
                {m.short}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* ── Ghi chú nội bộ + xoá ── */}
      <footer className="mt-4 flex flex-col gap-3 border-t border-gray-100 px-4 sm:px-5 py-3">
        <details className="group" open={!!q.ownerNote}>
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900">
            <NotebookPen aria-hidden className="h-3.5 w-3.5" />
            Ghi chú nội bộ{q.ownerNote ? '' : ' (chỉ bạn thấy)'}
          </summary>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start">
            <label htmlFor={`inq-${q.id}-note`} className="sr-only">Ghi chú nội bộ</label>
            <textarea
              id={`inq-${q.id}-note`}
              value={note}
              maxLength={1000}
              rows={2}
              onChange={e => setNote(e.target.value)}
              placeholder="Ghi chú riêng về khách này (báo giá, tiền cọc, hẹn gọi lại...)"
              className="min-h-16 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary focus:bg-white"
            />
            <button
              type="button"
              onClick={saveNote}
              disabled={savingNote || note === q.ownerNote}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {savingNote ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : noteSaved ? <Check aria-hidden className="h-3.5 w-3.5" /> : null}
              {noteSaved ? 'Đã lưu' : 'Lưu ghi chú'}
            </button>
          </div>
        </details>
        <button
          type="button"
          onClick={() => onDelete(q)}
          className="self-end inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
        >
          <Trash2 aria-hidden className="h-3.5 w-3.5" /> Xoá yêu cầu
        </button>
      </footer>
    </article>
  );
}
