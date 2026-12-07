/**
 * ─── Restaurant-9 · Chay Tịnh Tâm — cơm chay cửa thiền ───────────────────────
 * Quán cơm chay thanh tịnh bên sân chùa: tam quan (3 không gian), thực đơn chay
 * dạng cuộn thư, mâm chay ngày Rằm. Chuyển từ thiết kế Google Stitch (1440px) → responsive.
 *
 * Bản sắc: bố cục đối xứng như cổng chùa, nền giấy ngà (#FAF6EE) + vàng đất (#EFE0B9),
 * nâu gụ (#6E3219) + xanh rêu (#394B3D), ảnh khung vòm "tam quan", nút bo tròn.
 * Font Be Vietnam Pro kế thừa từ lớp bọc .tpl-font. Đặt bàn qua Zalo / gọi điện.
 */
import {
  Flower2,
  BookOpen,
  Phone,
  MessageCircle,
  Map as MapIcon,
  ExternalLink,
  Star,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { MenuPager, hasText } from '../../_shared/menu';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgMeditationHall from './images/meditationHall.jpg';
import imgTeaPorch from './images/teaPorch.jpg';
import imgVeganTray from './images/veganTray.jpg';
import imgMushroomHotpot from './images/mushroomHotpot.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/restaurant.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  gate1: imgMeditationHall,
  gate2: imgTeaPorch,
  gate3: imgVeganTray,
  fullMoon: imgMushroomHotpot,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

const GATE_KEYS: ImgKey[] = ['gate1', 'gate2', 'gate3'];
/** Màu tiêu đề + giá từng cột thực đơn (cột 1 nâu gụ, cột 2 xanh rêu) */
const MENU_ACCENT = ['text-[#6E3219]', 'text-[#394B3D]'];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const LABEL = 'text-xs font-semibold uppercase tracking-wider';
const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px] text-balance';
const H3 = 'font-bold text-xl leading-7';
const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#6E3219] text-white text-sm font-semibold hover:bg-[#394B3D] transition-colors duration-150';
const BTN_OUTLINE =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#D5C6B8] bg-white text-[#29170D] text-sm font-semibold hover:bg-[#F6ECD1] transition-colors duration-150';

export default function Restaurant9({ lang = 'vi' }: Props) {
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

      {/* ── Header đối xứng (KHÔNG bọc Reveal — sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-sm border-b border-[#D5C6B8]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 h-16 md:h-20 flex items-center justify-between gap-4">
          <ul className="hidden lg:flex items-center gap-6 text-sm font-medium flex-1">
            <li><a href="#gates" data-field="nav.linkGates" className="hover:text-[#6E3219] transition-colors">{t.nav.linkGates}</a></li>
            <li><a href="#menu" data-field="nav.linkMenu" className="hover:text-[#6E3219] transition-colors">{t.nav.linkMenu}</a></li>
            <li><a href="#full-moon" data-field="nav.linkFullMoon" className="hover:text-[#6E3219] transition-colors">{t.nav.linkFullMoon}</a></li>
          </ul>
          <a href="#top" className="flex items-center gap-2 min-w-0 shrink-0">
            <span className="w-10 h-10 rounded-full bg-[#EFE0B9] text-[#6E3219] border border-[#D5C6B8] flex items-center justify-center shrink-0">
              <Flower2 aria-hidden className="w-5 h-5" />
            </span>
            <span className="flex flex-col min-w-0">
              <span data-field="nav.brand" className="font-bold text-xl leading-none truncate">{t.nav.brand}</span>
              <span data-field="nav.tagline" className="text-xs text-[#53433E] truncate">{t.nav.tagline}</span>
            </span>
          </a>
          <div className="flex items-center justify-end gap-6 lg:flex-1">
            <ul className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#6E3219] transition-colors">{t.nav.linkReviews}</a></li>
              <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#6E3219] transition-colors">{t.nav.linkMap}</a></li>
            </ul>
            <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_PRIMARY} max-sm:hidden px-4 py-2 shrink-0`}>
              <MessageCircle aria-hidden className="w-4 h-4" />
              <span data-field="nav.cta">{t.nav.cta}</span>
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero sân chùa căn giữa ── */}
        <section data-section="hero" aria-labelledby="r9-hero-title" className="py-14 md:py-24 border-b border-[#D5C6B8]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col items-center text-center gap-8">
            <div className="max-w-2xl flex flex-col items-center gap-4">
              <Reveal as="p" variant="fade-up" className="px-4 py-1 rounded-full bg-[#EFE0B9] border border-[#D5C6B8]">
                <span data-field="hero.badge" className={LABEL}>{t.hero.badge}</span>
              </Reveal>
              <Reveal as="h1" id="r9-hero-title" variant="fade-up" delay={100} data-field="hero.title" className="font-bold text-[36px] leading-[42px] md:text-[60px] md:leading-[68px] tracking-[-0.5px] text-balance">
                {t.hero.title}
              </Reveal>
              <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base md:text-lg leading-[28px] text-[#53433E] text-pretty">
                {t.hero.subtitle}
              </Reveal>
              <Reveal variant="fade-up" delay={300} className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a href="#menu" className={`${BTN_PRIMARY} px-6 py-3`}>
                  <BookOpen aria-hidden className="w-4 h-4" />
                  <span data-field="hero.btnMenu">{t.hero.btnMenu}</span>
                </a>
                <a href={telHref} data-track="cta_call_hero" className={`${BTN_OUTLINE} px-6 py-3 tabular-nums`}>
                  <Phone aria-hidden className="w-4 h-4" />
                  <span>{t.contact.phone}</span>
                </a>
              </Reveal>
            </div>
            <Reveal variant="blur-up" className="w-full max-w-4xl">
              <img src={IMG.heroBg} alt={t.hero.title} width={1200} height={460} fetchPriority="high" className="w-full h-72 md:h-[460px] object-cover rounded-lg border border-[#D5C6B8]" />
            </Reveal>
            <ul className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {t.info.map((it, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 100} className="p-4 rounded-lg bg-[#F4EDE0] border border-[#D5C6B8] flex flex-col items-center gap-1">
                  <span data-field={`info.${i}.label`} className="text-xs font-semibold text-[#6E3219]">{it.label}</span>
                  <span data-field={`info.${i}.value`} className="text-base font-semibold tabular-nums">{it.value}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 2. Tam quan: 3 không gian khung vòm ── */}
        <section id="gates" data-section="gates" aria-labelledby="r9-gates-title" className="py-14 md:py-24 bg-[#F6ECD1] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col items-center gap-8 md:gap-10">
            <Reveal variant="fade-up" className="text-center max-w-2xl flex flex-col items-center gap-1">
              <p data-field="gates.label" className={`${LABEL} text-[#6E3219]`}>{t.gates.label}</p>
              <h2 id="r9-gates-title" data-field="gates.title" className={H2}>{t.gates.title}</h2>
            </Reveal>
            <ul className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {t.gates.items.map((g, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120}>
                  <article className="flex flex-col items-center text-center gap-4">
                    <img src={IMG[GATE_KEYS[i] ?? 'gate1']} alt={g.name} loading="lazy" className="w-full h-72 md:h-80 object-cover rounded-t-full rounded-b-lg border border-[#D5C6B8]" />
                    <div className="flex flex-col gap-1 px-2">
                      <h3 data-field={`gates.items.${i}.name`} className={H3}>{g.name}</h3>
                      <p data-field={`gates.items.${i}.desc`} className="text-sm leading-[22px] text-[#53433E] text-pretty">{g.desc}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 3. Thực đơn dạng cuộn thư ── */}
        <section id="menu" data-section="menu" aria-labelledby="r9-menu-title" className="py-14 md:py-24 scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col items-center gap-8 md:gap-10">
            <Reveal variant="fade-up" className="text-center max-w-2xl flex flex-col items-center gap-1">
              <p data-field="menu.label" className={`${LABEL} text-[#6E3219]`}>{t.menu.label}</p>
              <h2 id="r9-menu-title" data-field="menu.title" className={H2}>{t.menu.title}</h2>
              <p data-field="menu.desc" className="text-sm md:text-base leading-[24px] text-[#53433E] text-pretty">{t.menu.desc}</p>
            </Reveal>
            {/* Cuộn thư: 2 nhóm/trang như thiết kế gốc, nhiều nhóm hơn → lật trang; nhóm dài → "Xem thêm" trong nhóm */}
            <Reveal variant="fade-up" delay={120} className="w-full max-w-4xl p-6 md:p-8 rounded-lg bg-white border border-[#D5C6B8]">
              <MenuPager
                items={menuGroups}
                pageSize={2}
                mobilePageSize={1}
                path="menu.groups"
                unit="group"
                lang={activeLang}
                accent="#6E3219"
                renderPage={(page, start) => (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {page.map((g, n) => {
                      const gi = start + n;
                      const accent = MENU_ACCENT[gi % MENU_ACCENT.length];
                      const groupItems = Array.isArray(g.items) ? g.items : [];
                      const base = `menu.groups.${gi}.items`;
                      return (
                        <section key={gi} aria-labelledby={`r9-menu-group-${gi}`} className="flex flex-col gap-4">
                          <header className="flex items-center justify-between gap-3 pb-2 border-b border-[#D5C6B8]">
                            <h3 id={`r9-menu-group-${gi}`} data-field={`menu.groups.${gi}.title`} className={`${H3} ${accent}`}>{g.title}</h3>
                            {hasText(t.menu.currency) && <span data-field="menu.currency" className="text-xs font-semibold text-[#53433E]">{t.menu.currency}</span>}
                          </header>
                          <MenuPager
                            nested
                            items={groupItems}
                            pageSize={6}
                            path={base}
                            lang={activeLang}
                            accent="#6E3219"
                            renderPage={(rows, rowStart) => (
                              <ul className="flex flex-col gap-4">
                                {rows.map((item, rn) => {
                                  const ii = rowStart + rn;
                                  return (
                                    <li key={ii} className={`flex items-baseline justify-between gap-3 ${ii < groupItems.length - 1 ? 'pb-3 border-b border-[#D5C6B8]/60' : ''}`}>
                                      <p className="flex flex-col">
                                        <span data-field={`${base}.${ii}.name`} className="text-base font-semibold">{item.name}</span>
                                        {hasText(item.desc) && <span data-field={`${base}.${ii}.desc`} className="text-sm text-[#53433E]">{item.desc}</span>}
                                      </p>
                                      {hasText(item.price) && (
                                        <span data-field={`${base}.${ii}.price`} className={`font-semibold tabular-nums shrink-0 ${accent}`}>{item.price}</span>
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

        {/* ── 4. Mâm chay ngày Rằm & Mùng Một ── */}
        <section id="full-moon" data-section="fullMoon" aria-labelledby="r9-fullmoon-title" className="py-14 md:py-24 bg-[#DCE6DD] text-[#162419] border-y border-[#D5C6B8] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="zoom-in" className="lg:col-span-6">
              <img src={IMG.fullMoon} alt={t.fullMoon.title} loading="lazy" className="w-full h-72 md:h-96 object-cover rounded-lg border border-[#D5C6B8]" />
            </Reveal>
            <Reveal variant="fade-up" delay={120} className="lg:col-span-6 flex flex-col gap-4">
              <p data-field="fullMoon.label" className={`${LABEL} text-[#394B3D]`}>{t.fullMoon.label}</p>
              <h2 id="r9-fullmoon-title" data-field="fullMoon.title" className={H2}>{t.fullMoon.title}</h2>
              <p data-field="fullMoon.desc" className="text-base md:text-lg leading-[28px] text-[#53433E] text-pretty">{t.fullMoon.desc}</p>
              <p className="pt-1 flex flex-wrap items-center gap-4">
                <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_full_moon" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#394B3D] text-white text-sm font-semibold hover:bg-[#6E3219] transition-colors">
                  <MessageCircle aria-hidden className="w-4 h-4" />
                  <span data-field="fullMoon.cta">{t.fullMoon.cta}</span>
                </a>
                <span data-field="fullMoon.note" className="text-sm font-semibold text-[#394B3D]">{t.fullMoon.note}</span>
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── 5. Cảm nhận thực khách ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="r9-reviews-title" className="py-14 md:py-24 scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col items-center gap-8 md:gap-10">
            <Reveal variant="fade-up" className="text-center max-w-xl flex flex-col items-center gap-1">
              <p data-field="reviews.label" className={`${LABEL} text-[#6E3219]`}>{t.reviews.label}</p>
              <h2 id="r9-reviews-title" data-field="reviews.title" className={H2}>{t.reviews.title}</h2>
            </Reveal>
            <ul className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {t.reviews.items.map((r, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                  <figure className="m-0 p-6 rounded-lg bg-[#F4EDE0] border border-[#D5C6B8] flex flex-col justify-between gap-4 h-full">
                    <p className="flex gap-1 text-[#7D5700]" aria-label="5/5">
                      {Array.from({ length: 5 }).map((_, s) => <Star key={s} aria-hidden className="w-4 h-4 fill-current" />)}
                    </p>
                    <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm md:text-base leading-[24px] text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
                    <figcaption data-field={`reviews.items.${i}.name`} className="text-base font-semibold text-[#6E3219]">{r.name}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 6. Bản đồ + đặt bàn ── */}
        <section id="map" data-section="map" aria-labelledby="r9-booking-title" className="py-14 md:py-24 bg-[#F6ECD1] border-t border-[#D5C6B8] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <Reveal variant="zoom-in" className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 h-full min-h-[340px] rounded-lg overflow-hidden border border-[#D5C6B8] bg-white flex flex-col">
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                    className="block w-full flex-1 min-h-[300px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                  <figcaption>
                    <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions_map" className="bg-[#6E3219] text-white px-5 py-3 flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 min-w-0"><MapIcon aria-hidden className="w-4 h-4 shrink-0" /><span className="truncate">{t.contact.address}</span></span>
                      <span className="inline-flex items-center gap-1 text-xs shrink-0"><span data-field="map.openLabel">{t.map.openLabel}</span><ExternalLink aria-hidden className="w-3.5 h-3.5" /></span>
                    </a>
                  </figcaption>
                </figure>
              ) : (
                // Fallback khi chủ quán chưa dán mapUrl: thẻ bản đồ minh hoạ, bấm mở chỉ đường
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_directions_map"
                  aria-label={`Google Maps · ${t.contact.address}`}
                  className="group relative h-full min-h-[340px] rounded-lg overflow-hidden border border-[#D5C6B8] bg-white p-5 md:p-6 flex flex-col justify-between"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1.5 rounded-full bg-[#EFE0B9] text-xs font-medium inline-flex items-center gap-1 min-w-0">
                      <MapIcon aria-hidden className="w-4 h-4 shrink-0" />
                      <span className="truncate">Google Maps · {t.contact.address}</span>
                    </span>
                    <span className="px-3 py-1.5 rounded-full border border-[#D5C6B8] text-xs font-semibold text-[#6E3219] group-hover:bg-[#6E3219] group-hover:text-white transition-colors inline-flex items-center gap-1">
                      <span data-field="map.openLabel">{t.map.openLabel}</span>
                      <ExternalLink aria-hidden className="w-3.5 h-3.5" />
                    </span>
                  </span>
                  <span className="my-auto flex flex-col items-center gap-2 py-6 text-center">
                    <span className="px-4 py-2 rounded-full bg-[#6E3219] text-white flex items-center gap-2">
                      <Flower2 aria-hidden className="w-4 h-4" />
                      <span data-field="map.pinName" className="text-base font-semibold">{t.map.pinName}</span>
                    </span>
                    <span data-field="map.note" className="text-sm text-[#53433E]">{t.map.note}</span>
                  </span>
                  <span className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D5C6B8]">
                    {t.map.landmarks.map((lm, i) => (
                      <span key={i} data-field={`map.landmarks.${i}`} className={`text-xs font-medium ${i === 1 ? 'text-[#6E3219]' : 'text-[#53433E]'}`}>{lm}</span>
                    ))}
                  </span>
                </a>
              )}
            </Reveal>

            <Reveal
              as="article"
              id="contact"
              data-section="contact"
              variant="fade-up"
              delay={150}
              className="lg:col-span-5 p-6 md:p-8 rounded-lg bg-white border border-[#D5C6B8] flex flex-col justify-between gap-6 scroll-mt-20"
            >
              <div className="flex flex-col gap-2">
                <p data-field="booking.label" className={`${LABEL} text-[#6E3219]`}>{t.booking.label}</p>
                <h2 id="r9-booking-title" data-field="booking.title" className="font-bold text-[26px] leading-[34px]">{t.booking.title}</h2>
                <p data-field="booking.desc" className="text-sm leading-[22px] text-[#53433E] text-pretty">{t.booking.desc}</p>
                <address className="not-italic text-sm text-[#53433E]" data-field="contact.address">{t.contact.address}</address>
              </div>
              <div className="flex flex-col gap-3">
                <a href={telHref} data-track="cta_call" className={`${BTN_PRIMARY} w-full px-6 py-3 tabular-nums`}>
                  <Phone aria-hidden className="w-4 h-4" />
                  <span><span data-field="booking.btnCall">{t.booking.btnCall}</span> {t.contact.phone}</span>
                </a>
                <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo" className={`${BTN_OUTLINE} w-full px-6 py-3`}>
                  <MessageCircle aria-hidden className="w-4 h-4" />
                  <span data-field="booking.btnZalo">{t.booking.btnZalo}</span>
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer data-section="footer" className="bg-[#1B1410] text-[#FAF6EE] border-t border-[#53433E]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#E5B869] text-[#29170D] flex items-center justify-center shrink-0">
              <Flower2 aria-hidden className="w-5 h-5" />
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
          {t.booking.btnCall}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className={`${BTN_PRIMARY} py-3`}>
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.booking.btnZalo}
        </a>
      </nav>
    </div>
  );
}
