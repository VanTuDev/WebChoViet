import { useEffect, useRef, useState } from 'react';
import { AiAssistantError, DEFAULT_IMAGE_MESSAGE, sendAiAssistantMessage } from '../../../services/aiAssistantService';
import type { AiChatTurn } from '../../../services/aiAssistantService';
import { findMenuLists } from '../../../utils/aiMenuImport';
import type { AiApplyOptions } from '../../../utils/aiMenuImport';
import type { SiteLang } from '../../../types';
import {
  BUTTON_SIZE, BUTTON_LABEL_HEIGHT, PANEL_WIDTH, PANEL_HEIGHT, MAX_IMAGES, SLOW_REPLY_SECONDS,
} from './ai-assistant/constants';
import type { Attachment, ChatMessage } from './ai-assistant/types';
import { prepareImage } from './ai-assistant/imageUtils';
import FloatingButton from './ai-assistant/FloatingButton';
import ChatPanel from './ai-assistant/ChatPanel';

interface Props {
  shopName: string;
  /** Ngôn ngữ của tab nội dung đang sửa — AI viết tên món/mô tả bằng ngôn ngữ này */
  lang: SiteLang;
  schema: Record<string, unknown>;
  currentData: Record<string, unknown>;
  onApply: (updates: Record<string, unknown>, options?: AiApplyOptions) => void;
}

/**
 * Trợ lý AI dạng chat nổi (kéo được đi khắp màn hình) — chỉ lo state/luồng dữ
 * liệu ở đây; UI được chia nhỏ trong thư mục `ai-assistant/` (nút nổi, panel
 * chat, khung soạn tin có nút "+" thêm ảnh, từng bong bóng tin nhắn, bản xem trước).
 *
 * Gửi ảnh thực đơn: người dùng thêm ảnh (nút +, kéo thả, dán) → ảnh được nén ngay trên máy →
 * gửi kèm tin nhắn → AI đọc ảnh và đề xuất thực đơn mới → người dùng đối chiếu bản xem trước
 * rồi mới bấm Áp dụng (không tự ghi đè).
 */
export default function AiAssistantWidget({ shopName, lang, schema, currentData, onApply }: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [processing, setProcessing] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [sendingImages, setSendingImages] = useState(false);
  const [slow, setSlow] = useState(false);
  const nextId = useRef(1);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Mọi link xem trước đã tạo (ảnh đang soạn + ảnh trong tin nhắn) — thu hồi hết khi đóng editor
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, []);

  // Thông báo nhỏ (quá số ảnh, file lỗi...) tự tắt sau vài giây
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Kích thước panel co lại trên màn hình nhỏ (điện thoại) thay vì tràn ra ngoài
  const panelWidth = Math.min(PANEL_WIDTH, window.innerWidth - 16);
  const panelHeight = Math.min(PANEL_HEIGHT, window.innerHeight - 16);

  const buttonLeft = pos?.left ?? window.innerWidth - BUTTON_SIZE - 24;
  const buttonTop = pos?.top ?? window.innerHeight - BUTTON_SIZE - BUTTON_LABEL_HEIGHT - 24;

  // Panel bám theo nút, tự lật lên/xuống để không tràn ra ngoài màn hình (khi lật xuống
  // phải tránh cả nhãn tên bot nằm dưới nút)
  const panelLeft = Math.max(8, Math.min(buttonLeft, window.innerWidth - panelWidth - 8));
  const panelTop =
    buttonTop - panelHeight - 8 > 8
      ? buttonTop - panelHeight - 8
      : Math.min(buttonTop + BUTTON_SIZE + BUTTON_LABEL_HEIGHT + 8, window.innerHeight - panelHeight - 8);

  const handleAddFiles = async (picked: File[]) => {
    if (picked.length === 0) return;
    const images = picked.filter(f => f.type.startsWith('image/'));
    if (images.length === 0) {
      setNotice('Chỉ gửi được file ảnh (JPG, PNG, WebP).');
      return;
    }
    const room = MAX_IMAGES - attachments.length - processing;
    if (room <= 0) {
      setNotice(`Mỗi lần gửi tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }
    const accepted = images.slice(0, room);
    if (images.length > room) setNotice(`Mỗi lần gửi tối đa ${MAX_IMAGES} ảnh — mình đã lấy ${room} ảnh đầu tiên.`);
    else if (images.length < picked.length) setNotice('Một số file không phải ảnh nên đã được bỏ qua.');
    else setNotice(null);

    setProcessing(n => n + accepted.length);
    // allSettled-kiểu: 1 ảnh lỗi (định dạng lạ, hỏng) không làm mất cả lô; giữ đúng thứ tự đã chọn
    const results = await Promise.all(accepted.map(file => prepareImage(file).catch(() => null)));
    setProcessing(n => n - accepted.length);

    const ready: Attachment[] = [];
    for (const r of results) {
      if (!r) continue;
      objectUrls.current.add(r.previewUrl);
      ready.push({ id: nextId.current++, name: r.name, blob: r.blob, previewUrl: r.previewUrl });
    }
    setAttachments(prev => [...prev, ...ready].slice(0, MAX_IMAGES));

    const failed = accepted.length - ready.length;
    if (failed > 0) {
      setNotice(
        failed === accepted.length
          ? 'Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG khác.'
          : `${failed} ảnh không đọc được nên đã bỏ qua.`,
      );
    }
  };

  const handleRemoveAttachment = (id: number) => {
    const target = attachments.find(a => a.id === id);
    if (target) {
      URL.revokeObjectURL(target.previewUrl);
      objectUrls.current.delete(target.previewUrl);
    }
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  /**
   * Gửi 1 lượt cho AI rồi thêm câu trả lời (hoặc tin báo lỗi) vào hội thoại. `before` = các tin đứng TRƯỚC
   * lượt này (lịch sử + đề xuất đang chờ lấy từ đây) — tin của chính lượt này đã/đang được thêm riêng.
   */
  const runRequest = async (message: string, sentImages: Attachment[], before: ChatMessage[]) => {
    setNotice(null);
    setLoading(true);
    setSendingImages(sentImages.length > 0);
    setSlow(false);
    slowTimer.current = setTimeout(() => setSlow(true), SLOW_REPLY_SECONDS * 1000);

    try {
      // Tin báo lỗi chỉ là thông báo cho người dùng, không phải lời AI — đừng đưa vào lịch sử
      const history: AiChatTurn[] = before
        .filter(m => !m.error)
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content, imageCount: m.images?.length }));
      // Đề xuất gần nhất chưa áp dụng → AI chỉnh tiếp trên đó (vd "giá món X là 59k") thay vì làm lại từ đầu
      const pending = [...before].reverse().find(m => m.role === 'assistant' && m.status === 'pending' && m.updates);

      const result = await sendAiAssistantMessage({
        shopName,
        lang,
        schema,
        currentData,
        message,
        history,
        images: sentImages.map(a => a.blob),
        pendingProposal: pending?.updates ?? null,
        // Đang chỉnh tiếp 1 thực đơn đọc từ ảnh thì cũng chuẩn hoá lại như lúc đọc ảnh
        importsMenu: sentImages.length > 0 || !!pending?.fromImages,
      });

      const hasUpdates = Object.keys(result.updates).length > 0;
      const touched = new Set(Object.keys(result.updates));
      const botId = nextId.current++;
      setMessages(prev => {
        // Đề xuất cũ chưa áp dụng mà sửa CÙNG mục với đề xuất mới → không còn nên áp dụng (tránh ghi đè ngược)
        const superseded = hasUpdates
          ? prev.filter(m => m.status === 'pending' && m.updates && Object.keys(m.updates).some(k => touched.has(k)))
          : [];
        const fromImages = hasUpdates && (sentImages.length > 0 || superseded.some(m => m.fromImages));
        return [
          ...prev.map(m => (superseded.includes(m) ? { ...m, status: 'superseded' as const } : m)),
          {
            id: botId,
            role: 'assistant' as const,
            content: result.reply,
            updates: hasUpdates ? result.updates : undefined,
            status: hasUpdates ? ('pending' as const) : undefined,
            fromImages: fromImages || undefined,
          },
        ];
      });
    } catch (e) {
      const retryable = !(e instanceof AiAssistantError) || e.retryable;
      setMessages(prev => [
        ...prev,
        {
          id: nextId.current++,
          role: 'assistant',
          content: e instanceof Error ? e.message : 'Có lỗi xảy ra, vui lòng thử lại.',
          error: true,
          retry: retryable ? { message, images: sentImages } : undefined,
        },
      ]);
    } finally {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setLoading(false);
      setSlow(false);
    }
  };

  const handleSend = async () => {
    const typed = input.trim();
    if (loading || processing > 0 || (!typed && attachments.length === 0)) return;

    const sentImages = attachments;
    // Chỉ gửi ảnh, không gõ gì → hiểu là "đọc thực đơn trong ảnh này"
    const message = typed || DEFAULT_IMAGE_MESSAGE;

    setInput('');
    setAttachments([]); // ảnh chuyển sang tin nhắn — link xem trước vẫn sống, thu hồi khi đóng editor
    setMessages(prev => [
      ...prev,
      {
        id: nextId.current++,
        role: 'user',
        content: message,
        images: sentImages.length > 0 ? sentImages.map(({ id, name, previewUrl }) => ({ id, name, previewUrl })) : undefined,
      },
    ]);
    await runRequest(message, sentImages, messages);
  };

  /** "Thử lại" ở tin báo lỗi cuối: gửi lại đúng nội dung + ảnh của lượt vừa lỗi, không thêm tin người dùng mới */
  const handleRetry = async (errorId: number) => {
    const at = messages.findIndex(m => m.id === errorId);
    const failed = messages[at];
    if (loading || !failed?.retry || at !== messages.length - 1) return;

    const { message, images } = failed.retry;
    setMessages(prev => prev.filter(m => m.id !== errorId));
    // messages[at - 1] là tin của người dùng vừa lỗi (đã nằm sẵn trong hội thoại) → lịch sử chỉ gồm các tin trước nó
    await runRequest(message, images, messages.slice(0, Math.max(at - 1, 0)));
  };

  const handleApply = (msgId: number) => {
    const m = messages.find(x => x.id === msgId);
    if (!m?.updates) return;
    // Thực đơn đọc từ ảnh thay hẳn danh sách món → editor gỡ ảnh theo vị trí của các món cũ
    const lists = m.fromImages ? findMenuLists(m.updates) : [];
    onApply(m.updates, lists.length > 0 ? { replacedMenuPaths: lists.map(l => l.path) } : undefined);
    setMessages(prev => prev.map(x => (x.id === msgId ? { ...x, status: 'applied' } : x)));
  };

  const handleDismiss = (msgId: number) => {
    setMessages(prev => prev.map(m => (m.id === msgId ? { ...m, status: 'dismissed' } : m)));
  };

  const loadingLabel = sendingImages
    ? slow
      ? 'Ảnh nhiều chữ nên hơi lâu — mình vẫn đang đọc, bạn đợi thêm chút nhé...'
      : 'Đang đọc ảnh thực đơn...'
    : slow
    ? 'AI đang bận, mình vẫn đang xử lý...'
    : 'Đang suy nghĩ...';

  return (
    <>
      <FloatingButton left={buttonLeft} top={buttonTop} onDrag={setPos} onClick={() => setOpen(o => !o)} />
      {open && (
        <ChatPanel
          left={panelLeft}
          top={panelTop}
          width={panelWidth}
          height={panelHeight}
          messages={messages}
          currentData={currentData}
          input={input}
          loading={loading}
          loadingLabel={loadingLabel}
          attachments={attachments}
          processing={processing}
          notice={notice}
          onInputChange={setInput}
          onSend={handleSend}
          onApply={handleApply}
          onDismiss={handleDismiss}
          onRetry={handleRetry}
          onClose={() => setOpen(false)}
          onAddFiles={handleAddFiles}
          onRemoveAttachment={handleRemoveAttachment}
        />
      )}
    </>
  );
}
