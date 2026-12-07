/**
 * ─── Huy hiệu xác thực kinh doanh + nút báo cáo "!" trên MỌI website khách (PublicSitePage) ───
 *
 * - Viên "Đã xác thực kinh doanh" (xanh) khi admin đã duyệt giấy phép kinh doanh của chủ quán,
 *   ngược lại "Chưa xác thực kinh doanh" (xám). Bấm vào → bảng giải thích ngắn cho khách.
 * - Nút "!" → hộp thoại báo cáo website (giả mạo, lừa đảo, sai thông tin...) — không cần đăng nhập.
 *   Báo cáo về site chưa xác thực sẽ kích hoạt mail mời chủ site xác minh quyền sở hữu (backend).
 *
 * Chữ theo NGÔN NGỮ NỘI DUNG của site (vi/en/zh/ko) — khách nước ngoài cũng đọc được.
 * Vị trí né thanh nav dưới của một số template trên mobile giống FloatingContactBar.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { BadgeCheck, ShieldAlert, CircleAlert, X, CheckCircle2, Loader2, ArrowUpRight } from 'lucide-react';
import type { SiteLang } from '../../types';
import { DOMAIN } from '../../config/contact';
import { reportSite, SITE_REPORT_REASONS, type SiteReportReason } from '../../services/verificationService';

interface TrustLabels {
  verified: string;
  unverified: string;
  byVngoweb: string;
  madeWithVngoweb: string;
  details: string;
  report: string;
  verifiedBody: (name: string, date: string | null) => string;
  verifiedNote: string;
  unverifiedBody: string;
  unverifiedNote: string;
  makeYourOwn: string;
  close: string;
  reportTitle: string;
  reportIntro: string;
  reasons: Record<SiteReportReason, string>;
  detailsLabel: string;
  detailsPlaceholder: string;
  emailLabel: string;
  emailHint: string;
  submit: string;
  sending: string;
  chooseReason: string;
  thanksTitle: string;
  thanksBody: string;
  error: string;
  locale: string;
}

const LABELS: Record<SiteLang, TrustLabels> = {
  vi: {
    verified: 'Đã xác thực kinh doanh',
    unverified: 'Chưa xác thực kinh doanh',
    byVngoweb: 'bởi VNGOWEB',
    madeWithVngoweb: 'Website tạo bởi VNGOWEB',
    details: 'Xem chi tiết xác thực',
    report: 'Báo cáo website',
    verifiedBody: (name, date) => `VNGOWEB đã kiểm tra giấy phép kinh doanh của ${name}${date ? ` (ngày ${date})` : ''}.`,
    verifiedNote: 'Nội dung, giá và khuyến mãi trên website do chủ quán tự cập nhật.',
    unverifiedBody: 'Chủ website chưa gửi giấy phép kinh doanh để VNGOWEB xác minh.',
    unverifiedNote: 'Hãy cẩn trọng khi chuyển khoản đặt cọc hoặc cung cấp thông tin cá nhân.',
    makeYourOwn: 'Tạo website cho quán của bạn với VNGOWEB',
    close: 'Đóng',
    reportTitle: 'Báo cáo website',
    reportIntro: 'Cho VNGOWEB biết vấn đề bạn gặp. Báo cáo được gửi ẩn danh tới đội ngũ kiểm duyệt.',
    reasons: {
      fake_business: 'Giả mạo quán / doanh nghiệp',
      scam: 'Có dấu hiệu lừa đảo',
      wrong_info: 'Thông tin sai (giá, địa chỉ, giờ mở cửa)',
      inappropriate: 'Nội dung không phù hợp',
      other: 'Lý do khác',
    },
    detailsLabel: 'Mô tả thêm (không bắt buộc)',
    detailsPlaceholder: 'Ví dụ: quán thật ở địa chỉ khác, số tài khoản không phải của quán...',
    emailLabel: 'Email của bạn (không bắt buộc)',
    emailHint: 'Để VNGOWEB liên hệ lại khi cần thêm thông tin.',
    submit: 'Gửi báo cáo',
    sending: 'Đang gửi...',
    chooseReason: 'Vui lòng chọn lý do báo cáo.',
    thanksTitle: 'Đã nhận báo cáo',
    thanksBody: 'Cảm ơn bạn! VNGOWEB sẽ xem xét và yêu cầu chủ website xác minh quyền sở hữu.',
    error: 'Không gửi được báo cáo. Vui lòng thử lại sau.',
    locale: 'vi-VN',
  },
  en: {
    verified: 'Verified business',
    unverified: 'Unverified business',
    byVngoweb: 'by VNGOWEB',
    madeWithVngoweb: 'Website made with VNGOWEB',
    details: 'Verification details',
    report: 'Report this website',
    verifiedBody: (name, date) => `VNGOWEB has checked the business license of ${name}${date ? ` (on ${date})` : ''}.`,
    verifiedNote: 'Content, prices and promotions are managed by the business owner.',
    unverifiedBody: 'The owner has not submitted a business license for VNGOWEB to verify yet.',
    unverifiedNote: 'Be careful before making deposits or sharing personal information.',
    makeYourOwn: 'Create a website for your business with VNGOWEB',
    close: 'Close',
    reportTitle: 'Report this website',
    reportIntro: 'Tell VNGOWEB what is wrong. Reports are sent anonymously to our review team.',
    reasons: {
      fake_business: 'Impersonating a real business',
      scam: 'Possible scam or fraud',
      wrong_info: 'Wrong information (prices, address, hours)',
      inappropriate: 'Inappropriate content',
      other: 'Something else',
    },
    detailsLabel: 'More details (optional)',
    detailsPlaceholder: 'E.g. the real shop is at another address, the bank account is not theirs...',
    emailLabel: 'Your email (optional)',
    emailHint: 'So VNGOWEB can contact you if we need more information.',
    submit: 'Send report',
    sending: 'Sending...',
    chooseReason: 'Please choose a reason.',
    thanksTitle: 'Report received',
    thanksBody: 'Thank you! VNGOWEB will review it and ask the owner to verify their ownership.',
    error: 'Could not send the report. Please try again later.',
    locale: 'en-US',
  },
  zh: {
    verified: '已认证商家',
    unverified: '未认证商家',
    byVngoweb: '由 VNGOWEB 认证',
    madeWithVngoweb: '由 VNGOWEB 制作',
    details: '查看认证详情',
    report: '举报此网站',
    verifiedBody: (name, date) => `VNGOWEB 已核验 ${name} 的营业执照${date ? `（${date}）` : ''}。`,
    verifiedNote: '网站上的内容、价格和优惠由店主自行更新。',
    unverifiedBody: '店主尚未提交营业执照供 VNGOWEB 核验。',
    unverifiedNote: '转账付订金或提供个人信息前请谨慎。',
    makeYourOwn: '用 VNGOWEB 为您的店铺创建网站',
    close: '关闭',
    reportTitle: '举报此网站',
    reportIntro: '告诉 VNGOWEB 您遇到的问题。举报将匿名发送给审核团队。',
    reasons: {
      fake_business: '冒充店铺 / 企业',
      scam: '疑似诈骗',
      wrong_info: '信息错误（价格、地址、营业时间）',
      inappropriate: '内容不当',
      other: '其他原因',
    },
    detailsLabel: '补充说明（选填）',
    detailsPlaceholder: '例如：真正的店铺在其他地址，收款账户不是店铺的……',
    emailLabel: '您的邮箱（选填）',
    emailHint: '以便 VNGOWEB 需要更多信息时与您联系。',
    submit: '提交举报',
    sending: '正在提交……',
    chooseReason: '请选择举报原因。',
    thanksTitle: '已收到举报',
    thanksBody: '感谢您！VNGOWEB 将进行审核，并要求网站所有者验证其所有权。',
    error: '举报提交失败，请稍后再试。',
    locale: 'zh-CN',
  },
  ko: {
    verified: '사업자 인증 완료',
    unverified: '사업자 미인증',
    byVngoweb: 'VNGOWEB 인증',
    madeWithVngoweb: 'VNGOWEB로 제작',
    details: '인증 정보 보기',
    report: '웹사이트 신고',
    verifiedBody: (name, date) => `VNGOWEB가 ${name}의 사업자 등록증을 확인했습니다${date ? ` (${date})` : ''}.`,
    verifiedNote: '웹사이트의 내용, 가격, 프로모션은 업주가 직접 관리합니다.',
    unverifiedBody: '업주가 아직 VNGOWEB에 사업자 등록증을 제출하지 않았습니다.',
    unverifiedNote: '예약금 송금이나 개인정보 제공 시 주의하세요.',
    makeYourOwn: 'VNGOWEB로 가게 웹사이트 만들기',
    close: '닫기',
    reportTitle: '웹사이트 신고',
    reportIntro: '문제를 VNGOWEB에 알려 주세요. 신고는 익명으로 검토팀에 전달됩니다.',
    reasons: {
      fake_business: '가게 / 사업체 사칭',
      scam: '사기 의심',
      wrong_info: '잘못된 정보 (가격, 주소, 영업시간)',
      inappropriate: '부적절한 콘텐츠',
      other: '기타',
    },
    detailsLabel: '추가 설명 (선택)',
    detailsPlaceholder: '예: 실제 가게는 다른 주소에 있음, 계좌가 가게 명의가 아님...',
    emailLabel: '이메일 (선택)',
    emailHint: '추가 정보가 필요할 때 VNGOWEB가 연락드릴 수 있도록 해 주세요.',
    submit: '신고하기',
    sending: '보내는 중...',
    chooseReason: '신고 사유를 선택해 주세요.',
    thanksTitle: '신고가 접수되었습니다',
    thanksBody: '감사합니다! VNGOWEB가 검토 후 웹사이트 소유자에게 소유권 확인을 요청합니다.',
    error: '신고를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.',
    locale: 'ko-KR',
  },
};

export function getTrustLabels(lang: SiteLang): TrustLabels {
  return LABELS[lang] ?? LABELS.vi;
}

/**
 * Viên huy hiệu (chỉ phần hình) — dùng chung cho site public và bản xem trước trong bước xác thực
 * của editor/dashboard, để chủ quán thấy đúng thứ khách sẽ thấy.
 */
export function TrustPill({
  verified, lang = 'vi', as = 'span', compact = false, className = '', ...rest
}: {
  verified: boolean;
  lang?: SiteLang;
  as?: 'span' | 'button';
  /** Thu gọn chỉ còn icon tròn (mobile, sau vài giây) — chữ trượt ẩn mượt, không che nội dung trang */
  compact?: boolean;
  className?: string;
} & Record<string, unknown>) {
  const l = getTrustLabels(lang);
  const Tag = as;
  return (
    <Tag
      className={`inline-flex items-center rounded-full bg-white/95 backdrop-blur-sm border shadow-lg pl-1.5 py-1.5 text-left transition-[padding,gap] duration-300 ease-out motion-reduce:transition-none ${
        compact ? 'pr-1.5 gap-0' : 'pr-3.5 gap-2'
      } ${
        verified ? 'border-emerald-200 shadow-emerald-900/10' : 'border-black/5 shadow-black/10'
      } ${className}`}
      {...rest}
    >
      <span
        className={`flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${
          verified ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
        }`}
      >
        {verified ? <BadgeCheck aria-hidden className="w-4 h-4" /> : <ShieldAlert aria-hidden className="w-4 h-4" />}
      </span>
      <span
        aria-hidden={compact || undefined}
        className={`flex flex-col leading-tight min-w-0 overflow-hidden transition-[max-width,opacity] duration-300 ease-out motion-reduce:transition-none ${
          compact ? 'max-w-0 opacity-0' : 'max-w-56 opacity-100'
        }`}
      >
        <span className={`text-[11.5px] font-bold whitespace-nowrap ${verified ? 'text-emerald-700' : 'text-slate-700'}`}>
          {verified ? l.verified : l.unverified}
        </span>
        <span className="text-[10px] font-medium text-slate-500 whitespace-nowrap">
          {verified ? l.byVngoweb : l.madeWithVngoweb}
        </span>
      </span>
    </Tag>
  );
}

const REPORT_MESSAGE_MAX = 1000;

function ReportDialog({
  slug, siteName, lang, onClose,
}: {
  slug: string;
  siteName: string;
  lang: SiteLang;
  onClose: () => void;
}) {
  const l = getTrustLabels(lang);
  const titleId = useId();
  const [reason, setReason] = useState<SiteReportReason | null>(null);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [state, setState] = useState<'form' | 'sending' | 'done'>('form');
  const [error, setError] = useState('');
  const firstRadioRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstRadioRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    // Khoá cuộn trang nền khi hộp thoại mở (đặc biệt quan trọng trên mobile)
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reason) { setError(l.chooseReason); return; }
    setError('');
    setState('sending');
    try {
      await reportSite(slug, {
        reason,
        message: message.trim() || undefined,
        reporterEmail: email.trim() || undefined,
        website: honeypot || undefined,
      });
      setState('done');
    } catch (err) {
      setState('form');
      setError(err instanceof Error && err.message ? err.message : l.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] sm:p-4"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full sm:max-w-md max-h-[92dvh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl text-slate-800 font-sans"
      >
        {state === 'done' ? (
          <div className="px-6 pt-8 pb-6 text-center">
            <span className="mx-auto mb-4 flex w-14 h-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 aria-hidden className="w-8 h-8" />
            </span>
            <h2 id={titleId} className="text-lg font-bold text-slate-900">{l.thanksTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{l.thanksBody}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {l.close}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            {/* Tay nắm kéo (gợi ý bottom sheet trên mobile) */}
            <div className="sm:hidden flex justify-center pt-2.5" aria-hidden>
              <span className="h-1.5 w-10 rounded-full bg-slate-200" />
            </div>
            <header className="flex items-start gap-3 px-5 pt-4 sm:pt-5 pb-3">
              <span className="flex w-9 h-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <CircleAlert aria-hidden className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-base font-bold text-slate-900">{l.reportTitle}</h2>
                <p className="text-xs text-slate-500 truncate">{siteName} · {slug}.{DOMAIN}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={l.close}
                className="-mr-1 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X aria-hidden className="w-5 h-5" />
              </button>
            </header>

            <div className="px-5 pb-5 space-y-4">
              <p className="text-[13px] leading-relaxed text-slate-600">{l.reportIntro}</p>

              <fieldset className="space-y-2">
                <legend className="sr-only">{l.reportTitle}</legend>
                {SITE_REPORT_REASONS.map((r, i) => (
                  <label
                    key={r}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm cursor-pointer transition-colors ${
                      reason === r ? 'border-rose-400 bg-rose-50/60 text-slate-900' : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      ref={i === 0 ? firstRadioRef : undefined}
                      type="radio"
                      name="report-reason"
                      value={r}
                      checked={reason === r}
                      onChange={() => { setReason(r); setError(''); }}
                      className="w-4 h-4 accent-rose-600 shrink-0"
                    />
                    <span className="font-medium">{l.reasons[r]}</span>
                  </label>
                ))}
              </fieldset>

              <div>
                <label htmlFor={`${titleId}-msg`} className="block text-xs font-semibold text-slate-600 mb-1.5">{l.detailsLabel}</label>
                <textarea
                  id={`${titleId}-msg`}
                  value={message}
                  onChange={e => setMessage(e.target.value.slice(0, REPORT_MESSAGE_MAX))}
                  rows={3}
                  placeholder={l.detailsPlaceholder}
                  className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
                />
                <p className="mt-1 text-right text-[10px] tabular-nums text-slate-400">{message.length}/{REPORT_MESSAGE_MAX}</p>
              </div>

              <div>
                <label htmlFor={`${titleId}-email`} className="block text-xs font-semibold text-slate-600 mb-1.5">{l.emailLabel}</label>
                <input
                  id={`${titleId}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
                />
                <p className="mt-1 text-[11px] text-slate-400">{l.emailHint}</p>
              </div>

              {/* Honeypot chống bot — người thật không thấy/không điền */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={e => setHoneypot(e.target.value)}
                className="absolute -left-[9999px] w-px h-px opacity-0"
                aria-hidden
              />

              {error && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>
              )}

              <button
                type="submit"
                disabled={state === 'sending'}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {state === 'sending' && <Loader2 aria-hidden className="w-4 h-4 animate-spin" />}
                {state === 'sending' ? l.sending : l.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function SiteTrustBadge({
  slug, siteName, verified, verifiedAt, lang, isTenantHost,
}: {
  slug: string;
  siteName: string;
  verified: boolean;
  verifiedAt?: string | null;
  lang: SiteLang;
  isTenantHost: boolean;
}) {
  const l = getTrustLabels(lang);
  const panelId = useId();
  const [panelOpen, setPanelOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Mobile: viên huy hiệu hiện đầy đủ lúc mở trang để khách kịp đọc, rồi thu gọn thành icon tròn
  // (sau 4 giây hoặc ngay khi khách cuộn) để không che nút CTA / nội dung của template.
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    if (!mq.matches) return;
    const collapse = () => setCollapsed(true);
    const timer = window.setTimeout(collapse, 4000);
    const onScroll = () => { if (window.scrollY > 80) collapse(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Đóng bảng chi tiết khi bấm ra ngoài / nhấn Esc
  useEffect(() => {
    if (!panelOpen) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setPanelOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanelOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [panelOpen]);

  const dateText = verified && verifiedAt
    ? new Date(verifiedAt).toLocaleDateString(l.locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
    : null;
  const homeHref = isTenantHost ? `https://${DOMAIN}/` : '/';

  const openReport = () => {
    setPanelOpen(false);
    setReportOpen(true);
  };

  return (
    <>
      {/* Mobile nâng cao (bottom-24) để né thanh nav dưới full-width của một số template */}
      <div ref={rootRef} className="fixed bottom-24 right-4 md:bottom-5 md:right-5 z-50 flex items-center gap-2 font-sans">
        {panelOpen && (
          <div
            id={panelId}
            role="dialog"
            aria-label={verified ? l.verified : l.unverified}
            className="absolute bottom-full right-0 mb-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl bg-white shadow-2xl border border-black/5 p-4 text-slate-700 animate-[fadeIn_.15s_ease-out]"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex w-10 h-10 shrink-0 items-center justify-center rounded-full ${
                  verified ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {verified ? <BadgeCheck aria-hidden className="w-6 h-6" /> : <ShieldAlert aria-hidden className="w-6 h-6" />}
              </span>
              <div className="min-w-0">
                <p className={`text-sm font-bold ${verified ? 'text-emerald-700' : 'text-slate-800'}`}>
                  {verified ? l.verified : l.unverified}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                  {verified ? l.verifiedBody(siteName, dateText) : l.unverifiedBody}
                </p>
              </div>
            </div>
            <p className={`mt-3 rounded-lg px-3 py-2 text-xs leading-relaxed ${verified ? 'bg-slate-50 text-slate-500' : 'bg-amber-50 text-amber-800'}`}>
              {verified ? l.verifiedNote : l.unverifiedNote}
            </p>
            <div className="mt-3 flex flex-col gap-1">
              <button
                type="button"
                onClick={openReport}
                className="flex items-center gap-2 rounded-lg px-2 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <CircleAlert aria-hidden className="w-4 h-4" />
                {l.report}
              </button>
              <a
                href={homeHref}
                className="flex items-center gap-2 rounded-lg px-2 py-2 text-[13px] font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
              >
                <ArrowUpRight aria-hidden className="w-4 h-4" />
                {l.makeYourOwn}
              </a>
            </div>
          </div>
        )}

        <TrustPill
          as="button"
          type="button"
          verified={verified}
          lang={lang}
          compact={collapsed && !panelOpen}
          onClick={() => setPanelOpen(v => !v)}
          aria-expanded={panelOpen}
          aria-controls={panelOpen ? panelId : undefined}
          aria-label={`${verified ? l.verified : l.unverified} — ${l.details}`}
          className="cursor-pointer hover:shadow-xl transition-shadow"
        />
        <button
          type="button"
          onClick={openReport}
          title={l.report}
          aria-label={l.report}
          className="flex w-10 h-10 items-center justify-center rounded-full bg-white/95 backdrop-blur-sm border border-black/5 shadow-lg text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:shadow-xl transition-all cursor-pointer"
        >
          <CircleAlert aria-hidden className="w-5 h-5" />
        </button>
      </div>

      {reportOpen && (
        <ReportDialog slug={slug} siteName={siteName} lang={lang} onClose={() => setReportOpen(false)} />
      )}
    </>
  );
}
