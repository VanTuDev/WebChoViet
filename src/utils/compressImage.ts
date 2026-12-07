/**
 * Thu nhỏ ảnh chụp điện thoại (thường 4–12MB) trước khi tải lên — giữ đủ nét để đọc chữ trên
 * giấy tờ (cạnh dài 2400px, JPEG 0.88). Ảnh đã nhỏ hoặc file không phải ảnh (PDF) giữ nguyên.
 * `createImageBitmap(..., { imageOrientation: 'from-image' })` xoay đúng theo EXIF.
 */
export async function compressImageFile(file: File, maxSide = 2400, quality = 0.88): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 1.5 * 1024 * 1024) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], name, { type: 'image/jpeg', lastModified: Date.now() });
  } catch {
    return file; // trình duyệt không giải mã được (vd HEIC trên desktop) → gửi nguyên bản, backend tự kiểm tra
  }
}
