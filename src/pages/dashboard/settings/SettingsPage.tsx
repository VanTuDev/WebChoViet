import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Info, Lock, ReceiptText, UserRound } from 'lucide-react';
import { useAppContext } from '../../../store/AppContext';
import { ROUTES } from '../../../config/routes';
import PlanBadge, { type UserPlan } from '../../../components/shared/PlanBadge';
import { PLAN_SITE_LIMIT } from '../../../constants/planLimits';
import {
  fetchMySubscription, fetchMyPayments,
  type MySubscription, type PaymentRecord, type PaymentStatus,
} from '../../../services/billingService';

const PLAN_NAME: Record<UserPlan, string> = {
  free: 'Khởi Nghiệp (Miễn phí)',
  pro: 'Kinh Doanh WebPro',
  ultra: 'Thương Hiệu Ultra',
};

const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; className: string }> = {
  success:  { label: 'Thành công',      className: 'bg-emerald-50 text-emerald-700' },
  pending:  { label: 'Chờ thanh toán',  className: 'bg-amber-50 text-amber-700' },
  failed:   { label: 'Thất bại / huỷ',  className: 'bg-rose-50 text-rose-700' },
  refunded: { label: 'Đã hoàn tiền',    className: 'bg-slate-100 text-slate-600' },
};

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN');
const formatVnd = (amount: number) => `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;

const cardClass = 'bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5';
const h2Class = 'text-lg font-bold font-display text-gray-900';

/** 1 dòng hạn mức: "Website đã xuất bản 1 / 3" + thanh tiến độ */
function UsageRow({ label, used, limit, unlimited }: { label: string; used: number; limit: number; unlimited: boolean }) {
  const full = !unlimited && used >= limit;
  const percent = unlimited ? 0 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));
  return (
    <li className="space-y-1.5">
      <p className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-gray-600">{label}</span>
        <span className={`font-semibold tabular-nums ${full ? 'text-rose-600' : 'text-gray-900'}`}>
          {unlimited ? `${used} / Không giới hạn` : `${used} / ${limit}`}
        </span>
      </p>
      {!unlimited && (
        <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden" aria-hidden>
          <div className={`h-full rounded-full ${full ? 'bg-rose-500' : 'bg-primary'}`} style={{ width: `${percent}%` }} />
        </div>
      )}
    </li>
  );
}

export default function SettingsPage() {
  const { user, siteConfigs, siteConfigsLoaded } = useAppContext();
  const [subscription, setSubscription] = useState<MySubscription | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[] | null>(null);
  const [paymentsError, setPaymentsError] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchMySubscription()
      .then(sub => { if (!ignore) setSubscription(sub); })
      .catch(() => { /* thiếu ngày hết hạn không chặn trang — gói vẫn lấy từ user.plan */ });
    fetchMyPayments()
      .then(list => { if (!ignore) setPayments(list); })
      .catch(() => { if (!ignore) setPaymentsError(true); });
    return () => { ignore = true; };
  }, []);

  // Route đã bọc RequireAuth — chỉ phòng trường hợp phiên vừa hết hạn giữa chừng
  if (!user) return null;

  // user.plan là gói ĐANG có hiệu lực (backend hạ về free khi hết hạn); subscription chỉ bổ sung ngày.
  const plan: UserPlan = user.plan;
  const limits = PLAN_SITE_LIMIT[plan];
  const unlimited = !!user.hasUnlimitedAccess;
  const publishedCount = siteConfigs.filter(s => s.status === 'published' && !s.planLocked).length;
  const draftCount = siteConfigs.filter(s => s.status === 'draft').length;
  const lockedCount = siteConfigs.filter(s => s.planLocked).length;
  const activeSub = subscription && subscription.plan !== 'free' && subscription.status === 'active' && subscription.currentPeriodEnd
    ? subscription
    : null;

  return (
    <div className="py-6 md:py-8 px-4 sm:px-6 xl:px-10 w-full max-w-3xl space-y-6">
      <Helmet>
        <title>Cài đặt tài khoản | vngoweb</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <header>
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Tài khoản</p>
        <h1 className="text-2xl font-bold font-display text-gray-900">Cài đặt tài khoản</h1>
        <p className="mt-1 text-sm text-gray-500">
          Thông tin đăng nhập, gói dịch vụ bạn đang dùng và lịch sử thanh toán.
        </p>
      </header>

      {/* ── Thông tin đăng nhập ── */}
      <section aria-labelledby="settings-account-heading" className={cardClass}>
        <h2 id="settings-account-heading" className={h2Class}>Thông tin đăng nhập</h2>
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={`Ảnh đại diện của ${user.name}`}
              width={64}
              height={64}
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-full object-cover ring-2 ring-gray-100 shrink-0"
            />
          ) : (
            <span className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0" aria-hidden>
              <UserRound className="h-7 w-7" />
            </span>
          )}
          <dl className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm min-w-0 flex-1">
            <dt className="text-gray-500">Họ tên</dt>
            <dd className="font-semibold text-gray-900 break-words">{user.name}</dd>
            <dt className="text-gray-500">Email</dt>
            <dd className="font-semibold text-gray-900 break-all">{user.email}</dd>
            <dt className="text-gray-500">Đăng nhập bằng</dt>
            <dd className="text-gray-900">Tài khoản Google</dd>
            {user.createdAt && (
              <>
                <dt className="text-gray-500">Tham gia từ</dt>
                <dd className="text-gray-900"><time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time></dd>
              </>
            )}
          </dl>
        </div>
        <p className="flex gap-2 rounded-2xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-500">
          <Info aria-hidden className="h-4 w-4 shrink-0 text-gray-400" />
          <span>
            Tên và ảnh đại diện tự cập nhật theo tài khoản Google mỗi lần bạn đăng nhập. Email là định danh
            đăng nhập nên không thay đổi được.
          </span>
        </p>
      </section>

      {/* ── Gói dịch vụ & hạn mức ── */}
      <section aria-labelledby="settings-plan-heading" className={cardClass}>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="settings-plan-heading" className={h2Class}>Gói dịch vụ</h2>
          <Link
            to={ROUTES.PRICING}
            className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {plan === 'ultra' ? 'Xem bảng giá' : 'Nâng cấp gói'}
            <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
          </Link>
        </header>

        <div className="space-y-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-900">
            {PLAN_NAME[plan]} <PlanBadge plan={plan} />
          </p>
          <p className="text-xs text-gray-500">
            {plan === 'free' && 'Bạn đang dùng gói miễn phí.'}
            {plan !== 'free' && activeSub && (activeSub.cancelAtPeriodEnd
              ? <>Đã xác nhận không gia hạn — gói sẽ chuyển về Free vào <time dateTime={activeSub.currentPeriodEnd!}>{formatDate(activeSub.currentPeriodEnd!)}</time>.</>
              : <>Gói đang hoạt động tới <time dateTime={activeSub.currentPeriodEnd!}>{formatDate(activeSub.currentPeriodEnd!)}</time>. Sau ngày này cần thanh toán lại để tiếp tục dùng.</>)}
          </p>
          {unlimited && (
            <p className="text-xs font-semibold text-primary">Tài khoản được cấp quyền không giới hạn số website.</p>
          )}
        </div>

        {siteConfigsLoaded ? (
          <ul className="space-y-4" aria-label="Số website đang dùng so với hạn mức gói">
            <UsageRow label="Website đã xuất bản" used={publishedCount} limit={limits.published} unlimited={unlimited} />
            <UsageRow label="Bản nháp" used={draftCount} limit={limits.draft} unlimited={unlimited} />
          </ul>
        ) : (
          <div className="h-16 animate-pulse rounded-2xl bg-gray-100" aria-busy aria-label="Đang tải số website" />
        )}

        {lockedCount > 0 && (
          <p className="flex gap-2 rounded-2xl bg-rose-50 p-3 text-xs leading-relaxed text-rose-700">
            <Lock aria-hidden className="h-4 w-4 shrink-0" />
            <span>
              {lockedCount} website đang bị khoá vì vượt hạn mức gói hiện tại.{' '}
              <Link to={ROUTES.DASHBOARD_PROJECTS} className="font-semibold underline">Xem danh sách website</Link>
            </span>
          </p>
        )}
      </section>

      {/* ── Lịch sử thanh toán ── */}
      <section aria-labelledby="settings-payments-heading" className={cardClass}>
        <h2 id="settings-payments-heading" className={h2Class}>Lịch sử thanh toán gói</h2>

        {paymentsError ? (
          <p className="text-sm text-rose-600">Không tải được lịch sử thanh toán. Vui lòng tải lại trang.</p>
        ) : payments === null ? (
          <div className="h-24 animate-pulse rounded-2xl bg-gray-100" aria-busy aria-label="Đang tải lịch sử thanh toán" />
        ) : payments.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-gray-500">
            <ReceiptText aria-hidden className="h-4 w-4 text-gray-400" />
            Chưa có giao dịch mua gói nào.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th scope="col" className="px-2 py-2 font-semibold">Ngày</th>
                  <th scope="col" className="px-2 py-2 font-semibold">Gói</th>
                  <th scope="col" className="px-2 py-2 font-semibold text-right">Số tiền</th>
                  <th scope="col" className="px-2 py-2 font-semibold">Trạng thái</th>
                  <th scope="col" className="px-2 py-2 font-semibold">Mã đơn</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => {
                  const date = p.paidAt ?? p.createdAt;
                  const status = PAYMENT_STATUS_META[p.status] ?? PAYMENT_STATUS_META.pending;
                  return (
                    <tr key={p._id} className="border-b border-gray-50 last:border-0">
                      <td className="px-2 py-2.5 text-gray-700 whitespace-nowrap"><time dateTime={date}>{formatDate(date)}</time></td>
                      <td className="px-2 py-2.5 text-gray-900 whitespace-nowrap">
                        {PLAN_NAME[p.plan] ?? p.plan}
                        <span className="text-gray-400"> · {p.billingCycle === 'monthly' ? '1 tháng' : '1 năm'}</span>
                      </td>
                      <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-gray-900 whitespace-nowrap">{formatVnd(p.amount)}</td>
                      <td className="px-2 py-2.5 whitespace-nowrap">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${status.className}`}>{status.label}</span>
                      </td>
                      <td className="px-2 py-2.5 font-mono text-xs text-gray-500">{p.orderCode}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
