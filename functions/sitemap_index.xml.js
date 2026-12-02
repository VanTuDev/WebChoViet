// Cloudflare Pages Function — proxy /sitemap_index.xml sang backend (VPS, api.vngoweb.com).
// Functions chạy TRƯỚC _redirects nên không còn bị rule /:slug (subdomain
// site khách) nuốt mất — đây là nguyên nhân bug redirect nhầm sang
// sitemap_index.xml.vngoweb.com (Cloudflare Pages không hỗ trợ proxy 200
// tới domain ngoài trong _redirects, nên rule cũ luôn bị bỏ qua và rơi
// xuống catch-all /:slug bên dưới).
// BACKEND_ORIGIN (env của Cloudflare Pages) cho phép failover sang Render mà không sửa code —
// xem scripts/switch-backend.sh. Thiếu biến thì dùng backend chính trên VPS.
const DEFAULT_BACKEND_ORIGIN = 'https://api.vngoweb.com';

export async function onRequestGet({ env }) {
  const origin = env?.BACKEND_ORIGIN || DEFAULT_BACKEND_ORIGIN;
  const upstream = await fetch(`${origin}/sitemap_index.xml`);
  const body = await upstream.text();

  return new Response(body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') ?? 'application/xml; charset=utf-8',
      'Cache-Control': upstream.headers.get('Cache-Control') ?? 'public, max-age=3600',
    },
  });
}
