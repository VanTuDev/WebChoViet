/** Ảnh đã đính kèm ở 1 tin nhắn (chỉ giữ link xem trước — blob nén nằm ở `Attachment` lúc còn soạn) */
export interface ChatImage {
  id: number;
  name: string;
  previewUrl: string;
}

/** Ảnh đang chờ gửi trong khung soạn tin — đã nén sẵn thành JPEG */
export interface Attachment extends ChatImage {
  blob: Blob;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  /** Ảnh người dùng gửi kèm (chỉ có ở tin của người dùng) */
  images?: ChatImage[];
  updates?: Record<string, unknown>;
  /** `superseded`: đã có đề xuất mới thay cho đề xuất này (cùng sửa 1 mục) — không còn áp dụng được */
  status?: 'pending' | 'applied' | 'dismissed' | 'superseded';
  /** Đề xuất được dựng từ ảnh → xem trước dạng danh sách món, áp dụng thì gỡ ảnh theo vị trí của món cũ */
  fromImages?: boolean;
  error?: boolean;
  /**
   * Chỉ có ở tin báo lỗi gửi lại được (AI quá tải, mất mạng...): giữ nguyên nội dung + ảnh đã nén của
   * lượt vừa lỗi để nút "Thử lại" gửi lại ngay, không bắt chủ quán chọn lại ảnh. Bỏ đi khi đã thử lại.
   */
  retry?: { message: string; images: Attachment[] };
}
