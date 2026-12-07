/**
 * ─── Form "Yêu cầu đặt phòng" dùng chung cho template lưu trú (villa/homestay/camp) ────────────
 *
 * Khách điền họ tên, SĐT, Facebook (tuỳ chọn), phòng, ngày nhận/trả, ghi chú → "Gửi yêu cầu tư vấn"
 * → yêu cầu về Mini ERP của chủ site + email báo chủ site. Chủ site tự liên hệ khách.
 *
 * - Màu theo template: `accent` (màu nhấn) + `tone` (nền sáng/tối nơi đặt form).
 * - Nút "Đặt phòng này" trên thẻ phòng: `<a href="#booking-request" onClick={() => prefillBooking(tên)}>`
 *   → form tự chọn sẵn phòng đó (sự kiện BOOKING_PREFILL_EVENT) và trình duyệt cuộn tới form.
 * - Trong editor / xem trước template (`site.live` false hoặc không có site): bấm gửi chỉ hiện trạng
 *   thái thành công minh hoạ, KHÔNG gửi yêu cầu thật.
 * - Chữ giao diện 4 ngôn ngữ ở ./labels.ts (không nằm trong i18n của template).
 */
import { useEffect, useId, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, Loader2, Phone, Send, ShieldCheck } from 'lucide-react';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { submitBookingRequest } from '../../../../services/inquiryService';
import { getBookingLabels } from './labels';

export const BOOKING_SECTION_ID = 'booking-request';
export const BOOKING_PREFILL_EVENT = 'vngo:booking-prefill';

export interface BookingPrefill {
  room?: string;
  /** YYYY-MM-DD — vd lấy từ widget chọn ngày sẵn có của template */
  checkIn?: string;
  checkOut?: string;
}

/** Gắn vào onClick của nút "Đặt phòng" (thẻ phòng) — chọn sẵn phòng/ngày trong form; href="#booking-request" lo phần cuộn */
export function prefillBooking(room?: string, dates?: Omit<BookingPrefill, 'room'>) {
  const detail: BookingPrefill = { room: room ?? '', ...dates };
  window.dispatchEvent(new CustomEvent(BOOKING_PREFILL_EVENT, { detail }));
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const DAY_MS = 86_400_000;

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toIsoDate(new Date(y, m - 1, d + days));
}

function nightsBetween(a: string, b: string): number {
  if (!a || !b) return 0;
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / DAY_MS);
}

function formatDay(iso: string, locale: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'short', day: '2-digit', month: '2-digit' });
}

/** Chữ trên nền màu nhấn: trắng hay đen theo độ sáng của màu */
function onAccent(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '#ffffff';
  const n = parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.62 ? '#111111' : '#ffffff';
}

function themeVars(accent: string, tone: 'light' | 'dark'): CSSProperties {
  const dark = tone === 'dark';
  return {
    '--bk-accent': accent,
    '--bk-on-accent': onAccent(accent),
    '--bk-card': dark ? 'rgba(255,255,255,0.06)' : '#ffffff',
    '--bk-text': dark ? '#f8fafc' : '#1c1917',
    '--bk-muted': dark ? 'rgba(255,255,255,0.68)' : '#57534e',
    '--bk-line': dark ? 'rgba(255,255,255,0.16)' : 'rgba(28,25,23,0.12)',
    '--bk-field': dark ? 'rgba(255,255,255,0.07)' : '#fafaf9',
    '--bk-soft': dark ? 'rgba(255,255,255,0.08)' : `color-mix(in srgb, ${accent} 9%, #ffffff)`,
    '--bk-danger': dark ? '#fda4af' : '#be123c',
    // Lịch chọn ngày / icon ô date của trình duyệt theo nền sáng-tối
    colorScheme: dark ? 'dark' : 'light',
  } as CSSProperties;
}

const FIELD =
  'w-full rounded-xl border border-(--bk-line) bg-(--bk-field) px-3.5 py-3 text-[15px] text-(--bk-text) ' +
  'placeholder:text-(--bk-muted)/70 transition-colors focus:outline-none focus:border-(--bk-accent) ' +
  'focus:ring-2 focus:ring-(--bk-accent)/25 aria-[invalid=true]:border-(--bk-danger)';
const LABEL = 'mb-1.5 block text-[13px] font-semibold text-(--bk-text)';

type Errors = Partial<Record<'name' | 'phone' | 'checkIn' | 'checkOut', string>>;

interface Props {
  lang?: string;
  /** Tên các phòng của template (cho ô chọn phòng) */
  rooms?: readonly (string | undefined)[];
  /** Màu nhấn template, vd "#56642b" */
  accent?: string;
  /** Nền nơi đặt section: sáng / tối */
  tone?: 'light' | 'dark';
  /** SĐT chủ nhà — hiện dòng "Hoặc gọi ngay" */
  hostPhone?: string;
  /** Class bọc ngoài section (nền, padding theo template) */
  className?: string;
  /** Class khung nội dung bên trong (max-width theo template) */
  innerClassName?: string;
}

export default function BookingRequest({
  lang = 'vi', rooms = [], accent = '#1f2937', tone = 'light', hostPhone, className = '', innerClassName = 'max-w-6xl',
}: Props) {
  const l = getBookingLabels(lang);
  const { site } = useTemplateCustom();
  const uid = useId();
  const roomNames = useMemo(
    () => [...new Set(rooms.map(r => (r ?? '').trim()).filter(Boolean))],
    [rooms],
  );

  const today = toIsoDate(new Date());
  const [form, setForm] = useState({
    name: '', phone: '', facebook: '', room: '', checkIn: '', checkOut: '', note: '', website: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'preview'>('idle');
  const [submitError, setSubmitError] = useState('');

  // Nút "Đặt phòng này" trên thẻ phòng → chọn sẵn phòng
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const { room = '', checkIn, checkOut } = (e as CustomEvent<BookingPrefill>).detail ?? {};
      setStatus(s => (s === 'sent' || s === 'preview' ? 'idle' : s));
      setForm(f => {
        const next = { ...f, room: roomNames.includes(room) ? room : f.room };
        if (checkIn && ISO_DATE.test(checkIn)) next.checkIn = checkIn;
        if (checkOut && ISO_DATE.test(checkOut)) next.checkOut = checkOut;
        if (next.checkIn && (!next.checkOut || nightsBetween(next.checkIn, next.checkOut) < 1)) next.checkOut = addDays(next.checkIn, 1);
        return next;
      });
    };
    window.addEventListener(BOOKING_PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(BOOKING_PREFILL_EVENT, onPrefill);
  }, [roomNames]);

  const nights = nightsBetween(form.checkIn, form.checkOut);
  const set = (key: keyof typeof form, value: string) => {
    setForm(f => {
      const next = { ...f, [key]: value };
      // Đổi ngày nhận mà ngày trả không còn hợp lệ → tự đề xuất trả phòng hôm sau
      if (key === 'checkIn' && value && (!f.checkOut || nightsBetween(value, f.checkOut) < 1)) {
        next.checkOut = addDays(value, 1);
      }
      return next;
    });
    if (key in errors) setErrors(e => ({ ...e, [key]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = l.errName;
    const digits = form.phone.replace(/\D/g, '');
    if (!/^[+\d][\d\s.()-]{7,19}$/.test(form.phone.trim()) || digits.length < 9 || digits.length > 13) e.phone = l.errPhone;
    if (!form.checkIn) e.checkIn = l.errCheckIn;
    else if (form.checkIn < today) e.checkIn = l.errPast;
    if (!form.checkOut || nightsBetween(form.checkIn, form.checkOut) < 1) e.checkOut = l.errCheckOut;
    return e;
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (status === 'sending') return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = (['name', 'phone', 'checkIn', 'checkOut'] as const).find(k => e[k]);
      ev.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitError('');
    if (!site?.live) {
      setStatus('preview');
      return;
    }
    setStatus('sending');
    try {
      await submitBookingRequest(site.slug, {
        kind: 'room_booking',
        name: form.name.trim(),
        phone: form.phone.trim(),
        facebook: form.facebook.trim() || undefined,
        item: form.room || undefined,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        note: form.note.trim() || undefined,
        lang,
        website: form.website,
      });
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      setSubmitError(lang === 'vi' && err instanceof Error && err.message ? err.message : l.errGeneric);
    }
  };

  const reset = () => {
    setForm(f => ({ ...f, room: '', checkIn: '', checkOut: '', note: '' }));
    setStatus('idle');
  };

  const err = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`${uid}-${key}-err`} className="mt-1.5 text-[12.5px] font-medium text-(--bk-danger)">{errors[key]}</p>
    ) : null;
  const a11y = (key: keyof Errors) => ({
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${uid}-${key}-err` : undefined,
  });

  const done = status === 'sent' || status === 'preview';
  const telHref = hostPhone ? `tel:${hostPhone.replace(/[^\d+]/g, '')}` : undefined;

  return (
    <section
      id={BOOKING_SECTION_ID}
      data-section="bookingRequest"
      aria-labelledby={`${uid}-title`}
      className={`scroll-mt-24 ${className}`}
      style={themeVars(accent, tone)}
    >
      <div className={`mx-auto grid gap-8 px-5 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 ${innerClassName}`}>
        {/* Giới thiệu */}
        <header className="lg:pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-(--bk-accent)">{l.eyebrow}</p>
          <h2 id={`${uid}-title`} className="mt-3 text-3xl font-bold leading-tight text-(--bk-text) md:text-4xl">{l.title}</h2>
          <p className="mt-4 max-w-md leading-relaxed text-(--bk-muted)">{l.subtitle}</p>
          <ul className="mt-6 space-y-3">
            {l.perks.map(p => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-(--bk-text)">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-(--bk-soft) text-(--bk-accent)">
                  <CheckCircle2 aria-hidden className="h-4 w-4" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          {telHref && (
            <p className="mt-7 text-sm text-(--bk-muted)">
              {l.orCall}{' '}
              <a href={telHref} data-track="booking_call" className="inline-flex items-center gap-1.5 font-bold text-(--bk-accent) underline-offset-4 hover:underline">
                <Phone aria-hidden className="h-4 w-4" />{hostPhone}
              </a>
            </p>
          )}
        </header>

        {/* Form / trạng thái đã gửi */}
        <div className="rounded-3xl border border-(--bk-line) bg-(--bk-card) p-5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-7">
          {done ? (
            <div role="status" className="flex flex-col items-center py-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-(--bk-soft) text-(--bk-accent)">
                <CheckCircle2 aria-hidden className="h-9 w-9" />
              </span>
              <p className="mt-5 text-2xl font-bold text-(--bk-text)">{l.successTitle}</p>
              <p className="mt-2 max-w-sm leading-relaxed text-(--bk-muted)">{l.successBody(form.phone.trim())}</p>
              <dl className="mt-6 w-full max-w-sm divide-y divide-(--bk-line) rounded-2xl border border-(--bk-line) text-left text-sm">
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-(--bk-muted)">{l.room}</dt>
                  <dd className="text-right font-semibold text-(--bk-text)">{form.room || l.roomAny}</dd>
                </div>
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-(--bk-muted)">{l.checkIn} → {l.checkOut}</dt>
                  <dd className="text-right font-semibold text-(--bk-text)">
                    {formatDay(form.checkIn, l.locale)} → {formatDay(form.checkOut, l.locale)}
                    <span className="block text-xs font-medium text-(--bk-muted)">{l.nights(nights)}</span>
                  </dd>
                </div>
              </dl>
              {status === 'preview' && (
                <p className="mt-5 max-w-sm rounded-xl bg-(--bk-soft) px-4 py-3 text-[13px] leading-relaxed text-(--bk-text)">{l.previewNote}</p>
              )}
              <button
                type="button"
                onClick={reset}
                className="mt-6 rounded-full border border-(--bk-line) px-5 py-2.5 text-sm font-semibold text-(--bk-text) transition-colors hover:border-(--bk-accent) hover:text-(--bk-accent) cursor-pointer"
              >
                {l.another}
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-name`} className={LABEL}>{l.name} <span aria-hidden className="text-(--bk-danger)">*</span></label>
                <input
                  id={`${uid}-name`} name="name" autoComplete="name" required maxLength={80}
                  value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder={l.namePlaceholder} className={FIELD} {...a11y('name')}
                />
                {err('name')}
              </div>
              <div>
                <label htmlFor={`${uid}-phone`} className={LABEL}>{l.phone} <span aria-hidden className="text-(--bk-danger)">*</span></label>
                <input
                  id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={20}
                  value={form.phone} onChange={e => set('phone', e.target.value)}
                  placeholder={l.phonePlaceholder} className={FIELD} {...a11y('phone')}
                />
                {err('phone')}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-fb`} className={LABEL}>
                  {l.facebook} <span className="font-normal text-(--bk-muted)">({l.optional})</span>
                </label>
                <input
                  id={`${uid}-fb`} name="facebook" inputMode="url" maxLength={300}
                  value={form.facebook} onChange={e => set('facebook', e.target.value)}
                  placeholder={l.facebookPlaceholder} className={FIELD}
                />
              </div>
              {roomNames.length > 0 && (
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-room`} className={LABEL}>{l.room}</label>
                  <select
                    id={`${uid}-room`} name="room"
                    value={form.room} onChange={e => set('room', e.target.value)}
                    className={`${FIELD} cursor-pointer`}
                  >
                    <option value="">{l.roomAny}</option>
                    {roomNames.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label htmlFor={`${uid}-in`} className={LABEL}>{l.checkIn} <span aria-hidden className="text-(--bk-danger)">*</span></label>
                <input
                  id={`${uid}-in`} name="checkIn" type="date" required min={today}
                  value={form.checkIn} onChange={e => set('checkIn', e.target.value)}
                  className={FIELD} {...a11y('checkIn')}
                />
                {err('checkIn')}
              </div>
              <div>
                <label htmlFor={`${uid}-out`} className={LABEL}>{l.checkOut} <span aria-hidden className="text-(--bk-danger)">*</span></label>
                <input
                  id={`${uid}-out`} name="checkOut" type="date" required min={form.checkIn ? addDays(form.checkIn, 1) : addDays(today, 1)}
                  value={form.checkOut} onChange={e => set('checkOut', e.target.value)}
                  className={FIELD} {...a11y('checkOut')}
                />
                {err('checkOut')}
              </div>
              {nights > 0 && (
                <p className="sm:col-span-2 -mt-1 inline-flex items-center gap-2 text-sm font-semibold text-(--bk-accent)" aria-live="polite">
                  <CalendarDays aria-hidden className="h-4 w-4" />
                  {formatDay(form.checkIn, l.locale)} → {formatDay(form.checkOut, l.locale)} · {l.nights(nights)}
                </p>
              )}
              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-note`} className={LABEL}>
                  {l.note} <span className="font-normal text-(--bk-muted)">({l.optional})</span>
                </label>
                <textarea
                  id={`${uid}-note`} name="note" rows={3} maxLength={1000}
                  value={form.note} onChange={e => set('note', e.target.value)}
                  placeholder={l.notePlaceholder} className={`${FIELD} resize-y`}
                />
              </div>
              {/* Honeypot — ẩn với người thật, bot tự điền */}
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor={`${uid}-web`}>Website</label>
                <input id={`${uid}-web`} name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e => set('website', e.target.value)} />
              </div>

              {submitError && (
                <p role="alert" className="sm:col-span-2 rounded-xl border border-(--bk-danger)/30 px-3.5 py-2.5 text-sm text-(--bk-danger)">{submitError}</p>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  data-track="booking_request"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-(--bk-accent) px-6 py-3.5 text-[15px] font-bold text-(--bk-on-accent) shadow-lg transition-[transform,filter] hover:brightness-110 active:scale-[0.99] disabled:opacity-70 cursor-pointer"
                >
                  {status === 'sending' ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <Send aria-hidden className="h-5 w-5" />}
                  {status === 'sending' ? l.sending : l.submit}
                </button>
                <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs text-(--bk-muted)">
                  <ShieldCheck aria-hidden className="mt-px h-3.5 w-3.5 shrink-0" />{l.privacy}
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
