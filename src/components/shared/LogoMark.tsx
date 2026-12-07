/**
 * Biểu tượng logo VNGOWEB (ghim vị trí lồng chữ W) đứng riêng, không kèm chữ — dùng làm "avatar" của
 * trợ lý hướng dẫn / chatbot thay cho icon robot chung chung. Cỡ chỉnh bằng class chiều cao (h-*),
 * chiều rộng tự theo tỉ lệ ảnh. `inverted` = bản trắng 1 màu cho nền màu đậm.
 */
export default function LogoMark({ className = 'h-6', inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <img
      src="/logo-icon.webp?v=2"
      alt=""
      aria-hidden="true"
      width={199}
      height={144}
      draggable={false}
      className={`w-auto select-none ${inverted ? 'brightness-0 invert' : ''} ${className}`}
    />
  );
}
