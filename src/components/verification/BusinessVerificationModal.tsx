/**
 * Hộp thoại "Xác thực kinh doanh" mở từ Dashboard (thẻ website / link trong email ?verify=<siteId>).
 * Mobile: bottom sheet chiếm gần trọn màn hình; desktop: hộp thoại giữa màn hình.
 */
import { useEffect, useId } from 'react';
import { BadgeCheck, X } from 'lucide-react';
import BusinessVerificationPanel from './BusinessVerificationPanel';
import type { SiteConfig, SiteVerificationStatus } from '../../types';
import type { OwnerVerificationView } from '../../services/verificationService';

interface Props {
  site: SiteConfig;
  onClose: () => void;
  onStatusChange?: (status: SiteVerificationStatus, view: OwnerVerificationView) => void;
}

export default function BusinessVerificationModal({ site, onClose, onStatusChange }: Props) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full sm:max-w-lg max-h-[94dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
      >
        <header className="shrink-0 bg-gradient-to-r from-primary to-primary-container px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-white/20">
                <BadgeCheck aria-hidden className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0">
                <h2 id={titleId} className="text-sm font-bold leading-tight">Xác thực kinh doanh</h2>
                <p className="text-[11px] text-white/75 truncate">{site.name} · {site.slug}.vngoweb.com</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X aria-hidden className="w-4.5 h-4.5" />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain p-5">
          <BusinessVerificationPanel
            mode="standalone"
            siteId={site.id}
            siteName={site.name}
            initialStatus={site.verificationStatus ?? 'none'}
            onStatusChange={onStatusChange}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}
