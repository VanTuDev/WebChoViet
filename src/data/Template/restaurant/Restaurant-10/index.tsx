/**
 * ─── Restaurant-10 · Hải Sản Bờ Kè — quán nhậu tự do ─────────────────────────
 * Quán nhậu hải sản ven biển (Sơn Trà, Đà Nẵng): hải sản tươi sống cân tại hồ, bảng
 * menu niêm yết + ảnh menu thật, sân vườn 1.200m². Chuyển từ thiết kế Google Stitch
 * (1440px) → responsive mobile-first.
 *
 * Bản sắc: navy đêm (#022448 / #101419) + cam vàng (#F49432), nút góc bo 4px.
 * Font Be Vietnam Pro kế thừa từ lớp bọc .tpl-font. Đặt bàn qua Zalo / gọi điện.
 */
import {
  Utensils,
  Check,
  Flame,
  Beer,
  Phone,
  MessageCircle,
  MapPin,
  Map as MapIcon,
  ExternalLink,
  Star,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { MenuPager, MenuPhoto, createMenuImageResolver, hasText } from '../../_shared/menu';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgLiveSeafood from './images/liveSeafood.jpg';
import imgGrilledSeafood from './images/grilledSeafood.jpg';
import imgHotpotBeer from './images/hotpotBeer.jpg';
import imgMenuPage1 from './images/menuPage1.jpg';
import imgMenuPage2 from './images/menuPage2.jpg';
import imgSpace from './images/space.jpg';
import imgTanks from './images/tanks.jpg';
import imgGrillStation from './images/grillStation.jpg';
import imgCheers from './images/cheers.jpg';
import imgFrontage from './images/frontage.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/restaurant.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  highlight1: imgLiveSeafood,
  highlight2: imgGrilledSeafood,
  highlight3: imgHotpotBeer,
  menuPhoto1: imgMenuPage1,
  menuPhoto2: imgMenuPage2,
  space: imgSpace,
  gallery1: imgTanks,
  gallery2: imgGrillStation,
  gallery3: imgCheers,
  gallery4: imgFrontage,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

const HIGHLIGHT_KEYS: ImgKey[] = ['highlight1', 'highlight2', 'highlight3'];
const HIGHLIGHT_ICONS = [[Check, Check], [Flame, Flame], [Beer, Utensils]];
const MENU_PHOTO_KEYS: ImgKey[] = ['menuPhoto1', 'menuPhoto2'];
/** Ảnh trang menu giấy theo thứ tự mẫu — ảnh thứ 3 trở đi chủ quán tự tải, không lặp ảnh mẫu */
const MENU_PHOTO_IMAGES = { path: 'menu.photos', defaults: MENU_PHOTO_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: MENU_PHOTO_KEYS };
const GALLERY_KEYS: ImgKey[] = ['gallery1', 'gallery2', 'gallery3', 'gallery4'];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const LABEL = 'text-xs font-semibold uppercase tracking-wider';
const H2 = 'font-bold text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] tracking-[-0.25px]';
const H3 = 'font-bold text-xl leading-7';
const PRICE = 'font-semibold tabular-nums text-[#022448]';
const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 bg-[#022448] text-white rounded border border-[#022448] hover:bg-[#001C3B] transition-colors duration-150 text-sm font-medium';
const BTN_GOLD =
  'inline-flex items-center justify-center gap-2 bg-[#F49432] text-[#181C22] rounded border border-[#F49432] hover:brightness-105 transition text-sm font-semibold';

export default function Restaurant10({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG: Record<string, string> = { ...DEFAULT_IMGS, ...images };
  const resolveImg = createMenuImageResolver(images);
  const menuGroups = Array.isArray(t.menu.groups) ? t.menu.groups : [];
  const menuPhotos = Array.isArray(t.menu.photos) ? t.menu.photos : [];

  const telHref = `tel:${t.contact.phone.replace(/[^\d+]/g, '')}`;
  const zaloHref = `https://zalo.me/${t.contact.zalo.replace(/\D/g, '')}`;
  const directionsHref = mapsSearchUrl(t.contact.address);

  return (
    // break-keep chỉ cho tiếng Hàn (ngắt dòng theo từ); tiếng Trung không có dấu cách nên giữ mặc định
    <div className={`bg-[#F8F9FF] text-[#181C22] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── Header dính (KHÔNG bọc Reveal — sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#C4C6CF]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 py-3 md:py-4 flex items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded bg-[#022448] text-white flex items-center justify-center shrink-0">
              <Utensils aria-hidden className="w-4 h-4" />
            </span>
            <span data-field="nav.brand" className="font-bold text-xl leading-7 truncate">{t.nav.brand}</span>
          </a>
          <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#43474E]">
            <li><a href="#seafood" data-field="nav.linkSeafood" className="hover:text-[#022448] transition-colors">{t.nav.linkSeafood}</a></li>
            <li><a href="#space" data-field="nav.linkSpace" className="hover:text-[#022448] transition-colors">{t.nav.linkSpace}</a></li>
            <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#022448] transition-colors">{t.nav.linkReviews}</a></li>
            <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#022448] transition-colors">{t.nav.linkMap}</a></li>
          </ul>
          <a href={telHref} data-track="cta_call_nav" className={`${BTN_PRIMARY} max-sm:hidden px-6 py-2.5 shrink-0`}>
            <Phone aria-hidden className="w-4 h-4" />
            <span data-field="nav.cta">{t.nav.cta}</span>
          </a>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero ── */}
        <section data-section="hero" aria-labelledby="r10-hero-title" className="relative">
          <div className="relative max-w-[1440px] mx-auto w-full min-h-[560px] md:min-h-0 md:aspect-[16/9] md:max-h-[660px] overflow-hidden bg-[#101419]">
            <img src={IMG.heroBg} alt={t.hero.title} width={1440} height={810} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101419]/95 via-[#101419]/65 to-[#101419]/20" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="max-w-[1240px] mx-auto px-5 md:px-12 pb-10 md:pb-12 text-[#F8F9FF]">
                <Reveal as="p" variant="fade-up" className="inline-block bg-[#101419]/85 px-3 py-1 rounded-full">
                  <span data-field="hero.badge" className={`${LABEL} text-[#F49432]`}>{t.hero.badge}</span>
                </Reveal>
                <Reveal as="h1" id="r10-hero-title" variant="fade-up" delay={100} data-field="hero.title" className="font-bold text-[32px] leading-[38px] md:text-[52px] md:leading-[60px] tracking-[-0.5px] mt-2 max-w-2xl text-balance">
                  {t.hero.title}
                </Reveal>
                <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base leading-[26px] text-[#F8F9FF]/90 mt-2 max-w-xl text-pretty">
                  {t.hero.subtitle}
                </Reveal>
                <Reveal variant="fade-up" delay={300} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-6">
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_hero" className={`${BTN_GOLD} px-8 py-3.5`}>
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="hero.btnZalo">{t.hero.btnZalo}</span>
                  </a>
                  <a href="#seafood" data-field="hero.btnSeafood" className="inline-flex items-center justify-center px-8 py-3.5 bg-[#F8F9FF] text-[#181C22] rounded border border-[#74777F] text-sm font-medium hover:bg-white transition-colors">
                    {t.hero.btnSeafood}
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Hải sản tươi & mồi nhậu (3 thẻ) ── */}
        <section id="seafood" data-section="highlights" aria-labelledby="r10-hl-title" className="py-14 md:py-24 bg-[#EBEEF6] border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="highlights.label" className={`${LABEL} text-[#8E4E00]`}>{t.highlights.label}</p>
                <h2 id="r10-hl-title" data-field="highlights.title" className={`${H2} mt-1`}>{t.highlights.title}</h2>
              </div>
              <p data-field="highlights.note" className="text-[13px] font-semibold text-[#022448]">{t.highlights.note}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {t.highlights.items.map((item, i) => {
                const icons = HIGHLIGHT_ICONS[i] ?? HIGHLIGHT_ICONS[0];
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={(i % 3) * 120} className="h-full">
                    <article className="bg-white border border-[#C4C6CF] rounded-md overflow-hidden flex flex-col h-full">
                      <img src={IMG[HIGHLIGHT_KEYS[i] ?? 'highlight1']} alt={item.name} loading="lazy" className="w-full aspect-[4/3] object-cover bg-[#EBEEF6]" />
                      <div className="p-6 flex flex-col flex-1 gap-4">
                        <header className="flex items-start justify-between gap-2">
                          <div>
                            <h3 data-field={`highlights.items.${i}.name`} className={H3}>{item.name}</h3>
                            <p data-field={`highlights.items.${i}.meta`} className="text-sm leading-[22px] text-[#43474E] mt-1">{item.meta}</p>
                          </div>
                          <p data-field={`highlights.items.${i}.price`} className={`${PRICE} text-[13px] shrink-0 text-right`}>{item.price}</p>
                        </header>
                        <ul className="flex flex-col gap-1 text-sm leading-[22px] text-[#43474E] border-t border-[#C4C6CF] pt-4">
                          {item.features.map((f, fi) => {
                            const Icon = icons[fi] ?? Check;
                            return (
                              <li key={fi} className="flex items-center gap-2">
                                <Icon aria-hidden className="w-4 h-4 text-[#003A6A] shrink-0" />
                                <span data-field={`highlights.items.${i}.features.${fi}`}>{f}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 3. Bảng menu niêm yết + ảnh menu ── */}
        <section id="menu" data-section="menu" aria-labelledby="r10-menu-title" className="py-14 md:py-24 bg-white border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="menu.label" className={`${LABEL} text-[#8E4E00]`}>{t.menu.label}</p>
                <h2 id="r10-menu-title" data-field="menu.title" className={`${H2} mt-1`}>{t.menu.title}</h2>
              </div>
              <p data-field="menu.note" className="text-[13px] font-semibold text-[#022448]">{t.menu.note}</p>
            </Reveal>
            {/* Bảng niêm yết: 2 nhóm/trang như thiết kế gốc, nhiều nhóm hơn → lật trang; nhóm dài → "Xem thêm" trong nhóm */}
            <MenuPager
              className="mb-8"
              items={menuGroups}
              pageSize={2}
              mobilePageSize={1}
              path="menu.groups"
              unit="group"
              lang={activeLang}
              accent="#022448"
              renderPage={(page, start) => (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  {page.map((g, n) => {
                    const gi = start + n;
                    const groupItems = Array.isArray(g.items) ? g.items : [];
                    const base = `menu.groups.${gi}.items`;
                    return (
                      <Reveal as="section" key={gi} variant="fade-up" delay={n * 120} aria-labelledby={`r10-menu-g${gi}`} className="bg-[#F8F9FF] border border-[#C4C6CF] rounded-md p-5 md:p-6">
                        <h3 id={`r10-menu-g${gi}`} data-field={`menu.groups.${gi}.title`} className={`${H3} text-[#022448] pb-3 border-b border-[#C4C6CF]`}>{g.title}</h3>
                        <MenuPager
                          nested
                          items={groupItems}
                          pageSize={8}
                          path={base}
                          lang={activeLang}
                          accent="#022448"
                          renderPage={(rows, rowStart) => (
                            <ul className="divide-y divide-[#C4C6CF]">
                              {rows.map((item, rn) => {
                                const ii = rowStart + rn;
                                return (
                                  <li key={ii} className="py-3 flex items-center justify-between gap-3">
                                    <span data-field={`${base}.${ii}.name`} className="text-base font-medium">{item.name}</span>
                                    {hasText(item.price) && (
                                      <span data-field={`${base}.${ii}.price`} className={`${PRICE} text-sm shrink-0`}>{item.price}</span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        />
                      </Reveal>
                    );
                  })}
                </div>
              )}
            />
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
              {menuPhotos.map((p, i) => (
                <Reveal as="li" key={i} variant="zoom-in" delay={(i % 2) * 120}>
                  <figure className="m-0 bg-[#F8F9FF] border border-[#C4C6CF] rounded-md overflow-hidden">
                    <MenuPhoto src={resolveImg(MENU_PHOTO_IMAGES, i, p)} alt={p.caption} name={p.caption} accent="#022448" className="w-full aspect-[3/4] object-cover" />
                    <figcaption className="px-5 py-3 flex items-center justify-between gap-3 bg-[#F1F3FC] border-t border-[#C4C6CF]">
                      <span data-field={`menu.photos.${i}.caption`} className="text-base font-semibold">{p.caption}</span>
                      <span data-field={`menu.photos.${i}.page`} className="text-xs text-[#43474E] shrink-0">{p.page}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 4. Không gian 1.200m² + dải 4 ảnh ── */}
        <section id="space" data-section="space" aria-labelledby="r10-space-title" className="py-14 md:py-24 border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <Reveal variant="blur-up" className="lg:col-span-7">
                <img src={IMG.space} alt={t.space.title} loading="lazy" className="w-full aspect-[16/10] object-cover rounded-md border border-[#C4C6CF]" />
              </Reveal>
              <Reveal variant="fade-up" delay={120} className="lg:col-span-5 flex flex-col gap-4">
                <p data-field="space.label" className={`${LABEL} text-[#8E4E00]`}>{t.space.label}</p>
                <h2 id="r10-space-title" data-field="space.title" className={H2}>{t.space.title}</h2>
                <p data-field="space.desc" className="text-base leading-[26px] text-[#43474E] text-pretty">{t.space.desc}</p>
                <dl className="grid grid-cols-2 gap-4 pt-2">
                  {t.space.stats.map((s, i) => (
                    <div key={i} className="bg-[#F1F3FC] border border-[#C4C6CF] rounded p-4">
                      <dt data-field={`space.stats.${i}.value`} className={`${PRICE} text-[13px]`}>{s.value}</dt>
                      <dd data-field={`space.stats.${i}.label`} className="text-sm text-[#43474E]">{s.label}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {GALLERY_KEYS.map((key, i) => {
                const caption = t.space.gallery[i]?.caption ?? t.space.title;
                return (
                  <Reveal as="li" key={key} variant="zoom-in" delay={i * 80}>
                    <figure className="m-0 bg-white border border-[#C4C6CF] rounded-md overflow-hidden h-full">
                      <img src={IMG[key]} alt={caption} loading="lazy" className="w-full aspect-[4/3] object-cover" />
                      <figcaption data-field={`space.gallery.${i}.caption`} className="px-4 py-2.5 text-sm font-medium">{caption}</figcaption>
                    </figure>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 5. Đánh giá (nền tối) ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="r10-reviews-title" className="py-14 md:py-24 bg-[#101419] text-[#F8F9FF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={`${LABEL} text-[#F49432]`}>{t.reviews.label}</p>
                <h2 id="r10-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
              </div>
              <p data-field="reviews.count" className="text-[13px] font-semibold text-[#F49432]">{t.reviews.count}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((r, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                  <article className="bg-white text-[#181C22] rounded-md p-6 flex flex-col justify-between gap-4 h-full">
                    <div className="flex flex-col gap-2">
                      <p className="flex items-center gap-1 text-[#F49432]" aria-label="5/5">
                        {Array.from({ length: 5 }).map((_, s) => <Star key={s} aria-hidden className="w-4 h-4 fill-current" />)}
                      </p>
                      <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm leading-[22px] text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
                    </div>
                    <footer className="border-t border-[#C4C6CF] pt-2 flex items-center justify-between gap-2">
                      <cite data-field={`reviews.items.${i}.name`} className="not-italic text-base font-semibold">{r.name}</cite>
                      <span data-field={`reviews.items.${i}.stay`} className="text-xs text-[#43474E] text-right">{r.stay}</span>
                    </footer>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 6. Bản đồ + đặt bàn ── */}
        <section id="map" data-section="map" aria-labelledby="r10-map-title" className="py-14 md:py-24 border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={`${LABEL} text-[#8E4E00]`}>{t.map.label}</p>
              <h2 id="r10-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
              <p data-field="map.desc" className="text-base leading-[26px] text-[#43474E] text-pretty">{t.map.desc}</p>
              <article id="contact" data-section="contact" aria-labelledby="r10-contact-title" className="bg-[#022448] text-white rounded-md p-5 md:p-6 flex flex-col gap-4 mt-1 scroll-mt-20">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <h3 id="r10-contact-title" data-field="contact.title" className="text-base font-semibold">{t.contact.title}</h3>
                  <a href={telHref} data-track="cta_call_contact_text" className="font-semibold tabular-nums text-[#F49432] hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </header>
                <address className="not-italic text-sm text-white/85" data-field="contact.address">{t.contact.address}</address>
                <div className="grid grid-cols-2 gap-2">
                  <a href={telHref} data-track="cta_call" className={`${BTN_GOLD} py-3 px-4`}>
                    <Phone aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                  </a>
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo" className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#F8F9FF] text-[#181C22] rounded text-sm font-medium hover:bg-white transition-colors">
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnZalo">{t.contact.btnZalo}</span>
                  </a>
                </div>
              </article>
            </Reveal>

            <Reveal variant="zoom-in" delay={150} className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 rounded-md overflow-hidden border border-[#C4C6CF] bg-[#EBEEF6]">
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                    className="block w-full aspect-[16/10] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                  <figcaption>
                    <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions_map" className="bg-[#101419] text-[#F8F9FF] px-6 py-3 flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 min-w-0"><MapIcon aria-hidden className="w-4 h-4 text-[#F49432] shrink-0" /><span className="truncate">Google Maps · {t.contact.address}</span></span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#F49432] shrink-0"><span data-field="map.barHint">{t.map.barHint}</span><ExternalLink aria-hidden className="w-3.5 h-3.5" /></span>
                    </a>
                  </figcaption>
                </figure>
              ) : (
                // Fallback khi chủ quán chưa dán mapUrl: bản đồ minh hoạ, bấm mở chỉ đường
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_directions_map"
                  aria-label={`Google Maps · ${t.contact.address}`}
                  className="group block relative aspect-[16/10] w-full rounded-md overflow-hidden border border-[#C4C6CF] bg-[#EBEEF6] hover:border-[#022448] transition-colors"
                >
                  <svg className="w-full h-full text-[#022448]/20" viewBox="0 0 800 500" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.1" />
                    <path d="M510 0C490 170 540 330 490 500H800V0H510Z" fill="currentColor" fillOpacity="0.28" />
                    <path d="M460 0V500M220 0V500M0 160H460M0 330H460" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  <span className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white border border-[#022448] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
                    <MapPin aria-hidden className="w-4 h-4 text-[#022448] shrink-0" />
                    <span data-field="map.pinName" className="text-xs font-medium whitespace-nowrap">{t.map.pinName}</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-[#101419]/90 text-[#F8F9FF] px-4 md:px-6 py-3 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-medium min-w-0">
                      <MapIcon aria-hidden className="w-4 h-4 text-[#F49432] shrink-0" />
                      <span className="truncate">Google Maps · {t.contact.address}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#F49432] group-hover:underline shrink-0">
                      <span>{t.map.barHint}</span>
                      <ExternalLink aria-hidden className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </a>
              )}
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer data-section="footer" className="bg-[#101419] text-[#F8F9FF] py-8 border-t border-[#C4C6CF]/30">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p data-field="footer.brand" className="font-bold text-xl leading-7">{t.footer.brand}</p>
            <address className="not-italic text-sm text-[#F8F9FF]/80">{t.contact.address}</address>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={telHref} data-track="cta_call_footer" className="inline-flex items-center gap-1 font-semibold tabular-nums text-[#F49432] hover:underline">
              <Phone aria-hidden className="w-4 h-4 shrink-0" />
              <span>{t.contact.phone}</span>
            </a>
            <p data-field="footer.copy" className="text-xs text-[#F8F9FF]/60">{t.footer.copy}</p>
          </div>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav aria-label={t.contact.title} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-white/95 backdrop-blur-sm border-t border-[#C4C6CF]">
        <a href={telHref} data-track="cta_call_mobile" className={`${BTN_GOLD} py-3`}>
          <Phone aria-hidden className="w-4 h-4" />
          {t.contact.btnCall}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className={`${BTN_PRIMARY} py-3`}>
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.contact.btnZalo}
        </a>
      </nav>
    </div>
  );
}
