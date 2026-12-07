import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ShoppingBag, Search, Star, Mountain, Flame, ArrowDown, MapPin, Clock, Phone, Mail,
  Navigation, Plus, Minus, X, Maximize2, Send, Quote, Coffee,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { MenuPager, MenuPhoto, createMenuImageResolver, hasText } from '../../_shared/menu';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgStory from './images/story.jpg';
import imgDrink0 from './images/drink0.jpg';
import imgDrink1 from './images/drink1.jpg';
import imgDrink2 from './images/drink2.jpg';
import imgDrink3 from './images/drink3.jpg';
import imgDrink4 from './images/drink4.jpg';
import imgDrink5 from './images/drink5.jpg';
import imgDrink6 from './images/drink6.jpg';
import imgDrink7 from './images/drink7.jpg';
import imgSpace0 from './images/space0.jpg';
import imgSpace1 from './images/space1.jpg';
import imgSpace2 from './images/space2.jpg';
import imgSpace3 from './images/space3.jpg';
import imgMap from './images/map.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  story: imgStory,
  drink0: imgDrink0, drink1: imgDrink1, drink2: imgDrink2, drink3: imgDrink3,
  drink4: imgDrink4, drink5: imgDrink5, drink6: imgDrink6, drink7: imgDrink7,
  space0: imgSpace0, space1: imgSpace1, space2: imgSpace2, space3: imgSpace3,
  map: imgMap,
};


const DRINK_KEYS = ['drink0', 'drink1', 'drink2', 'drink3', 'drink4', 'drink5', 'drink6', 'drink7'] as const;
/** Ảnh đồ uống: slot cũ "drink0-7" theo thứ tự món mẫu; món chủ quán thêm không mượn ảnh mẫu */
const DRINK_IMAGES = { path: 'menu.items', defaults: DRINK_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: DRINK_KEYS } as const;
const SPACE_KEYS = ['space0', 'space1', 'space2', 'space3'] as const;
const BADGE_ICONS = [Star, Mountain, Flame];
const SPACE_SPANS = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7'];

/** "35.000đ" → 35000 (giá hiển thị là chuỗi do chủ quán sửa, nên tách số khi tính giỏ) */
const priceToNumber = (p: string) => parseInt(p.replace(/\D/g, ''), 10) || 0;
const formatVnd = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

export default function Coffe11({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG = { ...DEFAULT_IMGS, ...images };

  const [tab, setTab] = useState(0); // 0 = tất cả
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [userReviews, setUserReviews] = useState<{ name: string; text: string; stars: number }[]>([]);
  const [formStars, setFormStars] = useState(5);
  const [reviewThanks, setReviewThanks] = useState(false);
  const [newsDone, setNewsDone] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const visibleDrinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return t.menu.items
      .map((item, i) => ({ item, i }))
      .filter(({ item }) => (tab === 0 || item.cat === tab) && (!q || item.name.toLowerCase().includes(q)));
  }, [t.menu.items, tab, query]);
  const visibleIndexes = useMemo(() => visibleDrinks.map(v => v.i), [visibleDrinks]);
  const resolveImg = createMenuImageResolver(images);

  const cartLines = Object.entries(cart).filter(([, q]) => q > 0).map(([i, q]) => ({ i: Number(i), q }));
  const cartCount = cartLines.reduce((s, l) => s + l.q, 0);
  const cartTotal = cartLines.reduce((s, l) => s + l.q * priceToNumber(t.menu.items[l.i]?.price ?? ''), 0);

  const addToCart = (i: number) => {
    setCart(c => ({ ...c, [i]: (c[i] ?? 0) + 1 }));
    setOrderSent(false);
    setToast(true);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(false), 1800);
  };
  const changeQty = (i: number, d: number) => setCart(c => ({ ...c, [i]: Math.max(0, (c[i] ?? 0) + d) }));

  const submitReview = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') ?? '').trim();
    const text = String(fd.get('text') ?? '').trim();
    if (!name || !text) return;
    setUserReviews(r => [{ name, text, stars: formStars }, ...r]);
    setReviewThanks(true);
    e.currentTarget.reset();
  };

  const allReviews = [
    ...userReviews.map(r => ({ quote: r.text, name: r.name, meta: '', stars: r.stars })),
    ...t.reviews.items.map(r => ({ ...r, stars: 5 })),
  ];

  return (
    <div className="bg-[#fff8f5] text-[#211a15] antialiased overflow-x-hidden">

      {/* Header */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#fff8f5]/90 backdrop-blur-md border-b border-[#d2c4be]/40">
        <nav aria-label="Main" className="max-w-[1280px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-6">
          <a href="#top" className="flex flex-col leading-none">
            <span data-field="nav.brand" className="text-xl font-bold tracking-wide text-[#110603]">{t.nav.brand}</span>
            <span data-field="nav.tagline" className="text-[10px] uppercase tracking-[0.25em] text-[#785a2d]">{t.nav.tagline}</span>
          </a>
          <ul className="hidden lg:flex items-center gap-7 text-sm text-[#52443d]">
            <li><a className="hover:text-[#785a2d] transition-colors" href="#top">{t.nav.linkHome}</a></li>
            <li><a className="hover:text-[#785a2d] transition-colors" href="#cau-chuyen">{t.nav.linkStory}</a></li>
            <li><a className="hover:text-[#785a2d] transition-colors" href="#menu">{t.nav.linkMenu}</a></li>
            <li><a className="hover:text-[#785a2d] transition-colors" href="#khong-gian">{t.nav.linkSpace}</a></li>
            <li><a className="hover:text-[#785a2d] transition-colors" href="#danh-gia">{t.nav.linkReviews}</a></li>
            <li><a className="hover:text-[#785a2d] transition-colors" href="#lien-he">{t.nav.linkContact}</a></li>
          </ul>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={t.menu.cartTitle}
              onClick={() => setCartOpen(o => !o)}
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#110603] hover:bg-[#fff1ea] transition-colors cursor-pointer"
            >
              <ShoppingBag aria-hidden className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#785a2d] text-white text-[10px] font-bold flex items-center justify-center">{cartCount}</span>
              )}
            </button>
            <a
              data-track="cta_reserve"
              data-field="nav.cta"
              href="#lien-he"
              className="bg-[#110603] text-white px-5 py-2.5 text-xs font-semibold tracking-wider uppercase hover:bg-[#462a16] transition-colors"
            >
              {t.nav.cta}
            </a>
          </div>
        </nav>
      </header>

      {/* Cart drawer — fixed, KHÔNG bọc Reveal */}
      {cartOpen && (
        <aside aria-label={t.menu.cartTitle} className="fixed top-20 right-4 z-50 w-[calc(100%-2rem)] max-w-sm bg-white shadow-2xl border border-[#d2c4be]/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{t.menu.cartTitle}</h2>
            <button type="button" aria-label="Close" onClick={() => setCartOpen(false)} className="p-1 hover:bg-[#fff1ea] cursor-pointer"><X aria-hidden className="w-4 h-4" /></button>
          </div>
          <ul className="space-y-3 max-h-64 overflow-y-auto">
            {cartLines.map(l => (
              <li key={l.i} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex-1">{t.menu.items[l.i]?.name}</span>
                <span className="flex items-center gap-2">
                  <button type="button" aria-label="-" onClick={() => changeQty(l.i, -1)} className="w-6 h-6 bg-[#fff1ea] flex items-center justify-center cursor-pointer"><Minus aria-hidden className="w-3 h-3" /></button>
                  <span className="w-4 text-center">{l.q}</span>
                  <button type="button" aria-label="+" onClick={() => changeQty(l.i, 1)} className="w-6 h-6 bg-[#fff1ea] flex items-center justify-center cursor-pointer"><Plus aria-hidden className="w-3 h-3" /></button>
                </span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-[#d2c4be]/50 mt-4 pt-4 text-sm font-semibold">
            <span>{t.menu.subtotal}</span><span>{formatVnd(cartTotal)}</span>
          </p>
          <p className="text-xs text-[#52443d] mt-2">{t.menu.cartNote}</p>
          {orderSent ? (
            <p role="status" className="mt-4 text-sm text-[#785a2d] font-medium">{t.menu.orderSent}</p>
          ) : (
            <button
              type="button"
              data-track="cta_order"
              disabled={cartCount === 0}
              onClick={() => { setOrderSent(true); setCart({}); }}
              className="mt-4 w-full bg-[#110603] text-white py-3 text-xs font-semibold tracking-wider uppercase hover:bg-[#462a16] disabled:opacity-40 cursor-pointer"
            >
              {t.menu.checkout}
            </button>
          )}
        </aside>
      )}
      {toast && (
        <p role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#110603] text-white text-sm px-5 py-3 shadow-xl">{t.menu.added}</p>
      )}

      <main id="top">
        {/* Hero */}
        <section data-section="hero" className="relative min-h-[88vh] flex flex-col justify-end overflow-hidden bg-[#110603]">
          <img src={IMG.heroBg} alt="Pour-over coffee at sunrise over the Central Highlands" className="absolute inset-0 w-full h-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#110603] via-[#110603]/50 to-[#110603]/30" />
          <div className="relative max-w-[1280px] mx-auto w-full px-5 md:px-8 pt-32 pb-12">
            <Reveal as="p" data-field="hero.coords" className="inline-block text-[11px] tracking-[0.2em] uppercase text-[#dac1b6] bg-white/10 backdrop-blur px-4 py-1.5 mb-8">
              {t.hero.coords}
            </Reveal>
            <Reveal as="p" delay={80} data-field="hero.eyebrow" className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#dac1b6] mb-4">
              <span aria-hidden className="w-10 h-px bg-[#dac1b6]" />{t.hero.eyebrow}
            </Reveal>
            <Reveal as="h1" delay={160} className="text-5xl md:text-7xl text-white leading-[1.1] mb-6">
              <span data-field="hero.titleLine1" className="block italic">{t.hero.titleLine1}</span>
              <span data-field="hero.titleLine2" className="block italic text-[#e5c07b]">{t.hero.titleLine2}</span>
            </Reveal>
            <Reveal as="p" delay={240} data-field="hero.subtitle" className="max-w-xl text-[#e5d6cf] leading-relaxed mb-10">{t.hero.subtitle}</Reveal>
            <Reveal delay={320} className="flex flex-wrap gap-3 mb-16">
              <a data-track="cta_menu" data-field="hero.btnPrimary" href="#menu" className="inline-flex items-center gap-2 bg-[#785a2d] text-white px-7 py-3.5 text-xs font-semibold tracking-wider uppercase hover:bg-[#8d6b36] transition-colors">
                {t.hero.btnPrimary}<ArrowDown aria-hidden className="w-4 h-4" />
              </a>
              <a data-track="cta_visit" data-field="hero.btnSecondary" href="#lien-he" className="inline-flex items-center gap-2 bg-white/10 backdrop-blur text-white px-7 py-3.5 text-xs font-semibold tracking-wider uppercase hover:bg-white/20 transition-colors">
                <MapPin aria-hidden className="w-4 h-4" />{t.hero.btnSecondary}
              </a>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {t.hero.badges.map((b, i) => {
                const Icon = BADGE_ICONS[i] ?? Star;
                return (
                  <Reveal as="li" key={i} delay={i * 100} className="flex items-center gap-4 bg-white/10 backdrop-blur border border-white/10 p-4">
                    <span className="w-10 h-10 bg-[#785a2d]/60 flex items-center justify-center text-[#e5c07b] shrink-0"><Icon aria-hidden className="w-5 h-5" /></span>
                    <span>
                      <strong data-field={`hero.badges.${i}.title`} className="block text-sm italic text-white">{b.title}</strong>
                      <span data-field={`hero.badges.${i}.text`} className="text-xs text-[#dac1b6]">{b.text}</span>
                    </span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Story */}
        <section data-section="story" id="cau-chuyen" aria-labelledby="story-title" className="py-24 px-5 md:px-8">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
            <Reveal variant="fade-right" className="lg:col-span-5 relative">
              <figure className="m-0 relative shadow-2xl">
                <img src={IMG.story} alt="Hands holding ripe red Robusta cherries" loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <figcaption className="absolute left-4 right-4 bottom-4 bg-white/90 p-3 text-xs">
                  <span data-field="story.captionTitle" className="block uppercase tracking-wider text-[#785a2d]">{t.story.captionTitle}</span>
                  <span data-field="story.captionText" className="block italic text-sm">{t.story.captionText}</span>
                </figcaption>
              </figure>
              <p className="absolute -top-5 -right-3 md:-right-6 bg-[#110603] text-white w-24 h-24 flex flex-col items-center justify-center text-center">
                <Mountain aria-hidden className="w-4 h-4 text-[#e5c07b] mb-1" />
                <strong data-field="story.altitudeValue" className="text-lg italic">{t.story.altitudeValue}</strong>
                <span data-field="story.altitudeLabel" className="text-[9px] uppercase tracking-wider text-[#dac1b6]">{t.story.altitudeLabel}</span>
              </p>
            </Reveal>
            <Reveal variant="fade-left" className="lg:col-span-7">
              <p data-field="story.label" className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#785a2d] mb-4">{t.story.label}<span aria-hidden className="w-12 h-px bg-[#785a2d]" /></p>
              <h2 id="story-title" data-field="story.title" className="text-3xl md:text-4xl italic leading-tight mb-6">{t.story.title}</h2>
              <p data-field="story.p1" className="text-[#52443d] leading-relaxed mb-4">{t.story.p1}</p>
              <p data-field="story.p2" className="text-[#52443d] leading-relaxed mb-8">{t.story.p2}</p>
              <blockquote className="relative bg-[#fff1ea] border-l-4 border-[#785a2d] p-6 mb-8">
                <Quote aria-hidden className="absolute right-4 top-4 w-10 h-10 text-[#dac1b6]/60" />
                <p data-field="story.quote" className="italic text-[#211a15] leading-relaxed mb-4">&ldquo;{t.story.quote}&rdquo;</p>
                <footer className="flex items-center gap-3">
                  <span aria-hidden className="w-9 h-9 bg-[#785a2d] text-white text-xs font-bold flex items-center justify-center">YN</span>
                  <span>
                    <cite data-field="story.author" className="block text-sm font-semibold not-italic">{t.story.author}</cite>
                    <span data-field="story.authorRole" className="text-xs text-[#52443d]">{t.story.authorRole}</span>
                  </span>
                </footer>
              </blockquote>
              <ul className="flex flex-wrap gap-x-8 gap-y-2 text-[11px] uppercase tracking-[0.15em] text-[#52443d]">
                {t.story.facts.map((f, i) => <li key={i} data-field={`story.facts.${i}`}>{f}</li>)}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* Menu */}
        <section data-section="menu" id="menu" aria-labelledby="menu-title" className="py-24 px-5 md:px-8 bg-[#fff1ea]">
          <div className="max-w-[1280px] mx-auto">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p data-field="menu.label" className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#785a2d] mb-3"><span aria-hidden className="w-10 h-px bg-[#785a2d]" />{t.menu.label}</p>
                <h2 id="menu-title" data-field="menu.title" className="text-3xl md:text-4xl italic mb-2">{t.menu.title}</h2>
                <p data-field="menu.subtitle" className="text-sm text-[#52443d] max-w-lg">{t.menu.subtitle}</p>
              </div>
              <label className="relative block w-full md:w-72">
                <span className="sr-only">{t.menu.searchPlaceholder}</span>
                <Search aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52443d]" />
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={t.menu.searchPlaceholder}
                  className="w-full bg-white pl-10 pr-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#785a2d]"
                />
              </label>
            </Reveal>

            <Reveal delay={80} as="ul" role="tablist" aria-label={t.menu.title} className="flex flex-wrap gap-2 mb-10">
              {[t.menu.tabAll, ...t.menu.tabs].map((label, i) => (
                <li key={i} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === i}
                    data-field={i === 0 ? 'menu.tabAll' : `menu.tabs.${i - 1}`}
                    onClick={() => setTab(i)}
                    className={`px-5 py-2 text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                      tab === i ? 'bg-[#110603] text-white' : 'bg-white text-[#52443d] hover:bg-[#dac1b6]/50'
                    }`}
                  >
                    {label}{i === 0 ? ` (${t.menu.items.length})` : ''}
                  </button>
                </li>
              ))}
            </Reveal>

            {visibleDrinks.length === 0 ? (
              <p className="text-center py-16 text-[#52443d]">{t.menu.empty}</p>
            ) : (
              <MenuPager
                items={visibleDrinks}
                pageSize={8}
                mobilePageSize={4}
                resetKey={`${tab}|${query}`}
                path="menu.items"
                sourceIndexes={visibleIndexes}
                lang={lang}
                accent="#785a2d"
                renderPage={(page) => (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {page.map(({ item, i }, n) => (
                      <Reveal as="li" key={i} delay={(n % 4) * 60} className="bg-white flex flex-col shadow-sm">
                        <figure className="m-0 relative aspect-[4/3] overflow-hidden group">
                          <MenuPhoto
                            src={resolveImg(DRINK_IMAGES, i, item)}
                            alt={item.name}
                            accent="#785a2d"
                            fallbackIcon={Coffee}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {hasText(item.badge) && (
                            <span data-field={`menu.items.${i}.badge`} className="absolute top-3 left-3 bg-[#462a16] text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1">{item.badge}</span>
                          )}
                        </figure>
                        <div className="p-5 flex flex-col flex-1">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 data-field={`menu.items.${i}.name`} className="text-lg italic leading-snug">{item.name}</h3>
                            <span data-field={`menu.items.${i}.price`} className="text-sm font-semibold text-[#785a2d] whitespace-nowrap">{item.price}</span>
                          </div>
                          {hasText(item.desc) && (
                            <p data-field={`menu.items.${i}.desc`} className="text-xs text-[#52443d] leading-relaxed line-clamp-3 mb-4">{item.desc}</p>
                          )}
                          <button
                            type="button"
                            data-track="cta_add_to_cart"
                            onClick={() => addToCart(i)}
                            className="mt-auto flex items-center justify-center gap-2 bg-[#fff1ea] hover:bg-[#785a2d] hover:text-white text-[#462a16] py-2.5 text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer"
                          >
                            <ShoppingBag aria-hidden className="w-4 h-4" />{t.menu.addToCart}
                          </button>
                        </div>
                      </Reveal>
                    ))}
                  </ul>
                )}
              />
            )}
          </div>
        </section>

        {/* Space */}
        <section data-section="gallery" id="khong-gian" aria-labelledby="space-title" className="py-24 px-5 md:px-8">
          <div className="max-w-[1280px] mx-auto">
            <Reveal className="text-center max-w-2xl mx-auto mb-14">
              <p data-field="space.label" className="text-xs tracking-[0.25em] uppercase text-[#785a2d] mb-3">{t.space.label}</p>
              <h2 id="space-title" data-field="space.title" className="text-3xl md:text-4xl italic mb-3">{t.space.title}</h2>
              <p data-field="space.subtitle" className="text-sm text-[#52443d] leading-relaxed">{t.space.subtitle}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {t.space.items.map((s, i) => (
                <Reveal as="li" key={i} variant="zoom-in" delay={i * 90} className={`${SPACE_SPANS[i]} group relative aspect-[16/10] overflow-hidden`}>
                  <figure className="m-0 absolute inset-0">
                    <img src={IMG[SPACE_KEYS[i]]} alt={s.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <figcaption className="absolute left-5 bottom-5 right-14 text-white">
                      <span data-field={`space.items.${i}.tag`} className="block text-[10px] uppercase tracking-[0.2em] text-[#dac1b6] mb-1">{s.tag}</span>
                      <span data-field={`space.items.${i}.title`} className="block text-xl italic">{s.title}</span>
                    </figcaption>
                    <Maximize2 aria-hidden className="absolute right-4 bottom-5 w-8 h-8 p-2 bg-white/20 backdrop-blur text-white" />
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* Reviews */}
        <section data-section="testimonials" id="danh-gia" aria-labelledby="reviews-title" className="py-24 px-5 md:px-8 bg-[#fff1ea]">
          <div className="max-w-[1280px] mx-auto">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p data-field="reviews.label" className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#785a2d] mb-3"><span aria-hidden className="w-10 h-px bg-[#785a2d]" />{t.reviews.label}</p>
                <h2 id="reviews-title" data-field="reviews.title" className="text-3xl md:text-4xl italic mb-2">{t.reviews.title}</h2>
                <p data-field="reviews.subtitle" className="text-sm text-[#52443d] max-w-md">{t.reviews.subtitle}</p>
              </div>
              <p className="flex items-center gap-2 text-sm">
                <span aria-hidden className="flex text-[#e5c07b]">{[0, 1, 2, 3, 4].map(n => <Star key={n} className="w-4 h-4 fill-current" />)}</span>
                <strong data-field="reviews.rating" className="text-base italic">{t.reviews.rating}</strong>
                <span data-field="reviews.ratingNote" className="text-xs text-[#52443d]">{t.reviews.ratingNote}</span>
              </p>
            </Reveal>

            <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
              {allReviews.map((r, n) => {
                const idx = n - userReviews.length; // chỉ review mẫu mới có data-field
                return (
                  <Reveal as="li" key={`${r.name}-${n}`} delay={(n % 3) * 90} className="bg-white p-6 flex flex-col justify-between shadow-sm">
                    <div>
                      <span aria-label={`${r.stars}/5`} className="flex text-[#785a2d] mb-3">{Array.from({ length: r.stars }, (_, k) => <Star key={k} aria-hidden className="w-3.5 h-3.5 fill-current" />)}</span>
                      <blockquote {...(idx >= 0 ? { 'data-field': `reviews.items.${idx}.quote` } : {})} className="text-sm italic text-[#52443d] leading-relaxed mb-5">
                        &ldquo;{r.quote}&rdquo;
                      </blockquote>
                    </div>
                    <footer className="flex items-center gap-3">
                      <span aria-hidden className="w-9 h-9 bg-[#fff1ea] text-[#785a2d] text-xs font-bold flex items-center justify-center">
                        {r.name.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase()}
                      </span>
                      <span>
                        <strong {...(idx >= 0 ? { 'data-field': `reviews.items.${idx}.name` } : {})} className="block text-sm italic">{r.name}</strong>
                        {r.meta && <span {...(idx >= 0 ? { 'data-field': `reviews.items.${idx}.meta` } : {})} className="text-[11px] text-[#52443d]">{r.meta}</span>}
                      </span>
                    </footer>
                  </Reveal>
                );
              })}
            </ul>

            <Reveal className="bg-white p-6 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 shadow-sm">
              <div className="md:col-span-4">
                <h3 data-field="reviews.formTitle" className="text-xl italic mb-2">{t.reviews.formTitle}</h3>
                <p data-field="reviews.formText" className="text-xs text-[#52443d] leading-relaxed">{t.reviews.formText}</p>
              </div>
              <form onSubmit={submitReview} onChange={() => setReviewThanks(false)} className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[10px] uppercase tracking-wider text-[#52443d] mb-1">{t.reviews.nameLabel}</span>
                  <input name="name" required placeholder={t.reviews.namePlaceholder} className="w-full bg-[#fff1ea] px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#785a2d]" />
                </label>
                <fieldset className="block">
                  <legend className="text-[10px] uppercase tracking-wider text-[#52443d] mb-1">{t.reviews.ratingLabel}</legend>
                  <span className="flex gap-1 pt-2">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" aria-label={`${n}/5`} aria-pressed={formStars >= n} onClick={() => setFormStars(n)} className="cursor-pointer">
                        <Star aria-hidden className={`w-6 h-6 ${formStars >= n ? 'fill-[#785a2d] text-[#785a2d]' : 'text-[#d2c4be]'}`} />
                      </button>
                    ))}
                  </span>
                </fieldset>
                <label className="block md:col-span-2">
                  <span className="block text-[10px] uppercase tracking-wider text-[#52443d] mb-1">{t.reviews.messageLabel}</span>
                  <textarea name="text" required rows={3} placeholder={t.reviews.messagePlaceholder} className="w-full bg-[#fff1ea] px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#785a2d] resize-none" />
                </label>
                <div className="md:col-span-2 flex items-center justify-end gap-4">
                  {reviewThanks && <span role="status" className="text-sm text-[#785a2d]">{t.reviews.thanks}</span>}
                  <button type="submit" data-track="cta_review" data-field="reviews.submit" className="inline-flex items-center gap-2 bg-[#110603] text-white px-6 py-3 text-[11px] font-semibold tracking-wider uppercase hover:bg-[#462a16] cursor-pointer">
                    {t.reviews.submit}<Send aria-hidden className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </section>

        {/* Contact */}
        <section data-section="contact" id="lien-he" aria-labelledby="contact-title" className="py-24 px-5 md:px-8">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Reveal variant="fade-right" className="lg:col-span-5 bg-[#fff1ea] p-8 md:p-10">
              <p data-field="contact.label" className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#785a2d] mb-3"><span aria-hidden className="w-10 h-px bg-[#785a2d]" />{t.contact.label}</p>
              <h2 id="contact-title" data-field="contact.title" className="text-3xl italic mb-4">{t.contact.title}</h2>
              <p data-field="contact.subtitle" className="text-sm text-[#52443d] leading-relaxed mb-8">{t.contact.subtitle}</p>
              <address className="not-italic space-y-5 mb-8">
                {[
                  { Icon: MapPin, label: t.contact.addressLabel, value: t.contact.address, key: 'address' },
                  { Icon: Clock, label: t.contact.hoursLabel, value: t.contact.hours, key: 'hours' },
                  { Icon: Phone, label: t.contact.phoneLabel, value: t.contact.phone, key: 'phone' },
                ].map(({ Icon, label, value, key }) => (
                  <p key={key} className="flex items-start gap-4">
                    <span className="w-9 h-9 bg-[#110603] text-white flex items-center justify-center shrink-0"><Icon aria-hidden className="w-4 h-4" /></span>
                    <span>
                      <strong className="block text-sm italic">{label}</strong>
                      <span data-field={`contact.${key}`} className="text-sm text-[#52443d]">{value}</span>
                    </span>
                  </p>
                ))}
              </address>
              <div className="flex flex-wrap gap-3">
                <a
                  data-track="cta_directions"
                  data-field="contact.btnDirections"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.contact.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#785a2d] text-white px-5 py-3 text-[11px] font-semibold tracking-wider uppercase hover:bg-[#8d6b36]"
                >
                  <Navigation aria-hidden className="w-4 h-4" />{t.contact.btnDirections}
                </a>
                <a data-track="cta_call" data-field="contact.btnCall" href={`tel:${t.contact.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 bg-white text-[#462a16] px-5 py-3 text-[11px] font-semibold tracking-wider uppercase hover:bg-[#dac1b6]/50">
                  <Phone aria-hidden className="w-4 h-4" />{t.contact.btnCall}
                </a>
              </div>
            </Reveal>
            <Reveal variant="fade-left" className="lg:col-span-7 relative min-h-[380px] bg-[#e5e5e5] overflow-hidden">
              {t.contact.mapUrl ? (
                <iframe
                  src={toGoogleMapsEmbedUrl(t.contact.mapUrl)}
                  className="absolute inset-0 w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Google Maps"
                  allowFullScreen
                />
              ) : (
                <>
                  <img src={IMG.map} alt={t.contact.mapAlt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                  <p className="absolute top-4 left-4 max-w-[16rem] bg-white p-4 shadow-lg text-xs">
                    <strong data-field="contact.mapCardTitle" className="block uppercase tracking-wider text-[#785a2d] mb-1">{t.contact.mapCardTitle}</strong>
                    <span data-field="contact.mapCardText" className="text-[#52443d]">{t.contact.mapCardText}</span>
                  </p>
                </>
              )}
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer data-section="footer" className="bg-[#fff1ea] pt-16 pb-8 px-5 md:px-8 border-t border-[#d2c4be]/40">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <p className="text-xl font-bold tracking-wide mb-3"><span data-field="nav.brand">{t.nav.brand}</span></p>
            <p data-field="footer.about" className="text-xs text-[#52443d] leading-relaxed mb-4">{t.footer.about}</p>
            <p data-field="footer.coords" className="text-[10px] uppercase tracking-[0.15em] text-[#785a2d]">{t.footer.coords}</p>
          </div>
          <nav aria-label={t.footer.exploreTitle}>
            <h2 className="text-lg italic mb-4">{t.footer.exploreTitle}</h2>
            <ul className="space-y-2 text-sm text-[#52443d]">
              <li><a className="hover:text-[#785a2d]" href="#top">{t.nav.linkHome}</a></li>
              <li><a className="hover:text-[#785a2d]" href="#cau-chuyen">{t.nav.linkStory}</a></li>
              <li><a className="hover:text-[#785a2d]" href="#menu">{t.nav.linkMenu}</a></li>
              <li><a className="hover:text-[#785a2d]" href="#khong-gian">{t.nav.linkSpace}</a></li>
              <li><a className="hover:text-[#785a2d]" href="#danh-gia">{t.nav.linkReviews}</a></li>
            </ul>
          </nav>
          <address className="not-italic">
            <h2 className="text-lg italic mb-4">{t.footer.contactTitle}</h2>
            <ul className="space-y-3 text-sm text-[#52443d]">
              <li className="flex gap-2"><MapPin aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-[#785a2d]" /><span data-field="footer.address">{t.footer.address}</span></li>
              <li className="flex gap-2"><Phone aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-[#785a2d]" /><a data-track="cta_call" href={`tel:${t.footer.phone.replace(/[^\d+]/g, '')}`} data-field="footer.phone">{t.footer.phone}</a></li>
              <li className="flex gap-2"><Mail aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-[#785a2d]" /><a href={`mailto:${t.footer.email}`} data-field="footer.email">{t.footer.email}</a></li>
              <li className="flex gap-2"><Clock aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-[#785a2d]" /><span data-field="footer.hours">{t.footer.hours}</span></li>
            </ul>
          </address>
          <div>
            <h2 className="text-lg italic mb-4">{t.footer.newsTitle}</h2>
            <p data-field="footer.newsText" className="text-xs text-[#52443d] leading-relaxed mb-4">{t.footer.newsText}</p>
            {newsDone ? (
              <p role="status" className="text-sm text-[#785a2d]">{t.footer.newsThanks}</p>
            ) : (
              <form onSubmit={e => { e.preventDefault(); setNewsDone(true); }} className="flex bg-white p-1">
                <input type="email" required placeholder={t.footer.newsPlaceholder} aria-label={t.footer.newsPlaceholder} className="flex-1 min-w-0 px-3 py-2 text-sm outline-none bg-transparent" />
                <button type="submit" data-track="cta_newsletter" className="bg-[#110603] text-white px-4 text-[11px] font-semibold tracking-wider cursor-pointer">{t.footer.newsSubmit}</button>
              </form>
            )}
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto pt-6 border-t border-[#d2c4be]/50 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[#52443d]">
          <small data-field="footer.copy">{t.footer.copy}</small>
          <ul className="flex flex-wrap gap-6 uppercase tracking-wider">
            <li>{t.footer.privacy}</li><li>{t.footer.terms}</li><li>{t.footer.trace}</li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
