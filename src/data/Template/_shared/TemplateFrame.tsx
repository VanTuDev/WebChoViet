/**
 * ─── TemplateFrame ────────────────────────────────────────────────────────────
 *
 * Lớp bọc DUY NHẤT mà mọi trang host (PublicSitePage, TemplatePreviewPage,
 * TemplateEditorPage) dùng để render 1 template:
 *
 *   <TemplateFrame><Component lang={lang} /></TemplateFrame>
 *
 * Gồm 2 việc dùng chung cho mọi template:
 *   1. `.tpl-font` — ép font Be Vietnam Pro (xem index.css).
 *   2. `useHeaderScrollSpy` — mục header luôn khớp section đang xem (xem file hook).
 *
 * Template không import file này; chỉ host dùng. Đừng tự viết `<div className="tpl-font">`.
 */
import { useRef, type ReactNode } from 'react';
import { useHeaderScrollSpy } from './useHeaderScrollSpy';

export default function TemplateFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useHeaderScrollSpy(ref);
  return <div ref={ref} className="tpl-font">{children}</div>;
}
