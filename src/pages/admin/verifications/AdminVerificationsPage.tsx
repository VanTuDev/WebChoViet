/**
 * Admin — "Xác thực & Báo cáo".
 *  - Tab Hồ sơ: duyệt ảnh giấy phép kinh doanh chủ website gửi lên → Duyệt (site hiện huy hiệu "Đã xác thực
 *    kinh doanh") / Từ chối kèm lý do / Thu hồi xác thực đã cấp. Hồ sơ chờ duyệt xếp cũ nhất trước.
 *  - Tab Báo cáo: báo cáo khách gửi qua nút "!" trên website công khai → gửi mail yêu cầu chủ site xác thực,
 *    tạm khoá website, đánh dấu đã xử lý.
 * Tab nằm trên URL (?tab=reports) để link thẳng từ badge sidebar / thẻ hồ sơ.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BadgeCheck, CheckCircle2, CircleCheck, CircleX, Flag, Inbox, RefreshCw } from 'lucide-react';
import {
  VERIFICATION_SUMMARY_EVENT, fetchAdminReports, fetchAdminVerifications, fetchVerificationSummary,
  notifyVerificationSummaryChanged,
  type AdminReportItem, type AdminVerificationItem, type AdminVerificationSummary,
} from '../../../services/adminVerificationService';
import { useFetchState } from '../../../hooks/useFetchState';
import LoadingState from '../../../components/common/LoadingState';
import ErrorBanner from '../../../components/common/ErrorBanner';
import EmptyState from '../../../components/common/EmptyState';
import Pagination from '../../../components/common/Pagination';
import VerificationCard from './_components/VerificationCard';
import ReportCard from './_components/ReportCard';
import DocLightbox from './_components/DocLightbox';

const VERIFICATION_PAGE_SIZE = 10;
const REPORT_PAGE_SIZE = 15;

type Notify = (text: string) => void;

// ── Bộ lọc dạng segmented ──────────────────────────────────────────────────────
function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex w-full gap-1 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-1 sm:w-fit">
      {options.map(o => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={active}
            className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:flex-none ${
              active ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {o.label}
            {!!o.count && (
              <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-white/15' : 'bg-slate-800 text-slate-300'}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Sau khi 1 mục bị gỡ khỏi trang hiện tại (đã duyệt/đã xử lý) mà trang trống nhưng vẫn còn mục ở trang khác
 * → tự lùi trang hoặc tải lại, để admin duyệt liên tục không phải bấm phân trang.
 */
function useRefillWhenEmpty(
  data: { items: unknown[]; total: number } | null,
  loading: boolean,
  page: number,
  pageSize: number,
  setPage: (fn: (p: number) => number) => void,
  reload: () => void,
) {
  const removedRef = useRef(false);
  useEffect(() => {
    if (!removedRef.current || loading || !data) return;
    if (data.items.length > 0) return;
    removedRef.current = false;
    if (data.total <= 0) return;
    if (page > 1 && (page - 1) * pageSize >= data.total) setPage(p => p - 1);
    else reload();
  }, [data, loading, page, pageSize, setPage, reload]);
  return removedRef;
}

// ── Tab Hồ sơ xác thực ─────────────────────────────────────────────────────────
function VerificationsPanel({ summary, notify }: { summary: AdminVerificationSummary | null; notify: Notify }) {
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [lightbox, setLightbox] = useState<{ item: AdminVerificationItem; index: number } | null>(null);

  const { data, loading, error, setData } = useFetchState(
    () => fetchAdminVerifications(status, page, VERIFICATION_PAGE_SIZE),
    [status, page, reloadKey],
    'Không tải được danh sách hồ sơ.',
  );
  const reload = useCallback(() => setReloadKey(k => k + 1), []);
  const removedRef = useRefillWhenEmpty(data, loading, page, VERIFICATION_PAGE_SIZE, setPage, reload);

  const handleChanged = (updated: AdminVerificationItem, message: string) => {
    notify(message);
    notifyVerificationSummaryChanged();
    setData(prev => {
      if (!prev) return prev;
      if (updated.status !== status) {
        removedRef.current = true;
        return { ...prev, items: prev.items.filter(i => i.id !== updated.id), total: Math.max(0, prev.total - 1) };
      }
      return { ...prev, items: prev.items.map(i => (i.id === updated.id ? updated : i)) };
    });
  };

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / VERIFICATION_PAGE_SIZE));
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const setLightboxIndex = useCallback((index: number) => setLightbox(lb => (lb ? { ...lb, index } : lb)), []);

  return (
    <section aria-labelledby="verifications-heading" className="space-y-4">
      <h2 id="verifications-heading" className="sr-only">Hồ sơ xác thực kinh doanh</h2>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          label="Lọc hồ sơ theo trạng thái"
          value={status}
          onChange={v => { setStatus(v); setPage(1); }}
          options={[
            { value: 'pending', label: 'Chờ duyệt', count: summary?.pendingVerifications },
            { value: 'approved', label: 'Đã duyệt' },
            { value: 'rejected', label: 'Từ chối / thu hồi' },
          ]}
        />
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-1.5 self-end rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50 cursor-pointer sm:self-auto"
        >
          <RefreshCw aria-hidden className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />Tải lại
        </button>
      </div>

      {status === 'pending' && (
        <aside aria-label="Tiêu chí duyệt" className="rounded-2xl border border-sky-500/20 bg-sky-500/5 px-4 py-3">
          <p className="text-xs font-semibold text-sky-200">Duyệt khi đủ 3 điều kiện:</p>
          <ul className="mt-1.5 grid gap-1.5 text-xs text-slate-300 sm:grid-cols-3">
            {[
              'Đúng là giấy chứng nhận ĐKKD / hộ kinh doanh',
              'Tên, địa chỉ trên giấy khớp với website',
              'Ảnh rõ, đọc được mã số đăng ký',
            ].map(t => (
              <li key={t} className="flex items-start gap-1.5">
                <CheckCircle2 aria-hidden className="mt-px h-3.5 w-3.5 shrink-0 text-sky-300" />{t}
              </li>
            ))}
          </ul>
        </aside>
      )}

      {error && <ErrorBanner message={error} />}

      {loading && !data ? (
        <LoadingState message="Đang tải hồ sơ..." />
      ) : data && data.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900">
          <EmptyState
            icon={status === 'pending' ? BadgeCheck : Inbox}
            message={status === 'pending' ? 'Không còn hồ sơ nào chờ duyệt.' : 'Chưa có hồ sơ nào.'}
          />
        </div>
      ) : data ? (
        <>
          <ul className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
            {data.items.map(item => (
              <li key={item.id}>
                <VerificationCard item={item} onChanged={handleChanged} onOpenDoc={index => setLightbox({ item, index })} />
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 empty:hidden">
            <Pagination page={page} totalPages={totalPages} total={total} itemLabel="hồ sơ" onChange={setPage} disabled={loading} />
          </div>
        </>
      ) : null}

      {lightbox && (
        <DocLightbox
          title={lightbox.item.site?.name ?? lightbox.item.businessName}
          docs={lightbox.item.documents}
          index={lightbox.index}
          onIndex={setLightboxIndex}
          onClose={closeLightbox}
        />
      )}
    </section>
  );
}

// ── Tab Báo cáo website ────────────────────────────────────────────────────────
function ReportsPanel({ summary, notify }: { summary: AdminVerificationSummary | null; notify: Notify }) {
  const [status, setStatus] = useState<'open' | 'resolved'>('open');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const { data, loading, error, setData } = useFetchState(
    () => fetchAdminReports(status, page, REPORT_PAGE_SIZE),
    [status, page, reloadKey],
    'Không tải được danh sách báo cáo.',
  );
  const reload = useCallback(() => setReloadKey(k => k + 1), []);
  const removedRef = useRefillWhenEmpty(data, loading, page, REPORT_PAGE_SIZE, setPage, reload);

  const handleChanged = (updated: AdminReportItem, message: string) => {
    notify(message);
    notifyVerificationSummaryChanged();
    setData(prev => {
      if (!prev) return prev;
      // Báo cáo vừa đóng → website đó bớt 1 báo cáo đang mở
      const items = prev.items.map(i => (i.siteId === updated.siteId ? { ...i, siteOpenReports: Math.max(0, i.siteOpenReports - 1) } : i));
      if (updated.status !== status) {
        removedRef.current = true;
        return { ...prev, items: items.filter(i => i.id !== updated.id), total: Math.max(0, prev.total - 1) };
      }
      return { ...prev, items: items.map(i => (i.id === updated.id ? updated : i)) };
    });
  };

  const handleSiteChanged = (siteId: string, patch: Partial<NonNullable<AdminReportItem['site']>>, message: string) => {
    notify(message);
    notifyVerificationSummaryChanged();
    setData(prev => prev && {
      ...prev,
      items: prev.items.map(i => (i.siteId === siteId && i.site ? { ...i, site: { ...i.site, ...patch } } : i)),
    });
  };

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / REPORT_PAGE_SIZE));

  return (
    <section aria-labelledby="reports-heading" className="space-y-4">
      <h2 id="reports-heading" className="sr-only">Báo cáo website</h2>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          label="Lọc báo cáo theo trạng thái"
          value={status}
          onChange={v => { setStatus(v); setPage(1); }}
          options={[
            { value: 'open', label: 'Chưa xử lý', count: summary?.openReports },
            { value: 'resolved', label: 'Đã xử lý' },
          ]}
        />
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-1.5 self-end rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50 cursor-pointer sm:self-auto"
        >
          <RefreshCw aria-hidden className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />Tải lại
        </button>
      </div>

      {status === 'open' && (
        <p className="rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-xs leading-relaxed text-slate-400">
          Website chưa xác thực bị báo cáo sẽ tự nhận email yêu cầu xác thực (tối đa 1 lần/24 giờ). Website chỉ bị khoá
          khi admin bấm <span className="font-semibold text-slate-200">Tạm khoá</span> — báo cáo không tự khoá website.
        </p>
      )}

      {error && <ErrorBanner message={error} />}

      {loading && !data ? (
        <LoadingState message="Đang tải báo cáo..." />
      ) : data && data.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900">
          <EmptyState icon={status === 'open' ? CircleCheck : Inbox} message={status === 'open' ? 'Không có báo cáo nào cần xử lý.' : 'Chưa có báo cáo nào.'} />
        </div>
      ) : data ? (
        <>
          <ul className={`space-y-3 transition-opacity ${loading ? 'opacity-60' : ''}`}>
            {data.items.map(item => (
              <li key={item.id}>
                <ReportCard item={item} onChanged={handleChanged} onSiteChanged={handleSiteChanged} />
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 empty:hidden">
            <Pagination page={page} totalPages={totalPages} total={total} itemLabel="báo cáo" onChange={setPage} disabled={loading} />
          </div>
        </>
      ) : null}
    </section>
  );
}

// ── Trang ──────────────────────────────────────────────────────────────────────
export default function AdminVerificationsPage() {
  const [params] = useSearchParams();
  const tab: 'verifications' | 'reports' = params.get('tab') === 'reports' ? 'reports' : 'verifications';
  const [summary, setSummary] = useState<AdminVerificationSummary | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () => { fetchVerificationSummary().then(s => { if (alive) setSummary(s); }).catch(() => undefined); };
    load();
    window.addEventListener(VERIFICATION_SUMMARY_EVENT, load);
    return () => { alive = false; window.removeEventListener(VERIFICATION_SUMMARY_EVENT, load); };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = useCallback<Notify>(text => setToast({ id: Date.now(), text }), []);

  const tabs = [
    { key: 'verifications' as const, label: 'Hồ sơ xác thực', Icon: BadgeCheck, count: summary?.pendingVerifications ?? 0, tone: 'bg-amber-400 text-slate-950' },
    { key: 'reports' as const, label: 'Báo cáo website', Icon: Flag, count: summary?.openReports ?? 0, tone: 'bg-rose-500 text-white' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      <header>
        <h1 className="text-xl font-bold text-white">Xác thực & Báo cáo</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          Duyệt giấy phép kinh doanh để website hiện huy hiệu "Đã xác thực kinh doanh", xử lý báo cáo từ khách truy cập.
        </p>
      </header>

      <nav aria-label="Phân mục xác thực & báo cáo" className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1 sm:inline-grid sm:w-auto">
        {tabs.map(({ key, label, Icon, count, tone }) => {
          const active = tab === key;
          return (
            <Link
              key={key}
              to={{ search: key === 'reports' ? '?tab=reports' : '' }}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors sm:px-5 ${
                active ? 'bg-primary-container text-white shadow-md shadow-primary-container/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon aria-hidden className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
              {count > 0 && <span className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold ${tone}`}>{count}</span>}
            </Link>
          );
        })}
      </nav>

      {tab === 'verifications'
        ? <VerificationsPanel summary={summary} notify={notify} />
        : <ReportsPanel summary={summary} notify={notify} />}

      {/* Thông báo nổi sau mỗi thao tác */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4">
        {toast && (
          <p
            key={toast.id}
            role="status"
            className="pointer-events-auto flex max-w-lg items-start gap-2 rounded-2xl border border-emerald-500/30 bg-slate-900/95 px-4 py-3 text-sm text-emerald-100 shadow-2xl backdrop-blur animate-[fadeInUp_0.25s_ease-out]"
          >
            <CircleCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} aria-label="Đóng thông báo" className="ml-1 text-slate-400 hover:text-white cursor-pointer">
              <CircleX aria-hidden className="h-4 w-4" />
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
