import type { SiteLang } from '../types';
import { normalizeImportedMenus } from '../utils/aiMenuImport';
import { ApiError, apiFetch } from './apiClient';
import { buildPrompt } from './aiAssistantPrompt';
import type { AiChatTurn } from './aiAssistantPrompt';

export type { AiChatTurn };
export { DEFAULT_IMAGE_MESSAGE } from './aiAssistantPrompt';

interface AiChatResult {
  reply: string;
  updates: Record<string, unknown>;
}

/**
 * Trợ lý nội dung AI — prompt được dựng NGAY TRÊN FE (nhúng schema/nội dung hiện
 * tại/lịch sử hội thoại, xem aiAssistantPrompt.ts) rồi gửi qua backend, một proxy
 * Gemini CHUNG dùng lại được cho mọi tính năng AI khác — không cần thêm code
 * backend cho tính năng AI mới. Key Gemini vẫn chỉ nằm ở server (xem
 * BackEnd-WebChoViet/src/ai-proxy) — FE không bao giờ cầm key thật.
 *
 * - Chỉ chữ        → POST /ai-proxy/generate (JSON)
 * - Kèm ảnh (vd ảnh thực đơn) → POST /ai-proxy/generate-with-images (multipart, ảnh đã nén ở FE)
 */
async function callGemini(prompt: string): Promise<string> {
  const result = await apiFetch<{ text: string }>(
    '/ai-proxy/generate',
    { method: 'POST', data: { prompt, json: true } },
    'Trợ lý AI thất bại.',
  );
  return result.text;
}

async function callGeminiWithImages(prompt: string, images: Blob[]): Promise<string> {
  const form = new FormData();
  form.append('prompt', prompt);
  form.append('json', 'true');
  images.forEach((blob, i) => form.append('images', blob, `anh-${i + 1}.jpg`));

  // axios tự set Content-Type multipart + boundary khi nhận FormData (xem uploadService)
  const result = await apiFetch<{ text: string }>(
    '/ai-proxy/generate-with-images',
    { method: 'POST', data: form },
    'Trợ lý AI không đọc được ảnh.',
  );
  return result.text;
}

/**
 * Lỗi đã được viết lại cho người dùng đọc. `retryable`: gửi lại đúng tin nhắn đó có thể thành công
 * (AI quá tải, mạng chập chờn, AI trả sai định dạng) — khung chat dùng để hiện nút "Thử lại", khỏi
 * bắt chủ quán chọn lại ảnh. Lỗi do chính nội dung gửi đi (ảnh quá nặng...) thì gửi lại cũng vậy.
 */
export class AiAssistantError extends Error {
  readonly retryable: boolean;
  constructor(message: string, retryable: boolean) {
    super(message);
    this.name = 'AiAssistantError';
    this.retryable = retryable;
  }
}

/** Lỗi thường gặp → câu tiếng Việt dễ hiểu (thay vì "Too Many Requests"/"Payload Too Large") */
function friendlyError(err: unknown): AiAssistantError {
  if (err instanceof ApiError) {
    if (err.status === 429) return new AiAssistantError('Bạn gửi hơi nhanh — đợi khoảng 1 phút rồi thử lại nhé.', true);
    if (err.status === 413) {
      return new AiAssistantError('Ảnh quá nặng để gửi. Hãy thử ít ảnh hơn hoặc chụp lại nhỏ hơn.', false);
    }
    // 5xx (kể cả 502 do Gemini quá tải, 504/524 do máy chủ chờ AI quá lâu): thông điệp gốc là JSON thô của Gemini
    if (err.status !== undefined && err.status >= 500) {
      return new AiAssistantError('Trợ lý AI đang quá tải hoặc phản hồi chậm. Bạn thử lại sau ít phút nhé.', true);
    }
    // Không có status = chưa tới được máy chủ (mất mạng) → thử lại được; 4xx còn lại là lỗi do nội dung gửi
    return new AiAssistantError(err.message, err.status === undefined);
  }
  return new AiAssistantError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.', true);
}

export async function sendAiAssistantMessage(params: {
  shopName: string;
  lang: SiteLang;
  schema: Record<string, unknown>;
  currentData: Record<string, unknown>;
  message: string;
  history: AiChatTurn[];
  /** Ảnh đính kèm lượt này (đã nén) — có thì AI đọc ảnh rồi đề xuất thực đơn theo ảnh */
  images?: Blob[];
  /** Đề xuất gần nhất chưa áp dụng, để AI chỉnh tiếp */
  pendingProposal?: Record<string, unknown> | null;
  /**
   * Kết quả là thực đơn chủ quán NHẬP (đọc từ ảnh, hoặc chỉnh tiếp đề xuất đọc từ ảnh) → chuẩn hoá món
   * (xem utils/aiMenuImport.ts). Mặc định: có ảnh là true. KHÔNG bật cho sửa chữ thông thường —
   * đánh dấu `_sample: -1` cho món mẫu chưa đổi sẽ làm mất ảnh mẫu của chúng.
   */
  importsMenu?: boolean;
}): Promise<AiChatResult> {
  const images = params.images ?? [];
  const prompt = buildPrompt({ ...params, imageCount: images.length });

  let rawText: string;
  try {
    rawText = images.length > 0 ? await callGeminiWithImages(prompt, images) : await callGemini(prompt);
  } catch (err) {
    throw friendlyError(err);
  }
  const cleanText = rawText.trim().replace(/^```json\s*/i, '').replace(/```$/, '');

  let parsed: { reply?: unknown; updates?: unknown };
  try {
    parsed = JSON.parse(cleanText);
  } catch {
    throw new AiAssistantError('AI trả về dữ liệu không hợp lệ, vui lòng thử lại.', true);
  }

  let updates =
    parsed.updates && typeof parsed.updates === 'object' && !Array.isArray(parsed.updates)
      ? (parsed.updates as Record<string, unknown>)
      : {};
  // Món đọc từ ảnh: bù đủ field theo món mẫu + đánh dấu "món của chủ quán" (xem utils/aiMenuImport.ts)
  if (params.importsMenu ?? images.length > 0) updates = normalizeImportedMenus(updates, params.schema);

  return {
    reply: typeof parsed.reply === 'string' ? parsed.reply : 'Đã xử lý yêu cầu.',
    updates,
  };
}
