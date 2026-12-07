import { useEffect, useState } from 'react';
import { BOOKING_SECTION_ID } from './BookingRequest';

/**
 * true khi form "Yêu cầu đặt phòng" đang nằm trong màn hình — template dùng để ẩn các thẻ/nút nổi
 * (thẻ giá fixed góc phải, FAB "Đặt phòng" mobile) để chúng không che ô nhập và nút gửi của form.
 */
export function useBookingInView(): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = document.getElementById(BOOKING_SECTION_ID);
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return inView;
}

/** Class ẩn mượt phần tử nổi khi form đang hiện (giữ nguyên layout, chỉ ẩn + bỏ bắt click) */
export const FLOATING_HIDDEN = 'pointer-events-none translate-y-4 opacity-0';
