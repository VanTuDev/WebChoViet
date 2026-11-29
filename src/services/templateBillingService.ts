// Template billing service — gọi các endpoint /templates/* của backend, song song hoàn toàn
// với billingService.ts (subscription). Xem BackEnd-WebChoViet/src/templates.
import { apiFetch } from './apiClient';

export type UserPlan = 'free' | 'pro' | 'ultra';

export interface TemplateAccessInfo {
  /** Giá gốc — áp dụng cho gói Free (và Pro/Ultra nếu không có override riêng bên dưới). */
  price: number;
  /** Giá riêng cho gói Pro — null = dùng `price`. 0 = miễn phí khi có gói Pro. */
  proPrice: number | null;
  /** Giá riêng cho gói Ultra — null = dùng `proPrice` rồi tới `price`. 0 = miễn phí khi có gói Ultra. */
  ultraPrice: number | null;
}

interface TemplateCheckoutResult {
  checkoutUrl: string;
  orderCode: number;
}

export type TemplatePurchaseStatus = 'pending' | 'success' | 'failed';

export interface TemplateCheckoutStatus {
  orderCode: number;
  status: TemplatePurchaseStatus;
  templateId: string;
  siteId: string;
  amount: number;
  note?: string;
}

/** Giá template theo gói lưu trong DB — key là templateId. Template không có trong response = miễn phí. */
export function fetchTemplatePrices(): Promise<Record<string, TemplateAccessInfo>> {
  return apiFetch<Record<string, TemplateAccessInfo>>('/templates/prices');
}

export function createTemplateCheckout(
  templateId: string,
  siteId: string,
): Promise<TemplateCheckoutResult> {
  // Số tiền do backend tự tính từ DB — client không gửi giá.
  return apiFetch<TemplateCheckoutResult>(`/templates/${templateId}/checkout`, {
    method: 'POST',
    data: { siteId },
  });
}

export function fetchTemplateCheckoutStatus(orderCode: number): Promise<TemplateCheckoutStatus> {
  return apiFetch<TemplateCheckoutStatus>(`/templates/checkout/${orderCode}`);
}
