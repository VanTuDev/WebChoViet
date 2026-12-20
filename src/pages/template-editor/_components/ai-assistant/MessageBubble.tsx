import { Check, RotateCw } from 'lucide-react';
import { findMenuLists, omitMenuLists } from '../../../../utils/aiMenuImport';
import type { ChatMessage } from './types';
import DiffPreview from './DiffPreview';
import MenuImportPreview from './MenuImportPreview';
import { flattenChanges } from './diffUtils';

interface Props {
  message: ChatMessage;
  currentData: Record<string, unknown>;
  /** Tin báo lỗi gửi lại được VÀ đang là tin cuối (thử lại 1 lượt cũ sẽ làm lộn thứ tự hội thoại) */
  canRetry: boolean;
  onApply: (msgId: number) => void;
  onDismiss: (msgId: number) => void;
  onRetry: (msgId: number) => void;
}

export default function MessageBubble({ message: m, currentData, canRetry, onApply, onDismiss, onRetry }: Props) {
  const isUser = m.role === 'user';
  const pending = !!m.updates && m.status === 'pending';

  // Đề xuất dựng từ ảnh thực đơn: danh sách món xem trước riêng (đủ mọi món), phần còn lại
  // (tên nhóm, tiêu đề...) đi qua bản xem trước thay đổi thông thường.
  const menuLists = pending && m.fromImages && m.updates ? findMenuLists(m.updates) : [];
  const otherUpdates = menuLists.length > 0 && m.updates ? omitMenuLists(m.updates) : m.updates;
  const showDiff = !!otherUpdates && flattenChanges(otherUpdates, currentData).length > 0;

  return (
    <li className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
          isUser
            ? 'rounded-br-md bg-violet-600 text-white'
            : m.error
            ? 'rounded-bl-md border border-red-200 bg-red-50 text-red-600'
            : 'rounded-bl-md border border-violet-100 bg-violet-50 text-gray-700'
        }`}
      >
        {m.images && m.images.length > 0 && (
          <ul className="mb-1.5 flex flex-wrap justify-end gap-1.5" aria-label="Ảnh đã gửi">
            {m.images.map(img => (
              <li key={img.id}>
                <a href={img.previewUrl} target="_blank" rel="noreferrer" title="Mở ảnh trong tab mới">
                  <img
                    src={img.previewUrl}
                    alt={`Ảnh đã gửi: ${img.name}`}
                    width={64}
                    height={64}
                    className="size-16 rounded-lg object-cover ring-1 ring-white/30"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}

        <p className="whitespace-pre-line">{m.content}</p>

        {canRetry && (
          <button
            type="button"
            onClick={() => onRetry(m.id)}
            className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-red-600 ring-1 ring-red-200 transition-colors hover:bg-red-100"
          >
            <RotateCw className="size-3" strokeWidth={2.5} /> Thử lại
            {m.retry && m.retry.images.length > 0 && ` (giữ ${m.retry.images.length} ảnh)`}
          </button>
        )}

        {pending && m.updates && (
          <>
            {menuLists.length > 0 && <MenuImportPreview lists={menuLists} />}
            {showDiff && otherUpdates && <DiffPreview updates={otherUpdates} current={currentData} />}
            {/* Hàng nút GHIM ở đáy khung chat: đề xuất dài (36 món...) cao hơn khung thì nút Áp dụng vẫn luôn
                bấm được, không bắt người dùng đi tìm. Đề xuất ngắn thì nằm yên ngay dưới nội dung. */}
            <div className="sticky -bottom-3 z-10 -mb-2 mt-1 bg-violet-50 pb-2 pt-1.5">
              {menuLists.length > 0 && (
                <p className="mb-1.5 text-[10px] leading-snug text-violet-700/80">
                  Áp dụng sẽ thay toàn bộ thực đơn hiện tại, gồm cả ảnh món đã tải lên trước đó.
                </p>
              )}
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onApply(m.id)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-violet-600 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-violet-700"
                >
                  <Check className="size-3" strokeWidth={3} /> Áp dụng
                </button>
                <button
                  type="button"
                  onClick={() => onDismiss(m.id)}
                  className="flex-1 rounded-lg bg-gray-100 py-1.5 text-[11px] font-bold text-gray-500 transition-colors hover:bg-gray-200"
                >
                  Bỏ qua
                </button>
              </div>
            </div>
          </>
        )}

        {m.status === 'applied' && (
          <p className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-emerald-600">
            <Check className="size-3" strokeWidth={3} /> Đã áp dụng
          </p>
        )}
        {m.status === 'dismissed' && <p className="mt-1.5 text-[10px] font-bold text-gray-400">Đã bỏ qua</p>}
        {m.status === 'superseded' && (
          <p className="mt-1.5 text-[10px] font-bold text-gray-400">Đã được thay bằng đề xuất mới bên dưới</p>
        )}
      </div>
    </li>
  );
}
