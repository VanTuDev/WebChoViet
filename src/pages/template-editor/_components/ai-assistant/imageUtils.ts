/**
 * Chuẩn bị ảnh để gửi cho AI đọc: giải mã → (xoay đúng chiều theo EXIF) → thu nhỏ → nén JPEG.
 *
 * Vì sao luôn vẽ lại qua canvas thay vì gửi file gốc:
 * - Ảnh chụp điện thoại thường nặng 3–8MB; thực đơn chỉ cần đủ nét để đọc chữ (~3,5 triệu điểm ảnh).
 * - File gốc có thể mang cờ xoay EXIF mà Gemini không áp dụng → menu bị đọc nghiêng 90°.
 *   Vẽ qua canvas "nướng" đúng chiều vào điểm ảnh luôn.
 * - PNG trong suốt / ảnh định dạng lạ (WebP, AVIF) đều quy về JPEG nền trắng mà backend nhận.
 */

/** Cạnh dài tối đa — đủ cho cả ảnh chụp màn hình dài (menu cuộn) nhưng vẫn có trần */
const MAX_LONG_EDGE = 4096;
/** Tổng điểm ảnh tối đa (~1900×1900): thực đơn nhỏ chữ vẫn đọc được, request không quá nặng */
const MAX_PIXELS = 3_500_000;
/** Cố gắng nén xuống dưới mức này; vượt thì giảm chất lượng + kích thước dần (tối đa 3 lần) */
const TARGET_BYTES = 1_200_000;
/**
 * Trần cứng trước khi từ chối. 6 ảnh × 2,3MB ≈ 13,8MB nằm gọn trong trần 14MB/request của backend
 * (backend lại chịu trần ~20MB của Gemini). Thực tế gần như không chạm: 4 lần thử ở trên đưa
 * hầu hết ảnh về ~1MB, kể cả ảnh nhiều nhiễu.
 */
const HARD_MAX_BYTES = 2_300_000;

export interface PreparedImage {
  name: string;
  blob: Blob;
  previewUrl: string;
}

interface Decoded {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

async function decode(file: File): Promise<Decoded> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bmp, width: bmp.width, height: bmp.height, release: () => bmp.close() };
    } catch {
      // Trình duyệt cũ / định dạng createImageBitmap không đọc được → thử đường <img> bên dưới
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, release: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

function drawToJpeg(source: CanvasImageSource, width: number, height: number, quality: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
  ctx.fillStyle = '#ffffff'; // PNG trong suốt → nền trắng (JPEG không có kênh alpha)
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Không nén được ảnh.'))), 'image/jpeg', quality);
  });
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  const img = await decode(file);
  try {
    if (!img.width || !img.height) throw new Error('Ảnh không có kích thước.');

    let scale = Math.min(1, MAX_LONG_EDGE / Math.max(img.width, img.height), Math.sqrt(MAX_PIXELS / (img.width * img.height)));
    let quality = 0.85;
    let blob: Blob;
    for (let attempt = 0; ; attempt++) {
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      blob = await drawToJpeg(img.source, width, height, quality);
      if (blob.size <= TARGET_BYTES || attempt >= 3) break;
      quality = Math.max(0.6, quality - 0.08);
      scale *= 0.85;
    }
    if (blob.size > HARD_MAX_BYTES) throw new Error('Ảnh quá nặng.');

    return { name: file.name || 'anh.jpg', blob, previewUrl: URL.createObjectURL(blob) };
  } finally {
    img.release();
  }
}
