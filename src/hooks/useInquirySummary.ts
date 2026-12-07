import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppContext } from '../store/AppContext';
import { fetchInquirySummary, INQUIRY_SUMMARY_EVENT, type InquirySummary } from '../services/inquiryService';

const POLL_MS = 60_000;

/**
 * Số yêu cầu đặt phòng MỚI (Mini ERP) của chủ site — cho badge sidebar Dashboard / thẻ website.
 * Tải lại khi: đổi trang, trang Mini ERP báo vừa đổi trạng thái (INQUIRY_SUMMARY_EVENT),
 * quay lại tab, và mỗi 60 giây khi tab đang mở (để thấy ngay khách mới gửi).
 */
export function useInquirySummary(): InquirySummary | null {
  const { user } = useAppContext();
  const { pathname } = useLocation();
  const [summary, setSummary] = useState<InquirySummary | null>(null);

  useEffect(() => {
    if (!user) {
      setSummary(null);
      return;
    }
    let alive = true;
    const load = () => {
      if (document.visibilityState === 'hidden') return;
      fetchInquirySummary()
        .then(s => { if (alive) setSummary(s); })
        .catch(() => { /* badge phụ — lỗi mạng thì giữ số cũ */ });
    };
    load();
    const timer = window.setInterval(load, POLL_MS);
    window.addEventListener(INQUIRY_SUMMARY_EVENT, load);
    document.addEventListener('visibilitychange', load);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener(INQUIRY_SUMMARY_EVENT, load);
      document.removeEventListener('visibilitychange', load);
    };
  }, [user, pathname]);

  return summary;
}
