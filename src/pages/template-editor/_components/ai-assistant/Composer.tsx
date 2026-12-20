import { useLayoutEffect, useRef } from 'react';
import { ArrowUp, Loader2, Plus, X } from 'lucide-react';
import type { Attachment } from './types';

interface Props {
  value: string;
  placeholder: string;
  attachments: Attachment[];
  /** Số ảnh đang được nén — hiện ô chờ trong hàng ảnh */
  processing: number;
  maxImages: number;
  loading: boolean;
  /** Thông báo lỗi nhỏ của việc thêm ảnh (quá số lượng, file không phải ảnh...) */
  notice: string | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
  /** Mở hộp chọn ảnh (input file nằm ở ChatPanel để nút trong màn chào dùng chung) */
  onPickImages: () => void;
  onPasteFiles: (files: File[]) => void;
  onRemoveAttachment: (id: number) => void;
}

/** px — chiều cao tối đa của ô nhập trước khi hiện thanh cuộn (≈ 4 dòng) */
const MAX_TEXTAREA_HEIGHT = 112;

/**
 * Khung soạn tin kiểu ChatGPT: viên thuốc bo tròn, nút "+" bên trái để thêm ảnh, nút gửi tròn bên phải.
 * Ảnh đã chọn hiện thành hàng ảnh nhỏ NGAY TRONG khung (có nút × để bỏ) phía trên ô nhập.
 * Enter gửi, Shift+Enter xuống dòng; dán ảnh (Ctrl+V) từ clipboard cũng được.
 */
export default function Composer({
  value, placeholder, attachments, processing, maxImages, loading, notice,
  onChange, onSubmit, onPickImages, onPasteFiles, onRemoveAttachment,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Ô nhập tự cao theo nội dung (tối đa ~4 dòng) rồi mới cuộn
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [value]);

  const imageCount = attachments.length + processing;
  const isFull = imageCount >= maxImages;
  // Cho gửi khi có chữ hoặc có ảnh (chỉ gửi ảnh = "đọc thực đơn này"), và không có ảnh đang nén dở
  const canSend = !loading && processing === 0 && (value.trim().length > 0 || attachments.length > 0);

  return (
    <form
      className="shrink-0 px-3 pb-3 pt-1"
      onSubmit={e => {
        e.preventDefault();
        if (canSend) onSubmit();
      }}
    >
      {notice && (
        <p role="alert" className="mb-1.5 px-2 text-[11px] font-medium leading-snug text-red-600">
          {notice}
        </p>
      )}

      <div className="flex flex-col rounded-3xl border border-gray-200 bg-gray-50 transition-all focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100">
        {imageCount > 0 && (
          <ul className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3" aria-label="Ảnh đính kèm">
            {attachments.map(a => (
              <li key={a.id} className="relative shrink-0">
                <img
                  src={a.previewUrl}
                  alt={`Ảnh đính kèm: ${a.name}`}
                  width={48}
                  height={48}
                  className="size-12 rounded-xl object-cover ring-1 ring-black/10"
                />
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(a.id)}
                  aria-label={`Bỏ ảnh ${a.name}`}
                  className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-gray-800 text-white shadow ring-2 ring-white transition-colors hover:bg-black"
                >
                  <X className="size-3" strokeWidth={3} />
                </button>
              </li>
            ))}
            {Array.from({ length: processing }, (_, i) => (
              <li
                key={`processing-${i}`}
                aria-label="Đang xử lý ảnh"
                className="grid size-12 shrink-0 place-items-center rounded-xl bg-gray-200/80"
              >
                <Loader2 className="size-4 animate-spin text-gray-500" />
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-end gap-1 p-1.5">
          <button
            type="button"
            onClick={onPickImages}
            disabled={isFull}
            aria-label="Thêm ảnh thực đơn"
            title={isFull ? `Tối đa ${maxImages} ảnh mỗi lần gửi` : 'Thêm ảnh thực đơn'}
            className="grid size-9 shrink-0 place-items-center rounded-full text-gray-600 transition-colors hover:bg-gray-200/80 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Plus className="size-[22px]" strokeWidth={2.25} />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={e => onChange(e.target.value)}
            onKeyDown={e => {
              // isComposing: đang gõ dở bằng bộ gõ (Telex/VNI/IME) thì Enter là chốt chữ, không phải gửi
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (canSend) onSubmit();
              }
            }}
            onPaste={e => {
              const files = Array.from(e.clipboardData.files).filter(f => f.type.startsWith('image/'));
              if (files.length > 0) {
                e.preventDefault();
                onPasteFiles(files);
              }
            }}
            placeholder={placeholder}
            aria-label="Nội dung tin nhắn"
            className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-1.5 py-2 text-[13px] leading-5 text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!canSend}
            aria-label="Gửi"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-600 text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-[18px]" strokeWidth={2.5} />}
          </button>
        </div>
      </div>

      {attachments.length > 0 && (
        <p className="mt-1.5 px-2 text-center text-[10px] leading-snug text-gray-400">
          AI có thể đọc nhầm chữ hoặc giá — hãy soát bản xem trước trước khi bấm Áp dụng.
        </p>
      )}
    </form>
  );
}
