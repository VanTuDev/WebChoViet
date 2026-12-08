import type { SiteConfig } from '../types';
import { apiFetch } from './apiClient';

// ── Backend Site shape (BackEnd-WebChoViet/src/sites/schemas/site.schema.ts) ────

interface BackendSite {
  _id: string;
  slug: string;
  name: string;
  templateId: string;
  lang: SiteConfig['lang'];
  customData: Record<string, unknown>;
  images: Record<string, string>;
  contact?: SiteConfig['contact'];
  status: SiteConfig['status'];
  isPending?: boolean;
  planLocked?: boolean;
  verificationStatus?: SiteConfig['verificationStatus'];
  verifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

function fromBackend(raw: BackendSite): SiteConfig {
  return {
    id: raw._id,
    templateId: raw.templateId,
    slug: raw.slug,
    name: raw.name,
    lang: raw.lang,
    customData: raw.customData,
    images: raw.images || {},
    contact: raw.contact,
    status: raw.status,
    isPending: raw.isPending,
    planLocked: raw.planLocked,
    verificationStatus: raw.verificationStatus ?? 'none',
    verifiedAt: raw.verifiedAt ?? null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function toBackend(config: SiteConfig) {
  return {
    id: config.id,
    templateId: config.templateId,
    slug: config.slug,
    name: config.name,
    lang: config.lang,
    customData: config.customData,
    images: config.images,
    contact: config.contact,
    status: config.status,
  };
}

// ── Public service API ─────────────────────────────────────────────────────────

export async function getAllSiteConfigs(): Promise<SiteConfig[]> {
  const raw = await apiFetch<BackendSite[]>('/sites/my');
  return raw.map(fromBackend);
}

export async function getSiteConfig(id: string): Promise<SiteConfig | null> {
  try {
    return fromBackend(await apiFetch<BackendSite>(`/sites/${id}`));
  } catch {
    return null;
  }
}

export async function getSiteConfigBySlug(slug: string): Promise<SiteConfig | null> {
  try {
    return fromBackend(await apiFetch<BackendSite>(`/sites/public/${slug}`));
  } catch {
    return null;
  }
}

/** Tạo mới hoặc cập nhật — backend upsert theo id (xem SitesService.upsert) */
export async function saveSiteConfig(config: SiteConfig): Promise<SiteConfig> {
  const raw = await apiFetch<BackendSite>('/sites', {
    method: 'POST',
    data: toBackend(config),
  });
  return fromBackend(raw);
}

export async function deleteSiteConfig(id: string): Promise<void> {
  await apiFetch(`/sites/${id}`, { method: 'DELETE' });
}

export async function slugExists(slug: string, excludeId?: string): Promise<boolean> {
  const q = excludeId ? `?excludeId=${encodeURIComponent(excludeId)}` : '';
  const { exists } = await apiFetch<{ exists: boolean }>(`/sites/slug-exists/${encodeURIComponent(slug)}${q}`);
  return exists;
}

// ── Slug helpers (pure, no I/O) ────────────────────────────────────────────────

/**
 * Tên → slug: bỏ dấu tiếng Việt, ký tự lạ thành "-", tối đa 40 ký tự.
 * Bỏ dấu qua NFD + xoá dấu kết hợp (thay cho bảng ký tự liệt kê tay trước đây — bảng cũ sót "ằ"
 * nên "Hằng" thành "h-ng", và không xử lý được chữ gõ dạng tổ hợp NFD từ macOS/iOS).
 */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
}

/**
 * Chuẩn hoá giá trị ô sửa slug KHI ĐANG GÕ: như slugify nhưng giữ lại 1 dấu "-" ở cuối nếu
 * người dùng vừa gõ "-"/khoảng trắng — nếu cắt luôn thì không bao giờ gõ được "pho-ha".
 */
export function normalizeSlugInput(raw: string): string {
  const slug = slugify(raw);
  return slug && /[\s\-_]$/.test(raw) ? `${slug}-` : slug;
}

/** Bỏ "-" thừa ở cuối (còn sót khi đang gõ) trước khi gửi slug lên server */
export function finalizeSlug(slug: string): string {
  return slug.replace(/-+$/g, '');
}

/** Khớp đúng validate backend (CreateSiteDto.slug): 3–63 ký tự, a-z0-9 và "-", không bắt đầu/kết thúc bằng "-" */
export function isValidSlug(slug: string): boolean {
  return slug.length >= 3 && slug.length <= 63 && /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(slug);
}

export async function generateSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let slug = base;
  let n = 1;
  while (await slugExists(slug, excludeId)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}
