// ─── Thông tin liên hệ & pháp lý dùng chung — sửa 1 chỗ, áp dụng toàn bộ footer + trang chính sách ───

export const CONTACT_PHONE = '0347 868 656';
export const CONTACT_PHONE_RAW = '0347868656';
/** Email chính thức theo tên miền (hộp thư Hostinger) — cũng là địa chỉ gửi mail giao dịch của backend */
export const CONTACT_EMAIL = 'contact@vngoweb.com';
/** Email phụ (Gmail cá nhân người sáng lập) — hiển thị kèm email chính */
export const CONTACT_EMAIL_SECONDARY = 'vantu.software@gmail.com';
/** Cả 2 email theo thứ tự ưu tiên — dùng khi cần render danh sách liên hệ */
export const CONTACT_EMAILS = [CONTACT_EMAIL, CONTACT_EMAIL_SECONDARY] as const;
export const DOMAIN = 'vngoweb.com';
export const BRAND_NAME = 'VNGOWEB';
export const FOUNDER_NAME = 'Nguyễn Văn Tú';
export const FOUNDER_SCHOOL = 'Đại học FPT Đà Nẵng';
export const FOUNDER_FACEBOOK = 'https://www.facebook.com/vantu1602/';
export const FOUNDER_ZALO = 'https://zalo.me/0399604816';

// Trang mạng xã hội CHÍNH THỨC của VNGOWEB (khác FOUNDER_FACEBOOK — đó là Facebook cá nhân người sáng lập)
export const SOCIAL_FACEBOOK = 'https://www.facebook.com/share/18XS1QBz7w/?mibextid=wwXIfr';
export const SOCIAL_TIKTOK = 'https://www.tiktok.com/@vngoweb.official';
