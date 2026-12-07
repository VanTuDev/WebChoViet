/**
 * ─── Bảng xác thực kinh doanh (KHÔNG bắt buộc) — dùng ở 2 nơi ───────────────────────
 * 1. Bước "Xác thực" trong hộp thoại Xuất bản (PublishModal) — có nút "Bỏ qua, để sau".
 * 2. Dashboard → Website của tôi (BusinessVerificationModal) — xác thực bất cứ lúc nào,
 *    kể cả khi mở từ link trong email "yêu cầu xác minh" (?verify=<siteId>).
 *
 * Chủ quán tải 1–3 ảnh/PDF giấy phép kinh doanh (ảnh điện thoại tự thu nhỏ trước khi gửi) →
 * admin duyệt → website hiện "Đã xác thực kinh doanh". Giấy tờ lưu riêng tư, không công khai.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import {
  BadgeCheck, Clock3, ShieldAlert, UploadCloud, FileText, X, Lock, Loader2, Camera, RotateCcw, ChevronRight,
} from 'lucide-react';
import {
  getVerificationStatus, submitVerification, MAX_VERIFICATION_FILES, MAX_VERIFICATION_FILE_BYTES,
  VERIFICATION_ACCEPT, type OwnerVerificationView,
} from '../../services/verificationService';
import { compressImageFile } from '../../utils/compressImage';
import { TrustPill } from '../shared/SiteTrustBadge';
import type { SiteVerificationStatus } from '../../types';

interface PickedFile {
  id: string;
  file: File;
  previewUrl?: string;
}

export interface BusinessVerificationPanelProps {
  siteId: string;
  siteName: string;
  /** Trạng thái đang biết (từ SiteConfig) — hiện ngay trong lúc tải chi tiết */
  initialStatus?: SiteVerificationStatus;
  /** Đảm bảo site đã được lưu lên server trước khi gửi hồ sơ (site mới trong editor có thể chưa lưu) */
  ensureSiteSaved?: () => Promise<void>;
  onStatusChange?: (status: SiteVerificationStatus, view: OwnerVerificationView) => void;
  /** 'publish-step': có "Bỏ qua" + gửi xong tự đi tiếp; 'standalone': chỉ gửi/đóng */
  mode: 'publish-step' | 'standalone';
  /** publish-step: hành động kế tiếp, vd "xuất bản" / "thanh toán" */
  continueLabel?: string;
  onContinue?: () => void;
  onCancel?: () => void;
  /** Đang chạy bước kế tiếp (vd đang xuất bản) — khoá nút */
  busy?: boolean;
}

const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

const fmtSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function isAcceptedFile(f: File): boolean {
  if (VERIFICATION_ACCEPT.split(',').includes(f.type)) return true;
  // Một số trình duyệt để trống type (vd file kéo từ ổ mạng) → dựa vào đuôi file
  return /\.(jpe?g|png|webp|pdf)$/i.test(f.name);
}

export default function BusinessVerificationPanel({
  siteId, siteName, initialStatus = 'none', ensureSiteSaved, onStatusChange, mode,
  continueLabel = 'tiếp tục', onContinue, onCancel, busy = false,
}: BusinessVerificationPanelProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<OwnerVerificationView | null>(null);
  const [loading, setLoading] = useState(true);
  const status: SiteVerificationStatus = view?.status ?? initialStatus;

  const [showForm, setShowForm] = useState(initialStatus === 'none' || initialStatus === 'rejected');
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [businessName, setBusinessName] = useState(siteName);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  // Tải trạng thái chi tiết (lý do từ chối, ngày gửi...) — site chưa từng lưu → coi như chưa gửi
  useEffect(() => {
    let alive = true;
    setLoading(true);
    getVerificationStatus(siteId)
      .then(v => {
        if (!alive) return;
        setView(v);
        setShowForm(v.status === 'none' || v.status === 'rejected');
        if (v.latest?.businessName) setBusinessName(v.latest.businessName);
        if (v.latest?.registrationNumber) setRegistrationNumber(v.latest.registrationNumber);
      })
      .catch(() => { /* site chưa lưu / mất mạng → giữ initialStatus */ })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [siteId]);

  // Thu hồi object URL của ảnh xem trước khi gỡ component
  const filesRef = useRef(files);
  filesRef.current = files;
  useEffect(() => () => filesRef.current.forEach(f => f.previewUrl && URL.revokeObjectURL(f.previewUrl)), []);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    setError('');
    const list = Array.from(incoming);
    const rejected = list.filter(f => !isAcceptedFile(f));
    const accepted = list.filter(isAcceptedFile);
    setFiles(prev => {
      const room = MAX_VERIFICATION_FILES - prev.length;
      if (accepted.length > room) setError(`Chỉ gửi tối đa ${MAX_VERIFICATION_FILES} file — đã bỏ bớt file thừa.`);
      const next = accepted.slice(0, Math.max(0, room)).map(file => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }));
      return [...prev, ...next];
    });
    if (rejected.length) setError('Chỉ nhận ảnh JPG, PNG, WEBP hoặc file PDF.');
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => {
      const target = prev.find(f => f.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter(f => f.id !== id);
    });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const canSubmit = files.length > 0 && businessName.trim().length > 0 && !submitting && !busy;

  const handleSubmit = async () => {
    if (!files.length) { setError('Vui lòng chọn ít nhất 1 ảnh giấy phép kinh doanh.'); return; }
    if (!businessName.trim()) { setError('Vui lòng nhập tên hộ kinh doanh / doanh nghiệp.'); return; }
    setSubmitting(true);
    setError('');
    setProgress(0);
    try {
      await ensureSiteSaved?.();
      const prepared = await Promise.all(files.map(f => compressImageFile(f.file)));
      const tooBig = prepared.find(f => f.size > MAX_VERIFICATION_FILE_BYTES);
      if (tooBig) throw new Error(`File "${tooBig.name}" vượt quá 10MB — hãy chụp lại hoặc nén nhỏ hơn.`);
      const result = await submitVerification(siteId, { files: prepared, businessName, registrationNumber }, setProgress);
      setView(result);
      setShowForm(false);
      files.forEach(f => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
      setFiles([]);
      onStatusChange?.(result.status, result);
      if (mode === 'publish-step') onContinue?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gửi hồ sơ thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Thẻ trạng thái ─────────────────────────────────────────────────────────
  const statusCard = (() => {
    if (status === 'verified') {
      return (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
          <BadgeCheck aria-hidden className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-emerald-900">
            <p className="font-bold text-sm">Website đã được xác thực kinh doanh</p>
            <p className="mt-0.5">
              Khách truy cập đang thấy huy hiệu "Đã xác thực kinh doanh"
              {view?.verifiedAt ? ` (duyệt ngày ${fmtDate(view.verifiedAt)})` : ''}.
            </p>
          </div>
        </div>
      );
    }
    if (status === 'pending') {
      return (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
          <Clock3 aria-hidden className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-amber-900 min-w-0">
            <p className="font-bold text-sm">Hồ sơ đang chờ duyệt</p>
            <p className="mt-0.5">
              {view?.latest
                ? `Đã gửi ngày ${fmtDate(view.latest.submittedAt)} · ${view.latest.businessName} · ${view.latest.documentCount} file.`
                : 'Đã gửi hồ sơ.'}{' '}
              VNGOWEB duyệt trong vòng 24 giờ làm việc và báo kết quả qua email. Website vẫn hoạt động bình thường.
            </p>
            {!showForm && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-1.5 inline-flex items-center gap-1 font-semibold text-amber-800 underline-offset-2 hover:underline cursor-pointer"
              >
                <RotateCcw aria-hidden className="w-3 h-3" /> Gửi lại hồ sơ khác
              </button>
            )}
          </div>
        </div>
      );
    }
    if (status === 'rejected') {
      return (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
          <ShieldAlert aria-hidden className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-rose-900">
            <p className="font-bold text-sm">Hồ sơ trước chưa được duyệt</p>
            {view?.latest?.reviewNote && <p className="mt-0.5"><span className="font-semibold">Lý do:</span> {view.latest.reviewNote}</p>}
            <p className="mt-0.5">Gửi lại ảnh rõ nét, đủ 4 góc, tên trên giấy phép khớp với quán.</p>
          </div>
        </div>
      );
    }
    return null;
  })();

  return (
    <div className="flex flex-col min-h-0">
      <div className="space-y-4">
        {loading && !view && initialStatus !== 'none' ? (
          <div className="flex items-center gap-2 rounded-xl bg-gray-50 p-3.5 text-xs text-gray-500">
            <Loader2 aria-hidden className="w-4 h-4 animate-spin" /> Đang tải trạng thái xác thực...
          </div>
        ) : statusCard}

        {status !== 'verified' && (
          <>
            {/* Xem trước đúng huy hiệu khách sẽ thấy */}
            {(status === 'none' || status === 'rejected') && (
              <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-3">
                <p className="text-[11px] font-semibold text-gray-500 mb-2">Khách truy cập sẽ thấy ở góc website:</p>
                <div className="flex flex-wrap gap-2">
                  <TrustPill verified className="!shadow-sm" />
                  <TrustPill verified={false} className="!shadow-sm" />
                </div>
                <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                  Huy hiệu <span className="font-semibold text-emerald-700">Đã xác thực</span> giúp khách yên tâm đặt bàn,
                  đặt món và chuyển khoản cho quán.
                </p>
              </div>
            )}

            {showForm && (
              <div className="space-y-3.5">
                {/* Vùng chọn file: kéo thả (desktop) / chụp ảnh hoặc chọn ảnh (mobile) */}
                <label
                  htmlFor={inputId}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors cursor-pointer ${
                    dragOver ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/60 hover:bg-gray-50'
                  } ${files.length >= MAX_VERIFICATION_FILES ? 'pointer-events-none opacity-50' : ''}`}
                >
                  <span className="flex w-10 h-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <UploadCloud aria-hidden className="w-5 h-5 hidden sm:block" />
                    <Camera aria-hidden className="w-5 h-5 sm:hidden" />
                  </span>
                  <span className="text-sm font-semibold text-gray-800">
                    <span className="hidden sm:inline">Kéo thả hoặc bấm để chọn ảnh giấy phép kinh doanh</span>
                    <span className="sm:hidden">Chụp ảnh hoặc chọn ảnh giấy phép kinh doanh</span>
                  </span>
                  <span className="text-[11px] text-gray-500">
                    JPG, PNG, WEBP hoặc PDF · tối đa {MAX_VERIFICATION_FILES} file (mặt trước/sau) · 10MB/file
                  </span>
                  <input
                    ref={fileInputRef}
                    id={inputId}
                    type="file"
                    accept={VERIFICATION_ACCEPT}
                    multiple
                    className="sr-only"
                    onChange={e => {
                      if (e.target.files?.length) addFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                {files.length > 0 && (
                  <ul className="grid grid-cols-3 gap-2">
                    {files.map(f => (
                      <li key={f.id} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                        {f.previewUrl ? (
                          <img src={f.previewUrl} alt={f.file.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-gray-500">
                            <FileText aria-hidden className="w-6 h-6 text-rose-500" />
                            <span className="w-full truncate text-center text-[9px]">{f.file.name}</span>
                          </span>
                        )}
                        <span className="absolute bottom-0 inset-x-0 bg-black/45 px-1 py-0.5 text-center text-[9px] text-white tabular-nums">
                          {fmtSize(f.file.size)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFile(f.id)}
                          aria-label={`Bỏ ${f.file.name}`}
                          disabled={submitting}
                          className="absolute right-1 top-1 flex w-6 h-6 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 transition-colors cursor-pointer"
                        >
                          <X aria-hidden className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  <div className="sm:col-span-3">
                    <label htmlFor={`${inputId}-name`} className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wide">
                      Tên hộ kinh doanh / doanh nghiệp *
                    </label>
                    <input
                      id={`${inputId}-name`}
                      type="text"
                      value={businessName}
                      maxLength={200}
                      onChange={e => setBusinessName(e.target.value)}
                      placeholder="Như ghi trên giấy phép"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`${inputId}-reg`} className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wide">
                      Mã số thuế / số GPKD
                    </label>
                    <input
                      id={`${inputId}-reg`}
                      type="text"
                      value={registrationNumber}
                      maxLength={50}
                      onChange={e => setRegistrationNumber(e.target.value)}
                      placeholder="Không bắt buộc"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-gray-500">
                  <Lock aria-hidden className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" />
                  Giấy tờ chỉ dùng để xác minh, được lưu riêng tư và không hiển thị công khai. VNGOWEB duyệt trong 24 giờ làm việc.
                </p>
              </div>
            )}
          </>
        )}

        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}

        {submitting && (
          <div className="space-y-1" aria-live="polite">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${Math.max(5, progress)}%` }} />
            </div>
            <p className="text-[11px] text-gray-500 tabular-nums">Đang tải hồ sơ lên... {progress}%</p>
          </div>
        )}
      </div>

      {/* ── Nút hành động ─────────────────────────────────────────────────── */}
      <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-5">
        {mode === 'publish-step' ? (
          showForm && status !== 'verified' ? (
            <>
              <button
                type="button"
                onClick={onContinue}
                disabled={submitting || busy}
                className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Bỏ qua, để sau
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                {(submitting || busy) && <Loader2 aria-hidden className="w-4 h-4 animate-spin" />}
                Gửi & {continueLabel}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onContinue}
              disabled={busy}
              className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              {busy && <Loader2 aria-hidden className="w-4 h-4 animate-spin" />}
              <span className="first-letter:uppercase">{continueLabel}</span>
              {!busy && <ChevronRight aria-hidden className="w-4 h-4" />}
            </button>
          )
        ) : (
          <>
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {showForm && status !== 'verified' ? 'Hủy' : 'Đóng'}
            </button>
            {showForm && status !== 'verified' && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 aria-hidden className="w-4 h-4 animate-spin" />}
                Gửi hồ sơ xác thực
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
