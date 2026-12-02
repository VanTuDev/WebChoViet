// Cloudflare Pages Function — proxy /sitemaps/* sang backend (VPS, api.vngoweb.com).
// Xem giải thích lý do cần Function (thay vì _redirects) ở
// functions/sitemap_index.xml.js.
const DEFAULT_BACKEND_ORIGIN = 'https://api.vngoweb.com';

export async function onRequestGet({ params, env }) {
  const origin = env?.BACKEND_ORIGIN || DEFAULT_BACKEND_ORIGIN;
  const segments = Array.isArray(params.path) ? params.path : [params.path].filter(Boolean);
  const upstream = await fetch(`${origin}/sitemaps/${segments.join('/')}`);
  const body = await upstream.text();

  return new Response(body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') ?? 'application/xml; charset=utf-8',
      'Cache-Control': upstream.headers.get('Cache-Control') ?? 'public, max-age=3600',
    },
  });
}
