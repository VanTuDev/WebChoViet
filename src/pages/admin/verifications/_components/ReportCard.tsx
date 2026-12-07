/** Thẻ 1 báo cáo website (nút "!" trên site công khai): nội dung báo cáo + tình trạng website + xử lý */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCheck, Clock3, ExternalLink, Flag, Lock, LockOpen, Mail, MailCheck, MessageSquareText, Send, ShieldOff, UserRound,
} from 'lucide-react';
import {
  requestSiteVerification, resolveReport, revokeSiteVerification,
  type AdminReportItem,
} from '../../../../services/adminVerificationService';
import { toggleSitePending } from '../../../../services/adminService';
import type { SiteReportReason } from '../../../../services/verificationService';
import { getPublicSiteUrl } from '../../../../utils/tenant';
import {
  BTN_DANGER, BTN_DANGER_SOLID, BTN_NEUTRAL, BTN_PRIMARY, Chip, ConfirmButton, ReasonForm, RelativeTime,
  SiteVerificationChip, errorMessage, formatDateTime,
} from './shared';
import { REVOKE_PRESETS } from './VerificationCard';

const REASON_TONE: Record<SiteReportReason, 'rose' | 'amber' | 'violet' | 'slate'> = {
  fake_business: 'rose',
  scam: 'rose',
  wrong_info: 'amber',
  inappropriate: 'violet',
  other: 'slate',
};

type SitePatch = Partial<NonNullable<AdminReportItem['site']>>;

interface Props {
  item: AdminReportItem;
  /** Báo cáo đổi trạng thái (đã xử lý) */
  onChanged: (updated: AdminReportItem, message: string) => void;
  /** Website đổi trạng thái — cập nhật mọi báo cáo khác của cùng website */
  onSiteChanged: (siteId: string, patch: SitePatch, message: string) => void;
}

export default function ReportCard({ item, onChanged, onSiteChanged }: Props) {
  const [busy, setBusy] = useState<null | 'request' | 'lock' | 'resolve' | 'revoke'>(null);
  const [revoking, setRevoking] = useState(false);
  const [error, setError] = useState('');
  const { site, owner } = item;
  const siteName = site?.name ?? item.slug;
  const open = item.status === 'open';

  const run = async (kind: NonNullable<typeof busy>, action: () => Promise<void>) => {
    setBusy(kind);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const requestVerification = () => run('request', async () => {
    await requestSiteVerification(item.siteId);
    onSiteChanged(item.siteId, { verificationRequestedAt: new Date().toISOString() }, `Đã gửi email yêu cầu chủ "${siteName}" xác thực kinh doanh.`);
  });

  const toggleLock = () => run('lock', async () => {
    const res = await toggleSitePending(item.siteId);
    onSiteChanged(
      item.siteId,
      { isPending: res.isPending },
      res.isPending ? `Đã tạm khoá "${siteName}" — khách không truy cập được nữa.` : `Đã mở khoá "${siteName}".`,
    );
  });

  const resolve = () => run('resolve', async () => {
    await resolveReport(item.id);
    onChanged({ ...item, status: 'resolved', resolvedAt: new Date().toISOString() }, 'Đã đánh dấu báo cáo là đã xử lý.');
  });

  const revoke = (reason: string) => run('revoke', async () => {
    await revokeSiteVerification(item.siteId, reason);
    setRevoking(false);
    onSiteChanged(item.siteId, { verificationStatus: 'rejected' }, `Đã thu hồi xác thực của "${siteName}".`);
  });

  const verification = site?.verificationStatus ?? 'none';

  return (
    <article className={`rounded-2xl border bg-slate-900 p-4 sm:p-5 ${open ? 'border-slate-800' : 'border-slate-800/60 opacity-90'}`}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={REASON_TONE[item.reason] ?? 'slate'}>
            <Flag aria-hidden className="h-3 w-3" />{item.reasonLabel}
          </Chip>
          <span className="text-xs text-slate-400"><RelativeTime iso={item.createdAt} /></span>
          {!open && (
            <Chip tone="emerald"><CheckCheck aria-hidden className="h-3 w-3" />Đã xử lý {formatDateTime(item.resolvedAt)}</Chip>
          )}
        </div>
        {item.siteOpenReports > 1 && (
          <Chip tone="rose">{item.siteOpenReports} báo cáo đang mở cho website này</Chip>
        )}
      </header>

      <div className="mt-3.5 grid gap-3.5 lg:grid-cols-2">
        {/* Nội dung người báo cáo gửi */}
        <section aria-label="Nội dung báo cáo" className="min-w-0 space-y-2">
          {item.message ? (
            <blockquote className="flex gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-200">
              <MessageSquareText aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <p className="min-w-0 whitespace-pre-line break-words">{item.message}</p>
            </blockquote>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-800 px-3 py-2.5 text-sm text-slate-500">Người báo cáo không ghi thêm mô tả.</p>
          )}
          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <Mail aria-hidden className="h-3.5 w-3.5 shrink-0" />
            {item.reporterEmail
              ? <a href={`mailto:${item.reporterEmail}`} className="truncate text-sky-300 hover:underline underline-offset-2">{item.reporterEmail}</a>
              : 'Người báo cáo không để lại email'}
          </p>
        </section>

        {/* Website bị báo cáo */}
        <section aria-label="Website bị báo cáo" className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-white">{siteName}</h2>
              {site?.status === 'published' ? (
                <a
                  href={getPublicSiteUrl(site.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1 text-xs text-sky-300 hover:text-sky-200 hover:underline underline-offset-2"
                >
                  <span className="truncate">{site.slug}.vngoweb.com</span>
                  <ExternalLink aria-hidden className="h-3 w-3 shrink-0" />
                </a>
              ) : (
                <p className="text-xs text-slate-500">{site ? `${site.slug} · chưa xuất bản` : 'Website đã bị xoá'}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {site && <SiteVerificationChip status={verification} />}
              {site?.isPending && <Chip tone="rose"><Lock aria-hidden className="h-3 w-3" />Đang khoá</Chip>}
            </div>
          </div>
          {owner && (
            <p className="mt-2.5 flex min-w-0 items-center gap-1.5 text-xs text-slate-300">
              <UserRound aria-hidden className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span className="truncate">{owner.name || 'Chủ website'}{owner.email ? ` · ${owner.email}` : ''}</span>
            </p>
          )}
          {site?.verificationRequestedAt && verification !== 'verified' && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
              <MailCheck aria-hidden className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              Đã gửi mail yêu cầu xác thực <RelativeTime iso={site.verificationRequestedAt} />
            </p>
          )}
          {verification === 'pending' && (
            <Link to={{ search: '?tab=verifications' }} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:underline underline-offset-2">
              <Clock3 aria-hidden className="h-3.5 w-3.5" />Chủ site đã nộp hồ sơ — duyệt ngay
            </Link>
          )}
        </section>
      </div>

      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}

      {revoking && (
        <div className="mt-3">
          <ReasonForm
            label="Lý do thu hồi xác thực (gửi kèm email cho chủ website)"
            presets={REVOKE_PRESETS}
            submitLabel="Thu hồi xác thực"
            busy={busy === 'revoke'}
            onSubmit={revoke}
            onCancel={() => setRevoking(false)}
          />
        </div>
      )}

      {open && site && !revoking && (
        <footer className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-4 sm:flex-row sm:flex-wrap sm:justify-end">
          {(verification === 'none' || verification === 'rejected') && (
            <button type="button" onClick={requestVerification} disabled={!!busy} className={BTN_NEUTRAL}>
              <Send aria-hidden className={`h-4 w-4 ${busy === 'request' ? 'animate-pulse' : ''}`} />
              {site.verificationRequestedAt ? 'Gửi lại mail yêu cầu xác thực' : 'Gửi mail yêu cầu xác thực'}
            </button>
          )}
          {verification === 'verified' && (
            <button type="button" onClick={() => setRevoking(true)} disabled={!!busy} className={BTN_DANGER}>
              <ShieldOff aria-hidden className="h-4 w-4" />Thu hồi xác thực
            </button>
          )}
          <ConfirmButton
            onConfirm={toggleLock}
            busy={busy === 'lock'}
            disabled={!!busy && busy !== 'lock'}
            className={site.isPending ? BTN_NEUTRAL : BTN_DANGER}
            confirmClassName={site.isPending ? BTN_PRIMARY : BTN_DANGER_SOLID}
            confirmLabel={site.isPending ? 'Bấm lần nữa để mở khoá' : 'Bấm lần nữa để khoá'}
          >
            {site.isPending
              ? <><LockOpen aria-hidden className="h-4 w-4" />Mở khoá website</>
              : <><Lock aria-hidden className="h-4 w-4" />Tạm khoá website</>}
          </ConfirmButton>
          <button type="button" onClick={resolve} disabled={!!busy} className={BTN_PRIMARY}>
            <CheckCheck aria-hidden className={`h-4 w-4 ${busy === 'resolve' ? 'animate-pulse' : ''}`} />Đã xử lý xong
          </button>
        </footer>
      )}
      {open && !site && (
        <footer className="mt-4 flex justify-end border-t border-slate-800 pt-4">
          <button type="button" onClick={resolve} disabled={!!busy} className={BTN_PRIMARY}>
            <CheckCheck aria-hidden className="h-4 w-4" />Đóng báo cáo
          </button>
        </footer>
      )}
    </article>
  );
}
