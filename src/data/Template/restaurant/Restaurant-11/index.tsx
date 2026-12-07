/**
 * ─── Restaurant-11 · Quán Ơ Hay — sân vườn đèn vàng ──────────────────────────
 * Quán nhậu sân vườn giăng đèn dây (Sơn Trà, Đà Nẵng): hero chia đôi + ghép ảnh,
 * bento góc vườn, thực đơn 3 nhóm, combo tiệc nhóm, đêm acoustic & happy hour.
 * Chuyển từ thiết kế Google Stitch (1440px) → responsive mobile-first.
 *
 * Bản sắc: xanh rêu (#394B3D) + vàng đèn (#E5B869) + tường vàng đất (#EFE0B9),
 * header dạng viên thuốc nổi, nút bo tròn. Font Be Vietnam Pro kế thừa từ .tpl-font.
 * Đặt bàn qua Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Sparkles,
  Lightbulb,
  CloudRain,
  Flame,
  Utensils,
  Beer,
  Music,
  Check,
  Car,
  BookOpen,
  ArrowRight,
  Navigation,
  Phone,
  MessageCircle,
  MapPin,
  Map as MapIcon,
  ExternalLink,
  Star,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { MenuPager, hasText, pickDishIcon, sampleIndexOf } from '../../_shared/menu';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgHeroSide from './images/heroSide.jpg';
import imgEntrance from './images/entrance.jpg';
import imgLongTable from './images/longTable.jpg';
import imgGardenBar from './images/gardenBar.jpg';
import imgCozyCorner from './images/cozyCorner.jpg';
import imgGrill from './images/grill.jpg';
import imgRibs from './images/ribs.jpg';
import imgBeerTower from './images/beerTower.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/restaurant.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  heroSide: imgHeroSide,
  garden1: imgEntrance,
  garden2: imgLongTable,
  garden3: imgGardenBar,
  garden4: imgCozyCorner,
  menuPhoto1: imgGrill,
  menuPhoto2: imgRibs,
  menuPhoto3: imgBeerTower,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const WIDE_KEYS: ImgKey[] = ['garden1', 'garden2'];
const CARD_KEYS: ImgKey[] = ['garden3', 'garden4'];
const MENU_PHOTO_KEYS: ImgKey[] = ['menuPhoto1', 'menuPhoto2', 'menuPhoto3'];
const MENU_GROUP_STYLE = [
  { Icon: Flame, color: 'text-[#6E3219]' },
  { Icon: Utensils, color: 'text-[#394B3D]' },
  { Icon: Beer, color: 'text-[#7D5700]' },
];
/** Combo giữa nổi bật (viền + nút xanh rêu đặc) */
const COMBO_FEATURED = [false, true, false];
const COMBO_TAG = ['bg-[#DCE6DD] text-[#162419]', 'bg-[#394B3D] text-white', 'bg-[#EFE0B9] text-[#29170D]'];
const EVENT_STYLE = [
  { Icon: Music, iconTone: 'bg-[#6E3219] text-white', card: 'bg-[#F6ECD1]', label: 'text-[#6E3219]', time: 'text-[#6E3219]' },
  { Icon: Sparkles, iconTone: 'bg-[#E5B869] text-[#29170D]', card: 'bg-white', label: 'text-[#7D5700]', time: 'text-[#394B3D]' },
];
const PLACE_ICONS = [MapPin, Car];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const LABEL = 'text-xs font-semibold uppercase tracking-wider';
const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px] text-balance';
const H3 = 'font-bold text-xl leading-7';
const BTN_FOREST =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#394B3D] text-white text-sm font-semibold hover:bg-[#6E3219] transition-colors duration-150';
const BTN_OUTLINE =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#D5C6B8] bg-white text-[#29170D] text-sm font-semibold hover:bg-[#EDE3D2] transition-colors duration-150';

/** Nút combo thường: viền trắng, hover chuyển xanh rêu */
const BTN_COMBO_OUTLINE =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#D5C6B8] bg-white text-[#29170D] text-sm font-semibold hover:bg-[#394B3D] hover:text-white transition-colors duration-150';

export default function Restaurant11({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG: Record<string, string> = { ...DEFAULT_IMGS, ...images };
  const menuGroups = Array.isArray(t.menu.groups) ? t.menu.groups : [];

  const telHref = `tel:${t.contact.phone.replace(/[^\d+]/g, '')}`;
  const zaloHref = `https://zalo.me/${t.contact.zalo.replace(/\D/g, '')}`;
  const directionsHref = mapsSearchUrl(t.contact.address);

  return (
    // break-keep chỉ cho tiếng Hàn (ngắt dòng theo từ); tiếng Trung không có dấu cách nên giữ mặc định
    <div className={`bg-[#FAF6EE] text-[#29170D] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── Header viên thuốc nổi (KHÔNG bọc Reveal — sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 pt-3 pb-2 bg-[#FAF6EE]/90 backdrop-blur-sm">
        <nav className="max-w-[1240px] mx-auto px-4 md:px-12">
          <div className="px-4 md:px-6 h-14 md:h-16 rounded-full bg-white border border-[#D5C6B8] flex items-center justify-between gap-4">
            <a href="#top" className="flex items-center gap-2 min-w-0 shrink-0">
              <span className="w-9 h-9 rounded-full bg-[#E5B869] text-[#29170D] flex items-center justify-center shrink-0">
                <Sparkles aria-hidden className="w-5 h-5" />
              </span>
              <span data-field="nav.brand" className="font-bold text-xl leading-none truncate">{t.nav.brand}</span>
            </a>
            <ul className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <li><a href="#garden" data-field="nav.linkGarden" className="hover:text-[#394B3D] transition-colors">{t.nav.linkGarden}</a></li>
              <li><a href="#menu" data-field="nav.linkMenu" className="hover:text-[#394B3D] transition-colors">{t.nav.linkMenu}</a></li>
              <li><a href="#combo" data-field="nav.linkCombo" className="hover:text-[#394B3D] transition-colors">{t.nav.linkCombo}</a></li>
              <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#394B3D] transition-colors">{t.nav.linkReviews}</a></li>
              <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#394B3D] transition-colors">{t.nav.linkMap}</a></li>
            </ul>
            <div className="flex items-center gap-3 shrink-0">
              <a href={telHref} data-track="cta_call_nav" className="hidden xl:inline-flex items-center gap-1 text-sm font-semibold tabular-nums hover:text-[#394B3D] transition-colors">
                <Phone aria-hidden className="w-4 h-4" />
                <span>{t.contact.phone}</span>
              </a>
              <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_FOREST} px-4 py-2`}>
                <MessageCircle aria-hidden className="w-4 h-4" />
                <span data-field="nav.cta" className="hidden sm:inline">{t.nav.cta}</span>
              </a>
            </div>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero chia đôi + ghép ảnh ── */}
        <section data-section="hero" aria-labelledby="r11-hero-title" className="py-8 md:py-10">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <Reveal as="p" variant="fade-up" className="flex flex-wrap items-center gap-3">
                <span data-field="hero.badge" className={`${LABEL} px-3 py-1 rounded-full bg-[#EFE0B9]`}>{t.hero.badge}</span>
                <span data-field="hero.hours" className="text-xs font-semibold text-[#53433E] tabular-nums">{t.hero.hours}</span>
              </Reveal>
              <Reveal as="h1" id="r11-hero-title" variant="fade-up" delay={100} data-field="hero.title" className="font-bold text-[36px] leading-[42px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] text-balance">
                {t.hero.title}
              </Reveal>
              <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base md:text-lg leading-[28px] text-[#53433E] text-pretty">
                {t.hero.subtitle}
              </Reveal>
              <Reveal variant="fade-up" delay={300} className="flex flex-wrap items-center gap-3">
                <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_hero" className={`${BTN_FOREST} px-6 py-3`}>
                  <MessageCircle aria-hidden className="w-4 h-4" />
                  <span data-field="hero.btnZalo">{t.hero.btnZalo}</span>
                </a>
                <a href="#menu" className={`${BTN_OUTLINE} px-6 py-3`}>
                  <BookOpen aria-hidden className="w-4 h-4" />
                  <span data-field="hero.btnMenu">{t.hero.btnMenu}</span>
                </a>
              </Reveal>
              <Reveal as="p" variant="fade-up" delay={350} className="pt-4 border-t border-[#D5C6B8] flex items-center gap-2 text-[#53433E]">
                <MapPin aria-hidden className="w-4 h-4 shrink-0" />
                <span data-field="contact.address" className="text-sm">{t.contact.address}</span>
              </Reveal>
            </div>
            <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-stretch">
              <Reveal variant="blur-up" className="col-span-12 sm:col-span-8">
                <img src={IMG.heroBg} alt={t.hero.title} width={800} height={460} fetchPriority="high" className="w-full h-72 sm:h-[460px] object-cover rounded-lg border border-[#D5C6B8]" />
              </Reveal>
              <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-4">
                <Reveal variant="zoom-in" delay={150}>
                  <img src={IMG.heroSide} alt={t.hero.cardTitle} loading="lazy" className="w-full h-40 sm:h-56 object-cover rounded-lg border border-[#D5C6B8]" />
                </Reveal>
                <Reveal as="aside" variant="fade-up" delay={250} className="p-4 rounded-lg bg-[#394B3D] text-white flex flex-col justify-between gap-3">
                  <Lightbulb aria-hidden className="w-6 h-6 text-[#E5B869]" />
                  <p className="flex flex-col gap-1">
                    <span data-field="hero.cardTitle" className="font-bold text-lg leading-6">{t.hero.cardTitle}</span>
                    <span data-field="hero.cardDesc" className="text-sm text-white/85">{t.hero.cardDesc}</span>
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Bento góc vườn ── */}
        <section id="garden" data-section="garden" aria-labelledby="r11-garden-title" className="py-14 md:py-24 bg-[#F4EDE0] border-y border-[#D5C6B8] scroll-mt-24">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="max-w-2xl">
                <p data-field="garden.label" className={`${LABEL} text-[#394B3D]`}>{t.garden.label}</p>
                <h2 id="r11-garden-title" data-field="garden.title" className={`${H2} mt-1`}>{t.garden.title}</h2>
              </div>
              <p data-field="garden.desc" className="text-sm leading-[22px] text-[#53433E] max-w-md text-pretty">{t.garden.desc}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              {t.garden.wide.map((w, i) => (
                <Reveal as="li" key={`w${i}`} variant="zoom-in" delay={i * 120} className="md:col-span-6">
                  <figure className="m-0 rounded-lg overflow-hidden border border-[#D5C6B8] bg-[#1B1410] h-full flex flex-col">
                    <img src={IMG[WIDE_KEYS[i] ?? 'garden1']} alt={w.caption} loading="lazy" className="w-full h-64 md:h-80 object-cover" />
                    <figcaption className="p-4 text-[#FAF6EE] flex items-center justify-between gap-3">
                      <span data-field={`garden.wide.${i}.caption`} className="text-base font-semibold">{w.caption}</span>
                      <span data-field={`garden.wide.${i}.tag`} className="text-xs font-semibold text-[#E5B869] shrink-0">{w.tag}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
              {t.garden.cards.map((c, i) => (
                <Reveal as="li" key={`c${i}`} variant="fade-up" delay={i * 120} className="md:col-span-4">
                  <figure className="m-0 rounded-lg overflow-hidden border border-[#D5C6B8] bg-white h-full flex flex-col">
                    <img src={IMG[CARD_KEYS[i] ?? 'garden3']} alt={c.title} loading="lazy" className="w-full h-56 md:h-60 object-cover" />
                    <figcaption className="p-4 flex flex-col gap-1">
                      <span data-field={`garden.cards.${i}.title`} className="text-base font-semibold">{c.title}</span>
                      <span data-field={`garden.cards.${i}.desc`} className="text-sm text-[#53433E]">{c.desc}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
              <Reveal as="li" variant="fade-up" delay={240} className="md:col-span-4 p-6 rounded-lg bg-[#EFE0B9] border border-[#D5C6B8] flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <span className="w-10 h-10 rounded-full bg-[#6E3219] text-white flex items-center justify-center">
                    <CloudRain aria-hidden className="w-5 h-5" />
                  </span>
                  <h3 data-field="garden.rain.title" className={H3}>{t.garden.rain.title}</h3>
                  <p data-field="garden.rain.desc" className="text-sm leading-[22px] opacity-85 text-pretty">{t.garden.rain.desc}</p>
                </div>
                <a href={telHref} data-track="cta_call_garden" className="inline-flex items-center gap-1 text-sm font-semibold text-[#6E3219] hover:underline">
                  <span data-field="garden.rain.cta">{t.garden.rain.cta}</span>
                  <ArrowRight aria-hidden className="w-4 h-4" />
                </a>
              </Reveal>
            </ul>
          </div>
        </section>

        {/* ── 3. Thực đơn 4/8 ── */}
        <section id="menu" data-section="menu" aria-labelledby="r11-menu-title" className="py-14 md:py-24 scroll-mt-24">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <ul className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3 md:gap-4 order-2 lg:order-1">
              {MENU_PHOTO_KEYS.map((key, i) => (
                <Reveal as="li" key={key} variant="zoom-in" delay={i * 100}>
                  <img src={IMG[key]} alt={t.menu.groups[i]?.title ?? t.menu.title} loading="lazy" className="w-full h-28 sm:h-40 lg:h-56 object-cover rounded-lg border border-[#D5C6B8]" />
                </Reveal>
              ))}
            </ul>
            <Reveal variant="fade-up" className="lg:col-span-8 order-1 lg:order-2 p-6 md:p-8 rounded-lg bg-white border border-[#D5C6B8] flex flex-col gap-8">
              <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#D5C6B8]">
                <div>
                  <p data-field="menu.label" className={`${LABEL} text-[#394B3D]`}>{t.menu.label}</p>
                  <h2 id="r11-menu-title" data-field="menu.title" className={`${H2} mt-1`}>{t.menu.title}</h2>
                </div>
                <span data-field="menu.priceNote" className="text-xs font-semibold text-[#53433E]">{t.menu.priceNote}</span>
              </header>
              {/* 3 nhóm/trang như thiết kế gốc, nhiều nhóm hơn → lật trang; nhóm dài → "Xem thêm" trong nhóm */}
              <MenuPager
                items={menuGroups}
                pageSize={3}
                mobilePageSize={2}
                path="menu.groups"
                unit="group"
                lang={activeLang}
                accent="#394B3D"
                renderPage={(page, start) => (
                  <div className="flex flex-col gap-8">
                    {page.map((g, n) => {
                      const gi = start + n;
                      // Nhóm mẫu giữ icon/màu thiết kế; nhóm chủ quán thêm → icon đoán theo tên, màu xoay vòng
                      const sample = sampleIndexOf(g, gi);
                      const style = MENU_GROUP_STYLE[gi % MENU_GROUP_STYLE.length];
                      const Icon = (sample >= 0 ? MENU_GROUP_STYLE[sample]?.Icon : undefined) ?? pickDishIcon(g.title, style.Icon);
                      const groupItems = Array.isArray(g.items) ? g.items : [];
                      const base = `menu.groups.${gi}.items`;
                      return (
                        <section key={gi} aria-labelledby={`r11-menu-g${gi}`} className="flex flex-col gap-4">
                          <h3 id={`r11-menu-g${gi}`} className={`flex items-center gap-2 font-bold text-lg ${style.color}`}>
                            <Icon aria-hidden className="w-5 h-5" />
                            <span data-field={`menu.groups.${gi}.title`}>{g.title}</span>
                          </h3>
                          <MenuPager
                            nested
                            items={groupItems}
                            pageSize={6}
                            path={base}
                            lang={activeLang}
                            accent="#394B3D"
                            renderPage={(rows, rowStart) => (
                              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                {rows.map((item, rn) => {
                                  const ii = rowStart + rn;
                                  return (
                                    <li key={ii} className="flex items-baseline justify-between gap-3 pb-3 border-b border-[#D5C6B8]/60">
                                      <p className="flex flex-col">
                                        <span data-field={`${base}.${ii}.name`} className="text-base font-semibold">{item.name}</span>
                                        {hasText(item.desc) && <span data-field={`${base}.${ii}.desc`} className="text-sm text-[#53433E]">{item.desc}</span>}
                                      </p>
                                      {hasText(item.price) && (
                                        <span data-field={`${base}.${ii}.price`} className="font-semibold tabular-nums text-[#394B3D] shrink-0">{item.price}</span>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          />
                        </section>
                      );
                    })}
                  </div>
                )}
              />
            </Reveal>
          </div>
        </section>

        {/* ── 4. Combo tiệc nhóm & sinh nhật ── */}
        <section id="combo" data-section="combo" aria-labelledby="r11-combo-title" className="py-14 md:py-24 bg-[#DCE6DD] text-[#162419] border-t border-[#D5C6B8] scroll-mt-24">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="max-w-2xl">
                <p data-field="combos.label" className={`${LABEL} text-[#394B3D]`}>{t.combos.label}</p>
                <h2 id="r11-combo-title" data-field="combos.title" className={`${H2} mt-1`}>{t.combos.title}</h2>
              </div>
              <p data-field="combos.desc" className="text-sm leading-[22px] text-[#53433E] max-w-md text-pretty">{t.combos.desc}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.combos.items.map((c, i) => {
                const featured = COMBO_FEATURED[i] ?? false;
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                    <article className={`p-6 rounded-lg bg-white border flex flex-col justify-between gap-6 h-full ${featured ? 'border-[#394B3D]' : 'border-[#D5C6B8]'}`}>
                      <div className="flex flex-col gap-4">
                        <p className="flex items-center justify-between gap-3">
                          <span data-field={`combos.items.${i}.tag`} className={`px-3 py-1 rounded-full text-xs font-semibold ${COMBO_TAG[i] ?? COMBO_TAG[0]}`}>{c.tag}</span>
                          <span data-field={`combos.items.${i}.price`} className="font-semibold text-lg tabular-nums text-[#394B3D]">{c.price}</span>
                        </p>
                        <h3 data-field={`combos.items.${i}.name`} className={`${H3} text-[#29170D]`}>{c.name}</h3>
                        <ul className="flex flex-col gap-1 text-sm text-[#53433E]">
                          {c.includes.map((inc, ii) => (
                            <li key={ii} className="flex items-center gap-2">
                              <Check aria-hidden className="w-4 h-4 text-[#394B3D] shrink-0" />
                              <span data-field={`combos.items.${i}.includes.${ii}`}>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <a
                        href={zaloHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-track="cta_zalo_combo"
                        className={`w-full px-4 py-2.5 ${featured ? BTN_FOREST : BTN_COMBO_OUTLINE}`}
                      >
                        <span data-field={`combos.items.${i}.cta`}>{c.cta}</span>
                      </a>
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 5. Acoustic & Happy hour ── */}
        <section data-section="events" aria-label={`${t.events[0]?.title ?? ''}`} className="py-14 md:py-24">
          <ul className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
            {t.events.map((ev, i) => {
              const s = EVENT_STYLE[i] ?? EVENT_STYLE[0];
              const Icon = s.Icon;
              return (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                  <article className={`p-6 md:p-8 rounded-lg border border-[#D5C6B8] flex flex-col justify-between gap-6 h-full ${s.card}`}>
                    <div className="flex flex-col gap-2">
                      <p className="flex items-center gap-3">
                        <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${s.iconTone}`}>
                          <Icon aria-hidden className="w-5 h-5" />
                        </span>
                        <span data-field={`events.${i}.label`} className={`${LABEL} ${s.label}`}>{ev.label}</span>
                      </p>
                      <h2 data-field={`events.${i}.title`} className="font-bold text-[24px] leading-[32px] md:text-[28px] md:leading-[36px]">{ev.title}</h2>
                      <p data-field={`events.${i}.desc`} className="text-sm leading-[22px] text-[#53433E] text-pretty">{ev.desc}</p>
                    </div>
                    <footer className="pt-4 border-t border-[#D5C6B8] flex items-center justify-between gap-3">
                      <span data-field={`events.${i}.note`} className="text-sm font-semibold">{ev.note}</span>
                      <span data-field={`events.${i}.time`} className={`text-sm font-semibold tabular-nums ${s.time}`}>{ev.time}</span>
                    </footer>
                  </article>
                </Reveal>
              );
            })}
          </ul>
        </section>

        {/* ── 6. Đánh giá (nền tối, 5/7) ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="r11-reviews-title" className="py-14 md:py-24 bg-[#1B1410] text-[#FAF6EE] scroll-mt-24">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal as="figure" variant="fade-up" className="lg:col-span-5 m-0 flex flex-col gap-4">
              <h2 id="r11-reviews-title" data-field="reviews.label" className={`${LABEL} text-[#E5B869]`}>{t.reviews.label}</h2>
              <p className="flex items-center gap-1 text-[#E5B869]" aria-label="5/5">
                {Array.from({ length: 5 }).map((_, s) => <Star key={s} aria-hidden className="w-5 h-5 fill-current" />)}
              </p>
              <blockquote data-field="reviews.featured.quote" className="font-bold text-[22px] leading-[32px] md:text-[26px] md:leading-[36px] text-pretty">&ldquo;{t.reviews.featured.quote}&rdquo;</blockquote>
              <figcaption data-field="reviews.featured.name" className="text-base font-semibold text-[#E5B869]">{t.reviews.featured.name}</figcaption>
            </Reveal>
            <ul className="lg:col-span-7 flex flex-col gap-4">
              {t.reviews.items.map((r, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120}>
                  <figure className="m-0 p-6 rounded-lg bg-[#2A1F19] border border-[#53433E] flex flex-col gap-2">
                    <blockquote data-field={`reviews.items.${i}.quote`} className="text-base leading-[26px] text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
                    <figcaption data-field={`reviews.items.${i}.name`} className="text-xs font-semibold text-[#E5B869]">{r.name}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 7. Bản đồ ── */}
        <section id="map" data-section="map" aria-labelledby="r11-map-title" className="py-14 md:py-24 border-t border-[#D5C6B8] scroll-mt-24">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <p data-field="map.label" className={`${LABEL} text-[#394B3D]`}>{t.map.label}</p>
                <h2 id="r11-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
                <p data-field="map.desc" className="text-sm leading-[22px] text-[#53433E] text-pretty">{t.map.desc}</p>
              </div>
              <ul className="flex flex-col gap-3">
                {t.map.places.map((p, i) => {
                  const Icon = PLACE_ICONS[i] ?? MapPin;
                  return (
                    <li key={i} className="p-4 rounded-lg bg-[#F4EDE0] border border-[#D5C6B8] flex items-start gap-3">
                      <Icon aria-hidden className="w-5 h-5 text-[#394B3D] shrink-0 mt-0.5" />
                      <p className="flex flex-col gap-1">
                        <span data-field={`map.places.${i}.title`} className="text-base font-semibold">{p.title}</span>
                        <span data-field={`map.places.${i}.desc`} className="text-sm text-[#53433E]">{p.desc}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
              <p>
                <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions" className={`${BTN_FOREST} px-6 py-3`}>
                  <Navigation aria-hidden className="w-4 h-4" />
                  <span data-field="map.btnDirections">{t.map.btnDirections}</span>
                </a>
              </p>
            </Reveal>

            <Reveal variant="zoom-in" delay={150} className="lg:col-span-7">
              {t.map.mapUrl ? (
                <iframe
                  src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                  className="block w-full h-full min-h-[380px] rounded-lg border border-[#D5C6B8]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Google Maps"
                  allowFullScreen
                />
              ) : (
                // Fallback khi chủ quán chưa dán mapUrl: thẻ bản đồ minh hoạ, bấm mở chỉ đường
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_directions_map"
                  aria-label={`Google Maps · ${t.contact.address}`}
                  className="group relative h-full min-h-[380px] rounded-lg overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD] p-5 md:p-6 flex flex-col justify-between"
                >
                  <span aria-hidden className="absolute inset-0 opacity-40 pointer-events-none">
                    <span className="absolute top-1/3 inset-x-0 h-3 bg-white" />
                    <span className="absolute top-2/3 inset-x-0 h-2 bg-white" />
                    <span className="absolute left-1/3 inset-y-0 w-3 bg-white" />
                    <span className="absolute right-1/4 inset-y-0 w-4 bg-[#F6E5C0]" />
                  </span>
                  <span className="relative flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1.5 rounded-md bg-white border border-[#D5C6B8] text-xs font-medium inline-flex items-center gap-1 min-w-0">
                      <MapIcon aria-hidden className="w-4 h-4 shrink-0" />
                      <span className="truncate">Google Maps · {t.contact.address}</span>
                    </span>
                    <span className="px-3 py-1.5 rounded-full bg-white border border-[#D5C6B8] text-xs font-semibold text-[#394B3D] group-hover:bg-[#394B3D] group-hover:text-white transition-colors inline-flex items-center gap-1">
                      <span data-field="map.openLabel">{t.map.openLabel}</span>
                      <ExternalLink aria-hidden className="w-3.5 h-3.5" />
                    </span>
                  </span>
                  <span className="relative my-auto flex flex-col items-center gap-2 py-8">
                    <span className="px-4 py-2 rounded-lg bg-[#1B1410] text-[#FAF6EE] flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-[#E5B869] text-[#29170D] flex items-center justify-center shrink-0">
                        <Sparkles aria-hidden className="w-4 h-4" />
                      </span>
                      <span className="flex flex-col">
                        <span data-field="map.pinName" className="text-base font-semibold leading-tight">{t.map.pinName}</span>
                        <span data-field="map.pinSub" className="text-xs text-[#E5B869]">{t.map.pinSub}</span>
                      </span>
                    </span>
                    <span className="w-10 h-10 rounded-full bg-[#9E2A2B] text-white flex items-center justify-center border-2 border-white">
                      <MapPin aria-hidden className="w-5 h-5" />
                    </span>
                  </span>
                  <span className="relative flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D5C6B8]/60">
                    {t.map.landmarks.map((lm, i) => (
                      <span key={i} data-field={`map.landmarks.${i}`} className={`px-2.5 py-1 rounded bg-white text-xs font-medium ${i === t.map.landmarks.length - 1 ? 'text-[#394B3D]' : 'text-[#53433E]'}`}>{lm}</span>
                    ))}
                  </span>
                </a>
              )}
            </Reveal>
          </div>
        </section>

        {/* ── 8. Dải giữ bàn ── */}
        <section id="contact" data-section="contact" aria-labelledby="r11-booking-title" className="py-8 md:py-10 bg-[#EFE0B9] scroll-mt-24">
          <Reveal variant="fade-up" className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-1 max-w-xl">
              <p data-field="booking.label" className={`${LABEL} text-[#6E3219]`}>{t.booking.label}</p>
              <h2 id="r11-booking-title" data-field="booking.title" className="font-bold text-[22px] leading-[30px] md:text-[28px] md:leading-[36px]">{t.booking.title}</h2>
              <p data-field="booking.desc" className="text-sm text-[#29170D]/85">{t.booking.desc}</p>
            </div>
            <p className="flex flex-wrap items-center gap-3">
              <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions_banner" className={`${BTN_OUTLINE} px-5 py-3`}>
                <MapIcon aria-hidden className="w-4 h-4" />
                <span data-field="booking.btnMap">{t.booking.btnMap}</span>
              </a>
              <a href={telHref} data-track="cta_call" className={`${BTN_FOREST} px-5 py-3 tabular-nums`}>
                <Phone aria-hidden className="w-4 h-4" />
                <span>{t.contact.phone}</span>
              </a>
              <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1B1410] text-[#FAF6EE] text-sm font-semibold hover:bg-[#6E3219] transition-colors">
                <MessageCircle aria-hidden className="w-4 h-4" />
                <span data-field="booking.btnZalo">{t.booking.btnZalo}</span>
              </a>
            </p>
          </Reveal>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer data-section="footer" className="bg-[#1B1410] text-[#FAF6EE] border-t border-[#53433E]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#E5B869] text-[#29170D] flex items-center justify-center shrink-0">
              <Sparkles aria-hidden className="w-5 h-5" />
            </span>
            <p className="flex flex-col">
              <span data-field="footer.brand" className="font-bold text-xl leading-7">{t.footer.brand}</span>
              <span className="text-sm text-[#D5C6B8]">{t.contact.address}</span>
            </p>
          </div>
          <a href={telHref} data-track="cta_call_footer" className="inline-flex items-center gap-2 font-semibold tabular-nums text-[#E5B869] hover:text-[#FAF6EE] transition-colors">
            <Phone aria-hidden className="w-4 h-4" />
            <span>{t.contact.phone}</span>
          </a>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav aria-label={t.booking.title} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-[#FAF6EE]/95 backdrop-blur-sm border-t border-[#D5C6B8]">
        <a href={telHref} data-track="cta_call_mobile" className={`${BTN_OUTLINE} py-3`}>
          <Phone aria-hidden className="w-4 h-4" />
          {t.contact.phone}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className={`${BTN_FOREST} py-3`}>
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.booking.btnZalo}
        </a>
      </nav>
    </div>
  );
}
