// Billing service — gọi các endpoint /billing/* của backend (JWT bắt buộc, xem
// BackEnd-WebChoViet/src/billing). Response backend đã bọc chuẩn { success, data }.
import { apiFetch } from './apiClient';

export type PaidPlanId = 'pro' | 'ultra';
/** Chỉ bán gói năm — 'monthly' chỉ còn ở subscription/đơn cũ trước khi bỏ gói tháng */
export type BillingCycle = 'yearly' | 'monthly';
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'refunded';

/** 1 giao dịch mua/gia hạn gói — GET /billing/me/payments (khớp Payment schema backend) */
export interface PaymentRecord {
  _id: string;
  plan: PaidPlanId;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  status: PaymentStatus;
  orderCode: number;
  paidAt?: string;
  createdAt: string;
}

export interface MySubscription {
  plan: 'free' | PaidPlanId;
  billingCycle: BillingCycle | null;
  status: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** Gói đã từng thanh toán thành công → mua lại/gia hạn tính giá "từ năm 2". Optional: BE cũ chưa trả field này */
  purchasedPlans?: PaidPlanId[];
}

interface CheckoutResult {
  checkoutUrl: string;
  orderCode: number;
}

export interface CheckoutStatus {
  orderCode: number;
  status: PaymentStatus;
  plan: PaidPlanId;
  billingCycle: BillingCycle;
  amount: number;
  note?: string;
}

/** Giá 1 năm của gói trả phí — lưu trong DB backend (collection `planprices`), admin chỉnh được. */
export interface PlanPrice {
  firstYear: number;
  renewal: number;
  /** Giá gốc chỉ để gạch ngang trưng bày — null = không hiển thị */
  listPrice: number | null;
}

/** GET /billing/plans — public. Gói chưa cấu hình giá sẽ không có trong response. */
export function fetchPlanPrices(): Promise<Partial<Record<PaidPlanId, PlanPrice>>> {
  return apiFetch<Partial<Record<PaidPlanId, PlanPrice>>>('/billing/plans');
}

export function fetchMySubscription(): Promise<MySubscription> {
  return apiFetch<MySubscription>('/billing/me');
}

/** Lịch sử giao dịch gói của user đang đăng nhập — mới nhất trước */
export function fetchMyPayments(): Promise<PaymentRecord[]> {
  return apiFetch<PaymentRecord[]>('/billing/me/payments');
}

/** Tạo đơn thanh toán 1 năm — BE tự tính giá năm đầu hay giá gia hạn */
export function createCheckout(plan: PaidPlanId): Promise<CheckoutResult> {
  return apiFetch<CheckoutResult>('/billing/checkout', {
    method: 'POST',
    data: { plan },
  });
}

export function fetchCheckoutStatus(orderCode: number): Promise<CheckoutStatus> {
  return apiFetch<CheckoutStatus>(`/billing/checkout/${orderCode}`);
}

/** Hủy tự động gia hạn — vẫn dùng gói tới hết kỳ đã trả. */
export function cancelSubscription(): Promise<MySubscription> {
  return apiFetch<MySubscription>('/billing/cancel', { method: 'PATCH' });
}

/** Khôi phục gia hạn trước khi hết kỳ — hủy thao tác cancelSubscription trước đó. */
export function reactivateSubscription(): Promise<MySubscription> {
  return apiFetch<MySubscription>('/billing/reactivate', { method: 'PATCH' });
}
