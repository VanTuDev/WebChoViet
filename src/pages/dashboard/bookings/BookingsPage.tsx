/**
 * Mini ERP — Yêu cầu đặt phòng.
 * Khách điền form "Gửi yêu cầu đặt phòng" trên website (template villa/homestay) → yêu cầu về đây +
 * email báo chủ site (link email: /dashboard/bookings?id=<inquiryId>). Chủ site tự gọi/Zalo cho khách
 * rồi đánh dấu trạng thái: Mới → Đã liên hệ → Đã chốt / Đã huỷ. Xoá website thì yêu cầu bị xoá theo.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  AlertCircle, CalendarCheck, ChevronLeft, ChevronRight, Inbox, Loader2, Mail, MousePointerClick, PhoneCall, RefreshCw, Search, X,
} from 'lucide-react';
import { useAppContext } from '../../../store/AppContext';
import { useFetchState } from '../../../hooks/useFetchState';
import { ROUTES } from '../../../config/routes';
import {
  INQUIRY_STATUSES, deleteInquiry, fetchInquiries, fetchInquirySummary, notifyInquirySummaryChanged, updateInquiry,
  type Inquiry, type InquiryStatus, type InquirySummary,
} from '../../../services/inquiryService';
import InquiryCard from './_components/InquiryCard';
import { STATUS_META } from './_components/inquiryMeta';

const PAGE_SIZE = 20;

export default function BookingsPage() {
  const { siteConfigs, showSnackbar, showConfirm } = useAppContext();
  const [params, setParams] = useSearchParams();

  const status = (INQUIRY_STATUSES as string[]).includes(params.get('status') ?? '') ? (params.get('status') as InquiryStatus) : '';
  const siteId = params.get('site') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const focusId = params.get('id');

  // Ô tìm kiếm: gõ mượt, chỉ gọi API sau 350ms ngừng gõ
  const [qInput, setQInput] = useState(params.get('q') ?? '');
  const q = params.get('q') ?? '';
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (qInput.trim() === q) return;
      setParams(prev => {
        const next = new URLSearchParams(prev);
        if (qInput.trim()) next.set('q', qInput.trim()); else next.delete('q');
        next.delete('page');
        return next;
      }, { replace: true });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [qInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const setFilter = (key: 'status' | 'site', value: string) =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      next.delete('page');
      next.delete('id');
      return next;
    }, { replace: true });

  const goPage = (p: number) =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (p > 1) next.set('page', String(p)); else next.delete('page');
      return next;
    });

  const [reloadKey, setReloadKey] = useState(0);
  // Gắn bộ lọc vào kết quả: useFetchState giữ data cũ khi đổi bộ lọc → phải biết data đang thuộc bộ lọc nào
  const filterKey = `${siteId}|${status}|${q}`;
  const { data, loading, error, setData } = useFetchState(
    () => fetchInquiries({ siteId, status, q, page, limit: PAGE_SIZE }).then(res => ({ ...res, filterKey })),
    [siteId, status, q, page, reloadKey],
  );
  const dataFresh = !!data && data.filterKey === filterKey;
  const [summary, setSummary] = useState<InquirySummary | null>(null);
  const refreshSummary = () => {
    fetchInquirySummary().then(setSummary).catch(() => {});
    notifyInquirySummaryChanged();
  };
  useEffect(() => { fetchInquirySummary().then(setSummary).catch(() => {}); }, [reloadKey]);

  // ── Link từ email (?id=) → cuộn tới đúng yêu cầu và làm nổi bật vài giây ──
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const handledFocus = useRef<string | null>(null);
  useEffect(() => {
    if (!focusId || !data || handledFocus.current === focusId) return;
    handledFocus.current = focusId;
    if (data.items.some(i => i.id === focusId)) {
      setHighlightId(focusId);
      requestAnimationFrame(() => document.getElementById(`inquiry-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      window.setTimeout(() => setHighlightId(null), 4000);
    } else if (status || siteId || q || page > 1) {
      // Đang lọc → bỏ lọc để tìm trong danh sách mới nhất
      handledFocus.current = null;
      setParams({ id: focusId }, { replace: true });
      setQInput('');
    } else {
      showSnackbar('Không tìm thấy yêu cầu này — có thể đã bị xoá.', 'error');
    }
  }, [focusId, data]); // eslint-disable-line react-hooks/exhaustive-deps

  const patchLocal = (updated: Inquiry) =>
    setData(prev => (prev ? { ...prev, items: prev.items.map(i => (i.id === updated.id ? updated : i)) } : prev));

  const onStatus = async (inquiry: Inquiry, next: InquiryStatus) => {
    const before = inquiry;
    patchLocal({ ...inquiry, status: next }); // cập nhật ngay cho mượt, lỗi thì trả lại
    try {
      patchLocal(await updateInquiry(inquiry.id, { status: next }));
      refreshSummary();
    } catch (e) {
      patchLocal(before);
      showSnackbar(e instanceof Error ? e.message : 'Không cập nhật được trạng thái.', 'error');
    }
  };

  const onContacted = (inquiry: Inquiry) => {
    void onStatus(inquiry, 'contacted');
    showSnackbar(`Đã chuyển "${inquiry.name}" sang Đã liên hệ.`, 'success');
  };

  const onSaveNote = async (inquiry: Inquiry, note: string) => {
    try {
      patchLocal(await updateInquiry(inquiry.id, { ownerNote: note }));
    } catch (e) {
      showSnackbar(e instanceof Error ? e.message : 'Không lưu được ghi chú.', 'error');
      throw e;
    }
  };

  const onDelete = (inquiry: Inquiry) =>
    showConfirm({
      title: 'Xoá yêu cầu đặt phòng?',
      message: `Yêu cầu của "${inquiry.name}" (${inquiry.phone}) sẽ bị xoá vĩnh viễn khỏi Mini ERP.`,
      confirmLabel: 'Xoá yêu cầu',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteInquiry(inquiry.id);
          setData(prev => (prev ? { ...prev, items: prev.items.filter(i => i.id !== inquiry.id), total: prev.total - 1 } : prev));
          refreshSummary();
          showSnackbar('Đã xoá yêu cầu.', 'success');
        } catch (e) {
          showSnackbar(e instanceof Error ? e.message : 'Không xoá được yêu cầu.', 'error');
        }
      },
    });

  // Trang cuối bị xoá hết → lùi 1 trang
  useEffect(() => {
    if (data && data.items.length === 0 && data.total > 0 && page > 1) goPage(page - 1);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const sites = useMemo(() => [...siteConfigs].sort((a, b) => a.name.localeCompare(b.name, 'vi')), [siteConfigs]);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  const filtering = !!(status || siteId || q);
  // Tổng số yêu cầu của chủ: ưu tiên danh sách KHÔNG lọc (chính xác nhất), chưa có thì dùng summary.
  // Không phụ thuộc riêng summary — summary lỗi/chậm vẫn phải hiện đúng trạng thái trống.
  // Chỉ tính data đúng bộ lọc hiện tại — data của bộ lọc trước (vd tìm "abc" = 0) không được coi là "chưa có ai đặt".
  const ownerTotal = !filtering && dataFresh && data ? data.total : summary?.total;
  const neverReceived = !filtering && ownerTotal === 0;
  // Chưa biết có yêu cầu nào không → chỉ hiện khung chờ, không nháy thanh lọc rồi mới ra trang trống
  const undecided = !filtering && ownerTotal === undefined && !error;
  const newCount = summary?.newCount ?? 0;

  return (
    <div className="py-6 md:py-8 px-4 sm:px-6 xl:px-10 w-full max-w-5xl space-y-5">
      <Helmet>
        <title>Mini ERP — Yêu cầu đặt phòng | vngoweb</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Mini ERP</p>
          <h1 className="text-2xl font-bold font-display text-gray-900">Yêu cầu đặt phòng</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Khách gửi từ form trên website của bạn. Gọi hoặc nhắn Zalo cho khách, rồi cập nhật trạng thái để không bỏ sót ai.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey(k => k + 1)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw aria-hidden className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Làm mới
        </button>
      </header>

      {undecided ? (
        <ul className="space-y-3" aria-busy aria-label="Đang tải yêu cầu">
          {[0, 1, 2].map(i => <li key={i} className="h-48 animate-pulse rounded-2xl bg-gray-100" />)}
        </ul>
      ) : neverReceived ? (
        <HowItWorks />
      ) : (
        <>
          {/* ── Bộ lọc ── */}
          <section aria-label="Lọc yêu cầu" className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Lọc theo trạng thái">
              {(['', ...INQUIRY_STATUSES] as const satisfies readonly (InquiryStatus | '')[]).map((s: InquiryStatus | '') => {
                const on = status === s;
                const meta = s ? STATUS_META[s as InquiryStatus] : null;
                return (
                  <button
                    key={s || 'all'}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter('status', s)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition-colors cursor-pointer ${
                      on ? 'bg-gray-900 text-white ring-gray-900' : 'bg-white text-gray-600 ring-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {meta && <meta.Icon aria-hidden className="h-3.5 w-3.5" />}
                    {meta ? meta.short : 'Tất cả'}
                    {s === 'new' && newCount > 0 && (
                      <span className={`min-w-5 rounded-full px-1.5 text-[11px] leading-5 ${on ? 'bg-white/20' : 'bg-amber-100 text-amber-800'}`}>{newCount}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">Tìm theo tên, số điện thoại, phòng</span>
                <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="search"
                  value={qInput}
                  onChange={e => setQInput(e.target.value)}
                  placeholder="Tìm tên khách, số điện thoại, tên phòng..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none focus:border-primary"
                />
                {qInput && (
                  <button type="button" onClick={() => setQInput('')} aria-label="Xoá từ khoá" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:text-gray-700 cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
              {sites.length > 1 && (
                <label className="sm:w-64">
                  <span className="sr-only">Lọc theo website</span>
                  <select
                    value={siteId}
                    onChange={e => setFilter('site', e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary cursor-pointer"
                  >
                    <option value="">Tất cả website</option>
                    {sites.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name}{summary?.bySite[s.id] ? ` (${summary.bySite[s.id]} mới)` : ''}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </section>

          {/* ── Danh sách ── */}
          <section aria-labelledby="inquiry-list-title" aria-busy={loading}>
            <h2 id="inquiry-list-title" className="sr-only">Danh sách yêu cầu</h2>
            {error ? (
              <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-6 py-10 text-center text-sm text-rose-700">
                <AlertCircle aria-hidden className="h-6 w-6" />
                {error}
                <button type="button" onClick={() => setReloadKey(k => k + 1)} className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 cursor-pointer">
                  Thử lại
                </button>
              </div>
            ) : !data || (data.items.length === 0 && (loading || !dataFresh)) ? (
              // Chưa có gì để hiện (lần đầu, hoặc kết quả rỗng của bộ lọc cũ đang chờ tải lại) → khung chờ,
              // không hiện "Chưa có yêu cầu nào" sai
              <ul className="space-y-3" aria-hidden>
                {[0, 1, 2].map(i => <li key={i} className="h-48 animate-pulse rounded-2xl bg-gray-100" />)}
              </ul>
            ) : data && data.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center text-sm text-gray-500">
                <Inbox aria-hidden className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                {filtering ? 'Không có yêu cầu nào khớp bộ lọc.' : 'Chưa có yêu cầu nào.'}
                {filtering && (
                  <button
                    type="button"
                    onClick={() => { setQInput(''); setParams({}, { replace: true }); }}
                    className="mt-3 block mx-auto rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-gray-700 ring-1 ring-gray-200 cursor-pointer"
                  >
                    Bỏ lọc
                  </button>
                )}
              </div>
            ) : data ? (
              <>
                <p className="mb-3 flex items-center gap-2 text-xs text-gray-500">
                  {loading && <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />}
                  {data.total.toLocaleString('vi-VN')} yêu cầu{filtering ? ' khớp bộ lọc' : ''}
                </p>
                <ul className="space-y-3">
                  {data.items.map(item => (
                    <li key={item.id}>
                      <InquiryCard
                        inquiry={item}
                        showSite={sites.length > 1 && !siteId}
                        highlighted={highlightId === item.id}
                        onStatus={onStatus}
                        onSaveNote={onSaveNote}
                        onDelete={onDelete}
                        onContacted={onContacted}
                      />
                    </li>
                  ))}
                </ul>
                {totalPages > 1 && (
                  <nav aria-label="Phân trang" className="mt-5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => goPage(page - 1)}
                      disabled={page <= 1 || loading}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft aria-hidden className="h-4 w-4" /> Trang trước
                    </button>
                    <span className="text-xs text-gray-500">Trang {page}/{totalPages}</span>
                    <button
                      type="button"
                      onClick={() => goPage(page + 1)}
                      disabled={page >= totalPages || loading}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Trang sau <ChevronRight aria-hidden className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}

/** Chưa từng nhận yêu cầu nào — giải thích Mini ERP hoạt động thế nào */
function HowItWorks() {
  const steps = [
    { Icon: MousePointerClick, title: 'Khách gửi yêu cầu', text: 'Trên website villa/homestay của bạn có form "Gửi yêu cầu đặt phòng": khách điền tên, số điện thoại, phòng và ngày ở.' },
    { Icon: Mail, title: 'Bạn nhận email ngay', text: 'Mỗi yêu cầu được gửi tới email của bạn và hiện tại trang này, kèm nút gọi / nhắn Zalo cho khách.' },
    { Icon: PhoneCall, title: 'Liên hệ & cập nhật', text: 'Bạn tự trao đổi với khách, rồi đánh dấu Đã liên hệ / Đã chốt / Đã huỷ để theo dõi.' },
  ];
  return (
    <section aria-labelledby="mini-erp-how" className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CalendarCheck aria-hidden className="h-5 w-5" />
        </span>
        <h2 id="mini-erp-how" className="text-lg font-bold text-gray-900">Chưa có yêu cầu đặt phòng nào</h2>
      </div>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map(({ Icon, title, text }, i) => (
          <li key={title} className="rounded-xl bg-gray-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-primary ring-1 ring-gray-200">{i + 1}</span>
              <Icon aria-hidden className="h-4 w-4 text-gray-500" />
              {title}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-gray-600">
        Form đặt phòng có sẵn trên mọi mẫu Villa &amp; Homestay.{' '}
        <Link to={ROUTES.DASHBOARD_PROJECTS} className="font-semibold text-primary hover:underline">Xem website của bạn</Link>
        {' · '}
        <Link to={`${ROUTES.MARKETPLACE}?category=villa`} className="font-semibold text-primary hover:underline">Mẫu Villa &amp; Homestay</Link>
      </p>
    </section>
  );
}
