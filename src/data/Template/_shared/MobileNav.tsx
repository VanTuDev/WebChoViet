/**
 * ─── MobileNav ────────────────────────────────────────────────────────────────
 *
 * Menu điều hướng trên điện thoại cho header template: nút ☰ (chỉ hiện < md) mở
 * 1 tấm menu phủ từ trên xuống, liệt kê đúng các mục của header desktop. Bấm 1 mục
 * → menu tự đóng và trang cuộn tới section `#id` tương ứng (cuộn mượt nhờ rule
 * `html:has(.tpl-font)` trong index.css; section dưới header cố định dùng `scroll-mt-*`).
 *
 *   <MobileNav
 *     lang={lang}
 *     links={[{ href: '#menu', label: t.nav.menu, field: 'nav.menu' }, ...]}
 *     cta={{ href: '#contact', label: t.nav.contact, track: 'contact' }}
 *     buttonClassName="text-[#ffb3b4]"
 *     panelClassName="bg-[#131313] text-[#e5e2e1]"
 *     ctaClassName="bg-[#c41e3a] text-white"
 *   />
 *
 * Tấm menu được portal vào lớp bọc `.tpl-font` gần nhất: header template thường có
 * `backdrop-blur` (backdrop-filter tạo containing block mới) nên `position: fixed`
 * đặt bên trong header sẽ bị kẹt trong header thay vì phủ màn hình.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X } from 'lucide-react';

export interface MobileNavLink {
  /** `#section-id` của section đích */
  href: string;
  label: ReactNode;
  /** Đường dẫn i18n để chủ site bấm-để-sửa (data-field) */
  field?: string;
}

interface MobileNavProps {
  lang?: string;
  links: MobileNavLink[];
  /** Nút hành động chính ở cuối menu (Đặt bàn/Đặt lịch...) */
  cta?: { href: string; label: ReactNode; track?: string; field?: string };
  /** Màu icon nút ☰ (vd `text-[#8a5100]`) */
  buttonClassName?: string;
  /** Nền + màu chữ của tấm menu (vd `bg-white text-[#231a11]`) */
  panelClassName?: string;
  /** Nền + màu chữ của nút CTA */
  ctaClassName?: string;
}

const LABELS: Record<string, { open: string; close: string; nav: string }> = {
  vi: { open: 'Mở menu', close: 'Đóng menu', nav: 'Điều hướng' },
  en: { open: 'Open menu', close: 'Close menu', nav: 'Navigation' },
  zh: { open: '打开菜单', close: '关闭菜单', nav: '导航' },
  ko: { open: '메뉴 열기', close: '메뉴 닫기', nav: '내비게이션' },
};

export default function MobileNav({
  lang = 'vi',
  links,
  cta,
  buttonClassName = 'text-current',
  panelClassName = 'bg-white text-[#1c1b1f]',
  ctaClassName = 'bg-[#1c1b1f] text-white',
}: MobileNavProps) {
  const l = LABELS[lang] ?? LABELS.vi;
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState<Element | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    setHost(btnRef.current?.closest('.tpl-font') ?? document.body);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const close = () => setOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', close);
    };
  }, [open]);

  const panel = (
    <div
      className={`fixed inset-0 z-[90] md:hidden transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none invisible'}`}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="absolute inset-0 bg-black/45" onClick={() => setOpen(false)} />
      <nav
        id={panelId}
        aria-label={l.nav}
        className={`absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto rounded-b-3xl shadow-2xl px-6 pt-4 pb-8 transition-transform duration-300 ${open ? 'translate-y-0' : '-translate-y-4'} ${panelClassName}`}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={l.close}
            className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full opacity-80 hover:opacity-100 cursor-pointer"
          >
            <X aria-hidden className="w-6 h-6" />
          </button>
        </div>
        <ul className="flex flex-col">
          {links.map(link => (
            <li key={link.href + String(link.field ?? '')} className="border-b border-current/10 last:border-b-0">
              <a
                href={link.href}
                data-field={link.field}
                onClick={() => setOpen(false)}
                className="block py-3.5 text-lg font-semibold"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        {cta && (
          <a
            href={cta.href}
            data-track={cta.track}
            data-field={cta.field}
            onClick={() => setOpen(false)}
            className={`mt-6 block w-full text-center py-3.5 rounded-full font-bold shadow-lg ${ctaClassName}`}
          >
            {cta.label}
          </a>
        )}
      </nav>
    </div>
  );

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={l.open}
        aria-expanded={open}
        aria-controls={panelId}
        className={`md:hidden w-11 h-11 -mr-2 flex items-center justify-center shrink-0 cursor-pointer ${buttonClassName}`}
      >
        <Menu aria-hidden className="w-6 h-6" />
      </button>
      {host && createPortal(panel, host)}
    </>
  );
}
