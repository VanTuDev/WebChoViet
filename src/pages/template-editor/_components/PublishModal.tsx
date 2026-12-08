import { useState } from 'react';
import { Globe, CheckCircle2, Copy, ExternalLink, ArrowLeft, X, Loader2, BadgeCheck, ShieldAlert, Clock3 } from 'lucide-react';
import { slugify } from '../../../services/siteConfigService';
import { getPublicSiteUrl } from '../../../utils/tenant';
import type { EffectiveTemplateAccess } from '../../../hooks/useTemplateAccess';
import type { SiteVerificationStatus } from '../../../types';
import BusinessVerificationPanel from '../../../components/verification/BusinessVerificationPanel';

type Step = 'name' | 'verify' | 'payment' | 'success';

/** Thanh bước "1 Đặt tên › 2 Xác thực › 3 Thanh toán › 4 Hoàn thành" trên đầu hộp thoại */
function StepTrail({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5 text-[11px]">
      {steps.map((label, i) => (
        <li key={label} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden className="text-white/40">›</span>}
          <span
            aria-current={i === current ? 'step' : undefined}
            className={i === current ? 'bg-white text-primary font-extrabold px-2 py-0.5 rounded-full' : i < current ? 'text-white/90' : 'text-white/60'}
          >
            {i + 1} {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface Props {
  siteName: string;
  templateName: string;
  /** Điều kiện truy cập hiệu lực của template (override admin hoặc giá tĩnh registry), đã tính theo gói hiện tại của user */
  access: EffectiveTemplateAccess;
  /** Site đã published từ trước — nghĩa là đã qua cửa thanh toán rồi, sửa/xuất bản lại không cần trả tiền lần nữa */
  alreadyPublished: boolean;
  /**
   * Slug sẽ được GIỮ NGUYÊN khi xuất bản (site đã live, hoặc người dùng tự đặt slug ở header) —
   * xem trước link theo slug này thay vì theo tên quán. undefined = slug sinh lại theo tên quán.
   */
  lockedSlug?: string;
  slugError: string;
  /** Publish trực tiếp — dùng khi template free hoặc đã mua rồi */
  onPublish: (name: string) => Promise<string>;
  /** Lưu draft + tạo checkout PayOS thật + redirect — dùng khi template còn phải trả phí */
  onCheckout: (name: string) => Promise<void>;
  onClose: () => void;
  /** Bước xác thực kinh doanh (không bắt buộc) — id site + trạng thái hiện tại */
  siteId: string;
  verificationStatus: SiteVerificationStatus;
  /** Lưu site lên server trước khi gửi hồ sơ (site mới có thể chưa được auto-save) */
  ensureSiteSaved: () => Promise<void>;
  onVerificationChange: (status: SiteVerificationStatus) => void;
}

export default function PublishModal({
  siteName, templateName, access, alreadyPublished, lockedSlug, slugError, onPublish, onCheckout, onClose,
  siteId, verificationStatus, ensureSiteSaved, onVerificationChange,
}: Props) {
  const [step, setStep] = useState<Step>('name');
  const [name, setName] = useState(siteName);
  const [finalSlug, setFinalSlug] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const isFree = access.ready && access.price === 0;
  // Site đã publish từ trước (đã qua cửa thanh toán) — sửa tên/nội dung rồi "xuất bản" lại
  // không cần đi qua bước thanh toán nữa, kể cả khi template vẫn đang tính phí cho user mới.
  const skipPayment = isFree || alreadyPublished;
  const slugPreview = lockedSlug ?? slugify(name || siteName);
  const liveUrl = getPublicSiteUrl(finalSlug || slugPreview);
  // Bước xác thực chỉ hiện ở lần xuất bản đầu và khi chưa gửi hồ sơ (hoặc bị từ chối) — không làm phiền
  // khi chỉ cập nhật lại site đã live, và luôn bỏ qua được ("Bỏ qua, để sau").
  const [showVerifyStep] = useState(() => !alreadyPublished && (verificationStatus === 'none' || verificationStatus === 'rejected'));
  const stepLabels = ['Đặt tên', ...(showVerifyStep ? ['Xác thực'] : []), ...(skipPayment ? [] : ['Thanh toán']), 'Hoàn thành'];
  const stepIndex = (key: 'Đặt tên' | 'Xác thực' | 'Thanh toán') => stepLabels.indexOf(key);

  const doPublish = async () => {
    setPublishing(true);
    try {
      const slug = await onPublish(name.trim() || siteName);
      setFinalSlug(slug);
      setStep('success');
    } catch {
      // Lỗi đã được hiển thị qua snackbar ở TemplateEditorPage.handlePublish
    } finally {
      setPublishing(false);
    }
  };

  const doCheckout = async () => {
    setPublishing(true);
    try {
      await onCheckout(name.trim() || siteName);
      // Redirect PayOS xảy ra trong onCheckout — không cần setPublishing(false) vì trang sẽ điều hướng đi.
    } catch {
      setPublishing(false);
      // Lỗi đã được hiển thị qua snackbar ở TemplateEditorPage
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(liveUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /** Sau bước xác thực (đã gửi hồ sơ hoặc bỏ qua) → xuất bản ngay / sang thanh toán */
  const afterVerify = () => {
    if (skipPayment) void doPublish();
    else setStep('payment');
  };

  const primaryCta = showVerifyStep
    ? { label: 'Tiếp theo →', action: () => setStep('verify') }
    : skipPayment
      ? { label: 'Xuất bản ngay', action: doPublish }
      : { label: 'Tiếp theo →', action: () => setStep('payment') };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full ${step === 'verify' ? 'sm:max-w-lg' : 'sm:max-w-sm'} max-h-[94dvh] sm:max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain`}>

        {/* ── Step 1: Name ───────────────────────────────────────────────── */}
        {step === 'name' && (
          <>
            <div className="bg-gradient-to-r from-primary to-primary-container p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-bold">Xuất bản website</span>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <StepTrail steps={stepLabels} current={stepIndex('Đặt tên')} />
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Tên website</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && name.trim() && !slugError && primaryCta) primaryCta.action(); }}
                  className="w-full text-sm font-medium text-gray-800 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary transition-all"
                  placeholder="Ví dụ: Quán Cafe Vườn Xanh"
                  autoFocus
                />
              </div>

              <div className="bg-gray-50 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Template</span>
                  <span className="font-semibold text-gray-700">{templateName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">URL live</span>
                  <span className="font-mono text-primary-container truncate max-w-56">{liveUrl.replace(/^https?:\/\//, '')}</span>
                </div>
                {lockedSlug && (
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    {alreadyPublished
                      ? 'Website đã xuất bản nên giữ nguyên đường dẫn để link và mã QR cũ vẫn dùng được.'
                      : 'Giữ nguyên đường dẫn đã đặt trước đó, không đổi theo tên website.'}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1.5 border-t border-gray-100">
                  <span className="text-gray-500 font-medium">Chi phí</span>
                  <span className="flex items-baseline gap-1.5">
                    {access.isDiscounted && access.basePrice > 0 && (
                      <span className="text-[11px] text-gray-400 line-through">{access.basePrice.toLocaleString('vi-VN')}đ</span>
                    )}
                    {isFree
                      ? <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Miễn phí</span>
                      : <span className="font-extrabold text-primary">{access.price.toLocaleString('vi-VN')}đ</span>
                    }
                  </span>
                </div>
                {access.isDiscounted && (
                  <p className="text-[10px] text-emerald-600 font-medium text-right">Đã áp dụng ưu đãi gói của bạn</p>
                )}
              </div>

              <div className="flex gap-2.5 pt-1">
                <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
                  Hủy
                </button>
                <button
                  onClick={primaryCta.action}
                  disabled={!name.trim() || !!slugError || publishing || !access.ready}
                  className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-[#b33912] disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  {publishing ? 'Đang xuất bản...' : primaryCta.label}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── Step 2: Xác thực kinh doanh (không bắt buộc) ─────────────── */}
        {step === 'verify' && (
          <>
            <div className="bg-gradient-to-r from-primary to-primary-container p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button onClick={() => setStep('name')} aria-label="Quay lại" className="p-1 rounded-full hover:bg-white/20 transition-colors cursor-pointer">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold">Xác thực kinh doanh</span>
                  <span className="text-[10px] font-semibold bg-white/20 px-2 py-0.5 rounded-full">Không bắt buộc</span>
                </div>
                <button onClick={onClose} aria-label="Đóng" className="p-1 rounded-full hover:bg-white/20 transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <StepTrail steps={stepLabels} current={stepIndex('Xác thực')} />
            </div>
            <div className="p-5">
              <BusinessVerificationPanel
                mode="publish-step"
                siteId={siteId}
                siteName={name.trim() || siteName}
                initialStatus={verificationStatus}
                ensureSiteSaved={ensureSiteSaved}
                onStatusChange={status => onVerificationChange(status)}
                continueLabel={skipPayment ? 'xuất bản' : 'thanh toán'}
                onContinue={afterVerify}
                busy={publishing}
              />
            </div>
          </>
        )}

        {/* ── Step 3: Payment (redirect PayOS thật) ─────────────────────── */}
        {step === 'payment' && (
          <>
            <div className="bg-gradient-to-r from-[#00b4a6] to-[#0096a0] p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={() => setStep(showVerifyStep ? 'verify' : 'name')} aria-label="Quay lại" className="p-1 rounded-full hover:bg-white/20 transition-colors cursor-pointer">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold">Thanh toán · PayOS</span>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="text-center">
                <p className="text-2xl font-extrabold text-gray-900">
                  {access.price.toLocaleString('vi-VN')}<span className="text-sm font-semibold text-gray-500">đ</span>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{templateName}</p>
              </div>

              <p className="text-xs text-gray-500 text-center leading-relaxed">
                Bấm nút bên dưới để chuyển sang cổng thanh toán PayOS. Sau khi thanh toán xong,
                bạn sẽ được đưa trở lại và website sẽ tự động xuất bản.
              </p>

              <button
                onClick={doCheckout}
                disabled={publishing}
                className="w-full py-3 text-sm font-bold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
              >
                {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
                {publishing ? 'Đang chuyển đến PayOS...' : 'Thanh toán qua PayOS'}
              </button>
            </div>
          </>
        )}

        {/* ── Step 3: Success ────────────────────────────────────────────── */}
        {step === 'success' && (
          <>
            <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-6 text-white text-center">
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-extrabold">Xuất bản thành công!</h2>
              <p className="text-xs text-white/80 mt-1">Website của bạn đã live trên internet</p>
            </div>

            <div className="p-5 space-y-4">
              <div className="bg-gray-50 rounded-xl p-3.5">
                <p className="text-[11px] text-gray-400 mb-1.5">Đường link website của bạn</p>
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-xs font-mono font-bold text-primary truncate">{liveUrl}</span>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors text-gray-400 cursor-pointer"
                  >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Trạng thái xác thực kinh doanh khách sẽ thấy trên website vừa xuất bản */}
              {verificationStatus === 'verified' ? (
                <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-emerald-800">
                  <BadgeCheck aria-hidden className="w-4 h-4 shrink-0 text-emerald-600" />
                  Website hiển thị huy hiệu "Đã xác thực kinh doanh".
                </p>
              ) : verificationStatus === 'pending' ? (
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-800">
                  <Clock3 aria-hidden className="w-4 h-4 shrink-0 text-amber-600" />
                  Hồ sơ xác thực đang chờ duyệt — huy hiệu "Đã xác thực kinh doanh" sẽ tự hiện khi được duyệt (trong 24 giờ làm việc).
                </p>
              ) : (
                <p className="flex items-start gap-2 rounded-xl bg-gray-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-gray-600">
                  <ShieldAlert aria-hidden className="w-4 h-4 shrink-0 text-gray-400" />
                  Website đang hiển thị "Chưa xác thực kinh doanh". Bạn có thể gửi giấy phép kinh doanh bất cứ lúc nào tại Dashboard → Website của tôi.
                </p>
              )}

              <div className="flex gap-2.5">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 text-xs font-semibold text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Về chỉnh sửa
                </button>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-primary rounded-xl hover:bg-[#b33912] transition-colors flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Xem website
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
