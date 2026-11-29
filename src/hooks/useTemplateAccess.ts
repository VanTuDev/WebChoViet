import { useCallback, useEffect, useState } from 'react';
import { fetchTemplatePrices, type TemplateAccessInfo, type UserPlan } from '../services/templateBillingService';

export interface EffectiveTemplateAccess {
  /** false trong lúc chưa tải xong bảng giá — UI hiển thị placeholder, không đoán "Miễn phí". */
  ready: boolean;
  /** Giá áp dụng cho gói hiện tại của user xem trang (đã tính giá riêng Pro/Ultra nếu có). */
  price: number;
  /** Giá gốc (gói Free) — dùng để hiển thị giá gạch ngang khi đang được giảm giá. */
  basePrice: number;
  /** true nếu price < basePrice nhờ gói hiện tại của user. */
  isDiscounted: boolean;
  /** Gói cao hơn (user chưa có) mà nếu nâng cấp sẽ được giá tốt hơn giá hiện tại — null nếu không có ưu đãi thêm. */
  upsellPlan: 'pro' | 'ultra' | null;
  upsellPrice: number | null;
}

// Cache module-level — nhiều component (Marketplace, TemplatePreview, PublishModal) cùng cần
// giá template nhưng chỉ nên gọi /templates/prices 1 lần mỗi phiên, không phải 1 lần/component.
// Lỗi mạng → KHÔNG cache, lần mount sau gọi lại.
let cache: Record<string, TemplateAccessInfo> | null = null;
let inflight: Promise<Record<string, TemplateAccessInfo> | null> | null = null;

function loadPrices(): Promise<Record<string, TemplateAccessInfo> | null> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetchTemplatePrices()
      .then(data => { cache = data; return data; })
      .catch(() => null)
      .finally(() => { inflight = null; });
  }
  return inflight;
}

/** Giá hiệu lực cho 1 gói — khớp đúng `resolveEffectivePrice` phía backend (thiếu trong DB = 0đ). */
function priceForPlan(access: TemplateAccessInfo | undefined, plan: UserPlan): number {
  if (!access) return 0;
  if (plan === 'ultra') return access.ultraPrice ?? access.proPrice ?? access.price;
  if (plan === 'pro') return access.proPrice ?? access.price;
  return access.price;
}

/** Hiển thị giá ngắn gọn: "…" khi chưa tải, "Miễn phí" khi 0đ, ngược lại "300.000đ". */
export function formatTemplatePrice(access: Pick<EffectiveTemplateAccess, 'ready' | 'price'>): string {
  if (!access.ready) return '…';
  return access.price === 0 ? 'Miễn phí' : `${access.price.toLocaleString('vi-VN')}đ`;
}

/**
 * Giá template — NGUỒN DUY NHẤT là DB backend (`GET /templates/prices`, admin chỉnh ở
 * AdminTemplatesPage). Không có giá cứng trong FE registry. Template chưa có giá trong DB
 * = miễn phí. Không khoá cứng theo gói — mọi user dùng được mọi template, chỉ khác giá.
 */
export function useTemplateAccess() {
  const [prices, setPrices] = useState<Record<string, TemplateAccessInfo> | null>(cache);
  const ready = prices !== null;

  useEffect(() => {
    let cancelled = false;
    loadPrices().then(data => { if (!cancelled && data) setPrices(data); });
    return () => { cancelled = true; };
  }, []);

  /** Giá gói Free của template — dùng để lọc/sắp xếp/hiển thị ở danh sách (0 nếu chưa tải). */
  const getBasePrice = useCallback(
    (templateId: string): number => prices?.[templateId]?.price ?? 0,
    [prices],
  );

  function getEffectiveAccess(templateId: string, userPlan: UserPlan = 'free'): EffectiveTemplateAccess {
    const access = prices?.[templateId];
    const basePrice = access?.price ?? 0;
    const price = priceForPlan(access, userPlan);

    let upsellPlan: 'pro' | 'ultra' | null = null;
    let upsellPrice: number | null = null;
    if (access && userPlan !== 'ultra') {
      if (userPlan === 'free') {
        const proCandidate = access.proPrice ?? basePrice;
        const ultraCandidate = access.ultraPrice ?? access.proPrice ?? basePrice;
        if (proCandidate < price) { upsellPlan = 'pro'; upsellPrice = proCandidate; }
        else if (ultraCandidate < price) { upsellPlan = 'ultra'; upsellPrice = ultraCandidate; }
      } else if (userPlan === 'pro') {
        const ultraCandidate = access.ultraPrice ?? access.proPrice ?? basePrice;
        if (ultraCandidate < price) { upsellPlan = 'ultra'; upsellPrice = ultraCandidate; }
      }
    }

    return { ready, price, basePrice, isDiscounted: price < basePrice, upsellPlan, upsellPrice };
  }

  return { ready, getBasePrice, getEffectiveAccess };
}
