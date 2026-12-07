/**
 * Xem giấy tờ xác thực toàn màn hình: chuyển giấy tờ bằng phím ←/→ hoặc nút mũi tên, bấm ảnh để phóng to đọc mã số,
 * "Bản gốc" mở file gốc (PDF đủ trang). Ảnh là URL có chữ ký Cloudinary — chỉ admin nhận được.
 */
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, FileWarning, Loader2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { AdminVerificationDoc } from '../../../../services/adminVerificationService';
import { formatBytes } from './shared';

interface Props {
  title: string;
  docs: AdminVerificationDoc[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}

export default function DocLightbox({ title, docs, index, onIndex, onClose }: Props) {
  const [zoom, setZoom] = useState(false);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const doc = docs[index];
  const many = docs.length > 1;

  useEffect(() => { setZoom(false); setState('loading'); }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && many) onIndex((index - 1 + docs.length) % docs.length);
      else if (e.key === 'ArrowRight' && many) onIndex((index + 1) % docs.length);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, docs.length, many, onClose, onIndex]);

  if (!doc) return null;
  const isPdf = doc.format === 'pdf';
  const label = doc.originalName || `Giấy tờ ${index + 1}`;

  return (
    <div role="dialog" aria-modal="true" aria-label={`Giấy tờ xác thực — ${title}`} className="fixed inset-0 z-[60] flex flex-col bg-slate-950/95 backdrop-blur-sm text-white">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 px-3 py-2.5 sm:px-5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-[11px] text-slate-400">
            {label}{doc.bytes ? ` · ${formatBytes(doc.bytes)}` : ''}{many ? ` · ${index + 1}/${docs.length}` : ''}
            {isPdf ? ' · PDF (xem trước trang 1)' : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom(z => !z)}
            aria-pressed={zoom}
            title={zoom ? 'Thu nhỏ vừa màn hình' : 'Phóng to để đọc chi tiết'}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            {zoom ? <ZoomOut aria-hidden className="h-4.5 w-4.5" /> : <ZoomIn aria-hidden className="h-4.5 w-4.5" />}
            <span className="sr-only">{zoom ? 'Thu nhỏ' : 'Phóng to'}</span>
          </button>
          <a
            href={doc.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <ExternalLink aria-hidden className="h-4 w-4" />
            <span className="hidden sm:inline">Bản gốc</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div
        className={`relative min-h-0 flex-1 ${zoom ? 'overflow-auto' : 'flex items-center justify-center overflow-hidden p-3 sm:p-6'}`}
        onMouseDown={e => { if (!zoom && e.target === e.currentTarget) onClose(); }}
      >
        {state === 'loading' && (
          <Loader2 aria-label="Đang tải ảnh" className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 animate-spin text-slate-400" />
        )}
        {state === 'error' ? (
          <div className="flex flex-col items-center gap-3 text-center text-sm text-slate-300">
            <FileWarning aria-hidden className="h-10 w-10 text-amber-400" />
            <p>Không tải được ảnh xem trước.</p>
            <a href={doc.originalUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-300 underline underline-offset-2">
              Mở file gốc
            </a>
          </div>
        ) : (
          <img
            key={doc.previewUrl}
            src={doc.previewUrl}
            alt={`${label} — giấy tờ xác thực kinh doanh của ${title}`}
            onLoad={() => setState('ready')}
            onError={() => setState('error')}
            onClick={() => setZoom(z => !z)}
            className={
              zoom
                ? 'mx-auto block max-w-none cursor-zoom-out'
                : `max-h-full max-w-full cursor-zoom-in rounded-lg object-contain shadow-2xl transition-opacity duration-200 ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`
            }
          />
        )}

        {many && !zoom && (
          <>
            <button
              type="button"
              onClick={() => onIndex((index - 1 + docs.length) % docs.length)}
              aria-label="Giấy tờ trước"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 p-2.5 text-white shadow-lg ring-1 ring-white/10 hover:bg-slate-800 cursor-pointer sm:left-4"
            >
              <ChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onIndex((index + 1) % docs.length)}
              aria-label="Giấy tờ tiếp theo"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 p-2.5 text-white shadow-lg ring-1 ring-white/10 hover:bg-slate-800 cursor-pointer sm:right-4"
            >
              <ChevronRight aria-hidden className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {many && (
        <ul className="flex shrink-0 justify-center gap-2 border-t border-slate-800 p-2.5" aria-label="Chọn giấy tờ">
          {docs.map((d, i) => (
            <li key={d.previewUrl}>
              <button
                type="button"
                onClick={() => onIndex(i)}
                aria-current={i === index}
                aria-label={`Xem giấy tờ ${i + 1}`}
                className={`block h-12 w-16 overflow-hidden rounded-lg ring-2 transition cursor-pointer ${i === index ? 'ring-sky-400' : 'ring-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={d.previewUrl} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
