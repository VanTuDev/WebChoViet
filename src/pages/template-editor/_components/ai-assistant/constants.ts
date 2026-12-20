export const BUTTON_SIZE = 56;
/** px — chiều cao nhãn "BOT MiniGOWEB" nằm ngay dưới nút tròn (tính cả khoảng cách) */
export const BUTTON_LABEL_HEIGHT = 22;
/** px — nhãn rộng hơn nút tròn, mỗi bên lòi ra ~ chừng này → dùng khi giới hạn kéo trong màn hình */
export const BUTTON_LABEL_OVERHANG = 22;
export const PANEL_WIDTH = 380;
export const PANEL_HEIGHT = 540;
/** px — vượt ngưỡng này mới coi là kéo nút, không phải click để mở/đóng panel */
export const DRAG_THRESHOLD = 5;

/** Tên hiển thị của trợ lý AI trong trình chỉnh sửa template */
export const BOT_NAME = 'BOT MiniGOWEB';
/** Logo VNGOWEB (bản icon nhỏ, đã có sẵn ở public/ — cùng file Wordmark dùng) */
export const BOT_LOGO_SRC = '/logo-icon.webp?v=2';

/** Số ảnh tối đa mỗi lượt gửi (vd 1 thực đơn nhiều trang) — backend ai-proxy giới hạn cùng con số */
export const MAX_IMAGES = 6;
/** Sau chừng này giây chưa có kết quả thì đổi câu chờ cho người dùng khỏi tưởng bị treo */
export const SLOW_REPLY_SECONDS = 20;
