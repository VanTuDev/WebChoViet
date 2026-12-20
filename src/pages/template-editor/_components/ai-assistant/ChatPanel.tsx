import { useEffect, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { BOT_NAME, BOT_LOGO_SRC, MAX_IMAGES } from './constants';
import type { Attachment, ChatMessage } from './types';
import Composer from './Composer';
import MessageBubble from './MessageBubble';

interface Props {
  left: number;
  top: number;
  width: number;
  height: number;
  messages: ChatMessage[];
  currentData: Record<string, unknown>;
  input: string;
  loading: boolean;
  /** Câu hiển thị khi đang chờ AI ("Đang đọc ảnh thực đơn...") */
  loadingLabel: string;
  attachments: Attachment[];
  processing: number;
  notice: string | null;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onApply: (msgId: number) => void;
  onDismiss: (msgId: number) => void;
  onRetry: (msgId: number) => void;
  onClose: () => void;
  onAddFiles: (files: File[]) => void;
  onRemoveAttachment: (id: number) => void;
}

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');

export default function ChatPanel({
  left, top, width, height, messages, currentData, input, loading, loadingLabel, attachments, processing, notice,
  onInputChange, onSend, onApply, onDismiss, onRetry, onClose, onAddFiles, onRemoveAttachment,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  // Tin mới / đang chờ AI → cuộn xuống cuối để luôn thấy tin mới nhất. Riêng câu trả lời CAO hơn khung
  // (đề xuất thực đơn dài) thì đưa ĐẦU câu lên đầu khung: cuộn xuống cuối sẽ cắt mất lời giải thích ở đầu.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const last = el.querySelector<HTMLElement>('ol > li:last-child');
    const lastIsReply = !loading && messages[messages.length - 1]?.role === 'assistant';
    if (last && lastIsReply && last.offsetHeight > el.clientHeight - 24) {
      el.scrollTop = last.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 12;
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  const openPicker = () => fileInputRef.current?.click();
  const hasImages = attachments.length + processing > 0;

  return (
    <section
      role="dialog"
      aria-label={`Trợ lý AI ${BOT_NAME}`}
      className="fixed z-9997 flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
      style={{ left, top, width, height }}
      onDragOver={e => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={e => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setDragging(false);
        onAddFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <header className="flex shrink-0 items-center justify-between gap-2 bg-violet-600 px-4 py-2.5 text-white">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
            <img src={BOT_LOGO_SRC} alt="" width={24} height={17} className="h-auto w-6 object-contain" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <strong className="truncate text-sm font-bold">{BOT_NAME}</strong>
            <span className="text-[11px] text-violet-100">Trợ lý nội dung AI · đọc được ảnh thực đơn</span>
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng trợ lý AI"
          className="rounded p-1 transition-colors hover:bg-white/20"
        >
          <X className="size-4" />
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-gray-500">
              Xin chào, mình là {BOT_NAME}! Mô tả điều bạn muốn thay đổi, ví dụ: "Viết lại slogan cho
              sang trọng hơn" hoặc "Thêm 1 món cà phê muối vào menu". Mình sẽ đề xuất, bạn xem trước
              và bấm Áp dụng.
            </p>
            <button
              type="button"
              onClick={openPicker}
              className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-violet-300 bg-violet-50/60 px-3.5 py-3 text-left transition-colors hover:border-violet-400 hover:bg-violet-50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-violet-600 shadow-sm ring-1 ring-violet-100">
                <ImagePlus className="size-5" />
              </span>
              <span className="min-w-0">
                <strong className="block text-[13px] font-bold text-violet-900">Gửi ảnh thực đơn của quán</strong>
                <span className="block text-[11px] leading-snug text-violet-700/80">
                  Chụp hoặc tải menu lên (bấm +, kéo thả hay dán ảnh) — mình đọc rồi dựng thực đơn cho website.
                </span>
              </span>
            </button>
          </div>
        )}

        {messages.length > 0 && (
          <ol className="space-y-3">
            {messages.map((m, i) => (
              <MessageBubble
                key={m.id}
                message={m}
                currentData={currentData}
                canRetry={!!m.retry && !loading && i === messages.length - 1}
                onApply={onApply}
                onDismiss={onDismiss}
                onRetry={onRetry}
              />
            ))}
          </ol>
        )}

        {loading && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Loader2 className="size-3.5 shrink-0 animate-spin" /> {loadingLabel}
          </div>
        )}
      </div>

      <Composer
        value={input}
        placeholder={hasImages ? 'Thêm yêu cầu cho ảnh (không bắt buộc)...' : `Nhắn cho ${BOT_NAME}...`}
        attachments={attachments}
        processing={processing}
        maxImages={MAX_IMAGES}
        loading={loading}
        notice={notice}
        onChange={onInputChange}
        onSubmit={onSend}
        onPickImages={openPicker}
        onPasteFiles={onAddFiles}
        onRemoveAttachment={onRemoveAttachment}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={e => {
          onAddFiles(Array.from(e.target.files ?? []));
          e.target.value = ''; // cho phép chọn lại đúng file vừa bỏ
        }}
      />

      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-2xl border-2 border-dashed border-violet-400 bg-violet-600/10 backdrop-blur-[1px]">
          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-violet-700 shadow-lg">
            <ImagePlus className="size-4" /> Thả ảnh thực đơn vào đây
          </span>
        </div>
      )}
    </section>
  );
}
