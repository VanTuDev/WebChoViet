import type { UserPlan } from '../components/shared/PlanBadge';

export interface PlanSiteLimit {
  draft: number;
  published: number;
}

/**
 * Số website tối đa theo gói — draft và published đếm ĐỘC LẬP (không cộng dồn).
 * PHẢI khớp `PLAN_SITE_LIMIT` phía backend (BackEnd-WebChoViet/src/users/schemas/user.schema.ts):
 * backend mới là nơi chặn thật, FE chỉ dùng để hiển thị (Bảng giá, trang Cài đặt).
 */
export const PLAN_SITE_LIMIT: Record<UserPlan, PlanSiteLimit> = {
  free: { draft: 2, published: 1 },
  pro: { draft: 4, published: 1 },
  ultra: { draft: 15, published: 3 },
};
