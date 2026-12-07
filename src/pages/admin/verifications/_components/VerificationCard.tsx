/** Thẻ 1 hồ sơ xác thực kinh doanh: ảnh giấy phép + thông tin đối chiếu + Duyệt / Từ chối / Thu hồi */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck, Building2, Clock3, ExternalLink, FileText, FileWarning, Flag, Hash, Mail, MessageSquareText,
  ShieldOff, ThumbsDown, UserRound, ZoomIn,
} from 'lucide-react';
import {
  approveVerification, rejectVerification, revokeSiteVerification,
  type AdminVerificationDoc, type AdminVerificationItem,
} from '../../../../services/adminVerificationService';
import { getPublicSiteUrl } from '../../../../utils/tenant';
import {
  BTN_APPROVE, BTN_DANGER, Chip, ReasonForm, RelativeTime, SiteVerificationChip, errorMessage, formatDateTime,
} from './shared';

export const REJECT_PRESETS = [
  'Ảnh mờ, không đọc được thông tin',
  'Tên trên giấy phép không khớp website',
  'Giấy phép đã hết hiệu lực',
  'Không phải giấy phép kinh doanh',
  'Thiếu trang có mã số đăng ký',
];

export const REVOKE_PRESETS = [
  'Phát hiện giấy phép giả mạo',
  'Giấy phép đã hết hiệu lực',
  'Website không còn đúng doanh nghiệp đã xác thực',
  'Nhiều báo cáo lừa đảo đã được xác minh',
];

function DocThumb({ doc, index, big, onOpen }: { doc: AdminVerificationDoc; index: number; big?: boolean; onOpen: () => void }) {
  const [failed, setFailed] = useState(false);
  const isPdf = doc.format === 'pdf';
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group relative block w-full overflow-hidden rounded-xl bg-slate-800 ring-1 ring-slate-700/60 cursor-zoom-in ${big ? 'aspect-[4/3]' : 'aspect-square'}`}
      aria-label={`Phóng to giấy tờ ${index + 1}${doc.originalName ? ` (${doc.originalName})` : ''}`}
    >
      {failed ? (
        <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] text-slate-400">
          <FileWarning aria-hidden className="h-6 w-6 text-amber-400" />
          {big && 'Không tải được xem trước'}
        </span>
      ) : (
        <img
          src={doc.previewUrl}
          alt={`Giấy tờ xác thực ${index + 1}`}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${big ? 'object-contain' : 'object-cover'}`}
        />
      )}
      {isPdf && (
        <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
          <FileText aria-hidden className="h-3 w-3" />PDF
        </span>
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100 group-focus-visible:bg-black/40 group-focus-visible:opacity-100">
        <ZoomIn aria-hidden className="h-6 w-6 text-white" />
      </span>
    </button>
  );
}

interface Props {
  item: AdminVerificationItem;
  onOpenDoc: (index: number) => void;
  /** Hồ sơ đã đổi trạng thái — `message` hiện thành thông báo nổi */
  onChanged: (updated: AdminVerificationItem, message: string) => void;
}

export default function VerificationCard({ item, onOpenDoc, onChanged }: Props) {
  const [mode, setMode] = useState<'idle' | 'reject' | 'revoke'>('idle');
  const [busy, setBusy] = useState<null | 'approve' | 'reject' | 'revoke'>(null);
  const [error, setError] = useState('');
  const { site, owner } = item;
  const siteName = site?.name ?? 'Website đã bị xoá';
  const [first, ...rest] = item.documents;

  const run = async (kind: 'approve' | 'reject' | 'revoke', action: () => Promise<unknown>, done: () => void) => {
    setBusy(kind);
    setError('');
    try {
      await action();
      setMode('idle');
      done();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const now = () => new Date().toISOString();

  const approve = () => run('approve', () => approveVerification(item.id), () => onChanged(
    { ...item, status: 'approved', reviewedAt: now(), reviewNote: '', site: site && { ...site, verificationStatus: 'verified' } },
    `Đã duyệt "${siteName}" — website hiện huy hiệu "Đã xác thực kinh doanh", email đã gửi cho chủ site.`,
  ));

  const reject = (reason: string) => run('reject', () => rejectVerification(item.id, reason), () => onChanged(
    { ...item, status: 'rejected', reviewedAt: now(), reviewNote: reason, site: site && { ...site, verificationStatus: 'rejected' } },
    `Đã từ chối hồ sơ "${siteName}" — chủ site nhận email kèm lý do để gửi lại.`,
  ));

  const revoke = (reason: string) => run('revoke', () => revokeSiteVerification(item.siteId, reason), () => onChanged(
    { ...item, status: 'rejected', reviewedAt: now(), reviewNote: reason, site: site && { ...site, verificationStatus: 'rejected' } },
    `Đã thu hồi xác thực của "${siteName}".`,
  ));

  const canRevoke = item.status === 'approved' && site?.verificationStatus === 'verified';

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="grid md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Giấy tờ */}
        <figure className="border-b border-slate-800 bg-slate-950/50 p-3 md:border-b-0 md:border-r">
          {first ? (
            <div className="space-y-2">
              <DocThumb doc={first} index={0} big onOpen={() => onOpenDoc(0)} />
              {rest.length > 0 && (
                <ul className="grid grid-cols-3 gap-2">
                  {rest.map((d, i) => (
                    <li key={d.previewUrl}>
                      <DocThumb doc={d} index={i + 1} onOpen={() => onOpenDoc(i + 1)} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <p className="flex aspect-[4/3] items-center justify-center rounded-xl bg-slate-800 text-xs text-slate-400">Không có giấy tờ</p>
          )}
          <figcaption className="mt-2 text-center text-[11px] text-slate-500">
            {item.documents.length} giấy tờ · bấm ảnh để phóng to
          </figcaption>
        </figure>

        {/* Thông tin đối chiếu + thao tác */}
        <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
          <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-white">{siteName}</h2>
              {site && (site.status === 'published' ? (
                <a
                  href={getPublicSiteUrl(site.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-sky-300 hover:text-sky-200 hover:underline underline-offset-2"
                >
                  <span className="truncate">{site.slug}.vngoweb.com</span>
                  <ExternalLink aria-hidden className="h-3 w-3 shrink-0" />
                </a>
              ) : (
                <p className="mt-0.5 text-xs text-slate-400">{site.slug} · bản nháp, chưa xuất bản</p>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {site && <SiteVerificationChip status={site.verificationStatus} />}
              {site?.isPending && <Chip tone="rose">Đang bị khoá</Chip>}
              {item.openReports > 0 && (
                <Link to={{ search: '?tab=reports' }} className="rounded-full focus-visible:outline-2 focus-visible:outline-rose-400">
                  <Chip tone="rose" className="hover:bg-rose-500/20">
                    <Flag aria-hidden className="h-3 w-3" />{item.openReports} báo cáo chưa xử lý
                  </Chip>
                </Link>
              )}
            </div>
          </header>

          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Building2 aria-hidden className="h-3.5 w-3.5" />Tên doanh nghiệp / hộ KD
              </dt>
              <dd className="mt-0.5 break-words font-semibold text-white">{item.businessName}</dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Hash aria-hidden className="h-3.5 w-3.5" />Mã số ĐKKD / MST
              </dt>
              <dd className="mt-0.5 break-all font-mono text-slate-200">{item.registrationNumber || <span className="font-sans text-slate-500">Không khai</span>}</dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <UserRound aria-hidden className="h-3.5 w-3.5" />Chủ website
              </dt>
              <dd className="mt-0.5 min-w-0 text-slate-200">
                {owner ? (
                  <>
                    <span className="block truncate">{owner.name || 'Chưa đặt tên'}</span>
                    {owner.email && (
                      <a href={`mailto:${owner.email}`} className="inline-flex max-w-full items-center gap-1 text-xs text-slate-400 hover:text-sky-300">
                        <Mail aria-hidden className="h-3 w-3 shrink-0" /><span className="truncate">{owner.email}</span>
                      </a>
                    )}
                  </>
                ) : <span className="text-slate-500">Không rõ</span>}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Clock3 aria-hidden className="h-3.5 w-3.5" />{item.status === 'pending' ? 'Gửi lúc' : 'Xử lý lúc'}
              </dt>
              <dd className="mt-0.5 text-slate-200">
                {item.status === 'pending'
                  ? <RelativeTime iso={item.createdAt} />
                  : <time dateTime={item.reviewedAt ?? undefined}>{formatDateTime(item.reviewedAt)}</time>}
                {item.status !== 'pending' && (
                  <span className="block text-xs text-slate-500">Gửi <time dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time></span>
                )}
              </dd>
            </div>
          </dl>

          {item.note && (
            <blockquote className="flex gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-300">
              <MessageSquareText aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <p className="min-w-0 whitespace-pre-line break-words">{item.note}</p>
            </blockquote>
          )}

          {item.status === 'rejected' && item.reviewNote && (
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-3 py-2.5 text-sm text-rose-200">
              <span className="font-semibold">Lý do: </span>{item.reviewNote}
            </p>
          )}

          {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}

          {mode === 'reject' && (
            <ReasonForm
              label="Lý do từ chối (chủ website sẽ thấy để chụp lại cho đúng)"
              presets={REJECT_PRESETS}
              submitLabel="Gửi từ chối"
              busy={busy === 'reject'}
              onSubmit={reject}
              onCancel={() => setMode('idle')}
            />
          )}
          {mode === 'revoke' && (
            <ReasonForm
              label="Lý do thu hồi xác thực (gửi kèm email cho chủ website)"
              presets={REVOKE_PRESETS}
              submitLabel="Thu hồi xác thực"
              busy={busy === 'revoke'}
              onSubmit={revoke}
              onCancel={() => setMode('idle')}
            />
          )}

          {mode === 'idle' && (item.status === 'pending' || canRevoke) && (
            <footer className="mt-auto flex flex-col gap-2 border-t border-slate-800 pt-4 sm:flex-row sm:justify-end">
              {item.status === 'pending' && (
                <>
                  <button type="button" onClick={() => setMode('reject')} disabled={!!busy} className={BTN_DANGER}>
                    <ThumbsDown aria-hidden className="h-4 w-4" />Từ chối
                  </button>
                  <button type="button" onClick={approve} disabled={!!busy || !site} className={BTN_APPROVE}>
                    <BadgeCheck aria-hidden className={`h-4 w-4 ${busy === 'approve' ? 'animate-pulse' : ''}`} />
                    {busy === 'approve' ? 'Đang duyệt...' : 'Duyệt — Đã xác thực'}
                  </button>
                </>
              )}
              {canRevoke && (
                <button type="button" onClick={() => setMode('revoke')} disabled={!!busy} className={BTN_DANGER}>
                  <ShieldOff aria-hidden className="h-4 w-4" />Thu hồi xác thực
                </button>
              )}
            </footer>
          )}
        </div>
      </div>
    </article>
  );
}
