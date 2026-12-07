/**
 * ─── Restaurant-12 · Quán Nhậu Đèn Dầu — phong cách cổ kính thời xưa ─────────
 * Quán nhậu hoài niệm phố cũ (Hải Châu, Đà Nẵng): sân gạch, tường vôi vàng, đèn dầu
 * thắp thật, mồi lửa than & rượu chum. Chuyển từ thiết kế Google Stitch (1440px)
 * → responsive mobile-first.
 *
 * Bản sắc: nâu gụ (#6E3219) + đỏ đèn lồng (#9E2A2B) + vàng đèn dầu (#E5B869) trên
 * nền đêm (#1B1410) và tường vôi (#F6ECD1). Font Be Vietnam Pro kế thừa từ .tpl-font.
 * Đặt bàn qua Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Flame,
  Clock,
  MapPin,
  Lamp,
  Trees,
  Radio,
  Utensils,
  Wine,
  BookOpen,
  PhoneCall,
  Phone,
  MessageCircle,
  Map as MapIcon,
  ExternalLink,
  Star,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { MenuPager, MenuPhoto, createMenuImageResolver, hasText, pickDishIcon, sampleIndexOf } from '../../_shared/menu';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgCourtyard from './images/courtyard.jpg';
import imgLampCabinet from './images/lampCabinet.jpg';
import imgCharcoalPlatter from './images/charcoalPlatter.jpg';
import imgRiceWineJar from './images/riceWineJar.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/restaurant.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  space1: imgCourtyard,
  space2: imgLampCabinet,
  snack1: imgCharcoalPlatter,
  snack2: imgRiceWineJar,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const INFO_ICONS = [Clock, Flame, MapPin];
const FEATURE_ICONS = [Lamp, Trees, Radio];
const SPACE_KEYS: ImgKey[] = ['space1', 'space2'];
const SNACK_KEYS: ImgKey[] = ['snack1', 'snack2'];
const MENU_ICONS = [Utensils, Wine];
/** Ảnh món mồi theo thứ tự món mẫu (slot "snack1/2" cũ) — món thêm sau không mượn ảnh mẫu */
const SNACK_IMAGES = { path: 'snacks.items', defaults: SNACK_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: SNACK_KEYS };

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const LABEL = 'text-xs font-semibold uppercase tracking-wider';
const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px] text-balance';
const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-md bg-[#6E3219] text-white text-sm font-semibold hover:bg-[#9E2A2B] transition-colors duration-150';
const BTN_GOLD =
  'inline-flex items-center justify-center gap-2 rounded-md bg-[#E5B869] text-[#29170D] text-sm font-semibold hover:bg-[#EFE0B9] transition-colors duration-150';

export default function Restaurant12({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG: Record<string, string> = { ...DEFAULT_IMGS, ...images };
  const resolveImg = createMenuImageResolver(images);
  const menuGroups = Array.isArray(t.menu.groups) ? t.menu.groups : [];

  const telHref = `tel:${t.contact.phone.replace(/[^\d+]/g, '')}`;
  const zaloHref = `https://zalo.me/${t.contact.zalo.replace(/\D/g, '')}`;
  const directionsHref = mapsSearchUrl(t.contact.address);

  return (
    // break-keep chỉ cho tiếng Hàn (ngắt dòng theo từ); tiếng Trung không có dấu cách nên giữ mặc định
    <div className={`bg-[#FAF6EE] text-[#29170D] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── Header dính (KHÔNG bọc Reveal — sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-sm border-b border-[#D5C6B8]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 h-16 md:h-20 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2 min-w-0 shrink-0">
            <span className="w-10 h-10 rounded-md bg-[#6E3219] text-white flex items-center justify-center shrink-0">
              <Flame aria-hidden className="w-5 h-5" />
            </span>
            <span className="flex flex-col min-w-0">
              <span data-field="nav.brand" className="font-bold text-xl leading-none truncate">{t.nav.brand}</span>
              <span data-field="nav.tagline" className="text-xs text-[#53433E] truncate">{t.nav.tagline}</span>
            </span>
          </a>
          <ul className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <li><a href="#space" data-field="nav.linkSpace" className="hover:text-[#6E3219] transition-colors">{t.nav.linkSpace}</a></li>
            <li><a href="#snacks" data-field="nav.linkSnacks" className="hover:text-[#6E3219] transition-colors">{t.nav.linkSnacks}</a></li>
            <li><a href="#menu" data-field="nav.linkMenu" className="hover:text-[#6E3219] transition-colors">{t.nav.linkMenu}</a></li>
            <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#6E3219] transition-colors">{t.nav.linkReviews}</a></li>
            <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#6E3219] transition-colors">{t.nav.linkMap}</a></li>
          </ul>
          <div className="flex items-center gap-3 shrink-0">
            <a href={telHref} data-track="cta_call_nav" className="hidden xl:inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#D5C6B8] bg-white text-sm font-semibold tabular-nums hover:bg-[#EDE3D2] transition-colors">
              <Phone aria-hidden className="w-4 h-4" />
              <span>{t.contact.phone}</span>
            </a>
            <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_PRIMARY} max-sm:hidden px-4 py-2.5`}>
              <MessageCircle aria-hidden className="w-4 h-4" />
              <span data-field="nav.cta">{t.nav.cta}</span>
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero + dải thông tin ── */}
        <section data-section="hero" aria-labelledby="r12-hero-title" className="relative max-w-[1440px] mx-auto overflow-hidden bg-[#1B1410] text-[#FAF6EE]">
          <div className="relative min-h-[560px] md:min-h-[620px] flex items-end">
            <img src={IMG.heroBg} alt={t.hero.title} width={1440} height={620} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B1410]/95 via-[#1B1410]/65 to-[#1B1410]/25" />
            <div className="relative w-full max-w-[1240px] mx-auto px-5 md:px-12 py-14 md:py-24">
              <div className="max-w-2xl flex flex-col gap-5">
                <Reveal as="p" variant="fade-up">
                  <span data-field="hero.badge" className={`${LABEL} inline-block bg-[#1B1410]/85 text-[#E5B869] px-3 py-1 rounded-full`}>{t.hero.badge}</span>
                </Reveal>
                <Reveal as="h1" id="r12-hero-title" variant="fade-up" delay={100} data-field="hero.title" className="font-bold text-[36px] leading-[42px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] text-balance">
                  {t.hero.title}
                </Reveal>
                <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base md:text-lg leading-[28px] text-[#FAF6EE]/90 text-pretty">
                  {t.hero.subtitle}
                </Reveal>
                <Reveal variant="fade-up" delay={300} className="flex flex-wrap items-center gap-3">
                  <a href="#menu" className={`${BTN_GOLD} px-6 py-3`}>
                    <BookOpen aria-hidden className="w-4 h-4" />
                    <span data-field="hero.btnMenu">{t.hero.btnMenu}</span>
                  </a>
                  <a href={telHref} data-track="cta_call_hero" className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#FAF6EE]/35 bg-[#1B1410]/80 text-sm font-semibold hover:bg-[#1B1410] transition-colors">
                    <PhoneCall aria-hidden className="w-4 h-4" />
                    <span data-field="hero.btnCall">{t.hero.btnCall}</span>
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
          <ul className="relative bg-[#1B1410] border-t border-[#53433E] max-w-[1240px] mx-auto px-5 md:px-12 py-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.info.map((it, i) => {
              const Icon = INFO_ICONS[i] ?? Clock;
              return (
                <li key={i} className="flex items-center gap-3">
                  <Icon aria-hidden className="w-5 h-5 text-[#E5B869] shrink-0" />
                  <p className="flex flex-col">
                    <span data-field={`info.${i}.label`} className="text-xs text-[#FAF6EE]/70">{it.label}</span>
                    <span data-field={`info.${i}.value`} className="text-base font-semibold tabular-nums">{it.value}</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── 2. Không gian cổ kính & bộ sưu tập đèn dầu ── */}
        <section id="space" data-section="space" aria-labelledby="r12-space-title" className="py-14 md:py-24 bg-[#F6ECD1] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p data-field="space.label" className={`${LABEL} text-[#6E3219]`}>{t.space.label}</p>
                <h2 id="r12-space-title" data-field="space.title" className={H2}>{t.space.title}</h2>
                <p data-field="space.desc" className="text-base md:text-lg leading-[28px] text-[#53433E] text-pretty">{t.space.desc}</p>
              </div>
              <ul className="flex flex-col gap-4">
                {t.space.features.map((f, i) => {
                  const Icon = FEATURE_ICONS[i] ?? Lamp;
                  return (
                    <li key={i} className="p-4 rounded-lg bg-white border border-[#D5C6B8] flex items-start gap-4">
                      <span className="w-9 h-9 rounded-md bg-[#F5DED6] text-[#370D00] flex items-center justify-center shrink-0">
                        <Icon aria-hidden className="w-5 h-5" />
                      </span>
                      <p className="flex flex-col gap-1">
                        <span data-field={`space.features.${i}.title`} className="text-base font-semibold">{f.title}</span>
                        <span data-field={`space.features.${i}.desc`} className="text-sm text-[#53433E] text-pretty">{f.desc}</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
            <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
              {t.space.photos.map((p, i) => (
                <Reveal as="li" key={i} variant="zoom-in" delay={i * 120}>
                  <figure className="m-0 flex flex-col gap-2">
                    <img src={IMG[SPACE_KEYS[i] ?? 'space1']} alt={p.caption} loading="lazy" className="w-full h-72 md:h-80 object-cover rounded-lg border border-[#D5C6B8]" />
                    <figcaption data-field={`space.photos.${i}.caption`} className="text-sm text-[#53433E]">{p.caption}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 3. Mồi lửa than & rượu chum (nền đêm) ── */}
        <section id="snacks" data-section="snacks" aria-labelledby="r12-snacks-title" className="py-14 md:py-24 bg-[#1B1410] text-[#FAF6EE] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="max-w-xl">
                <p data-field="snacks.label" className={`${LABEL} text-[#E5B869]`}>{t.snacks.label}</p>
                <h2 id="r12-snacks-title" data-field="snacks.title" className={`${H2} mt-1`}>{t.snacks.title}</h2>
              </div>
              <p data-field="snacks.desc" className="text-sm leading-[22px] text-[#FAF6EE]/80 max-w-md text-pretty">{t.snacks.desc}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-stretch">
              {t.snacks.items.map((s, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                  <article className="rounded-lg bg-[#2A1F19] border border-[#53433E] overflow-hidden flex flex-col h-full">
                    <MenuPhoto src={resolveImg(SNACK_IMAGES, i, s)} alt={s.name} tone="dark" className="w-full h-64 md:h-72 object-cover" />
                    <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
                      <div className="flex flex-col gap-1">
                        <h3 data-field={`snacks.items.${i}.name`} className="font-bold text-[22px] leading-[30px]">{s.name}</h3>
                        <p data-field={`snacks.items.${i}.desc`} className="text-sm leading-[22px] text-[#D5C6B8] text-pretty">{s.desc}</p>
                      </div>
                      <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#53433E]">
                        {hasText(s.note) ? <span data-field={`snacks.items.${i}.note`} className="text-xs font-semibold text-[#E5B869]">{s.note}</span> : <span />}
                        <span data-field={`snacks.items.${i}.price`} className="font-semibold tabular-nums">{s.price}</span>
                      </footer>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 4. Thực đơn niêm yết ── */}
        <section id="menu" data-section="menu" aria-labelledby="r12-menu-title" className="py-14 md:py-24 scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <Reveal variant="fade-up" className="flex flex-col gap-2 max-w-xl">
              <p data-field="menu.label" className={`${LABEL} text-[#6E3219]`}>{t.menu.label}</p>
              <h2 id="r12-menu-title" data-field="menu.title" className={H2}>{t.menu.title}</h2>
              <p data-field="menu.desc" className="text-sm md:text-base leading-[24px] text-[#53433E] text-pretty">{t.menu.desc}</p>
            </Reveal>
            {/* 2 nhóm/trang như thiết kế gốc, nhiều nhóm hơn → lật trang; nhóm dài → "Xem thêm" trong nhóm */}
            <MenuPager
              items={menuGroups}
              pageSize={2}
              mobilePageSize={1}
              path="menu.groups"
              unit="group"
              lang={activeLang}
              accent="#6E3219"
              renderPage={(page, start) => (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
                  {page.map((g, n) => {
                    const gi = start + n;
                    // Nhóm mẫu giữ icon thiết kế; nhóm chủ quán thêm → icon đoán theo tên nhóm
                    const sample = sampleIndexOf(g, gi);
                    const Icon = (sample >= 0 ? MENU_ICONS[sample] : undefined) ?? pickDishIcon(g.title, Utensils);
                    const groupItems = Array.isArray(g.items) ? g.items : [];
                    const base = `menu.groups.${gi}.items`;
                    return (
                      <Reveal as="section" key={gi} variant="fade-up" delay={n * 120} aria-labelledby={`r12-menu-g${gi}`} className="p-5 md:p-6 rounded-lg bg-white border border-[#D5C6B8] flex flex-col gap-4">
                        <header className="flex items-center justify-between gap-3 pb-3 border-b border-[#D5C6B8]">
                          <h3 id={`r12-menu-g${gi}`} className="flex items-center gap-2 font-bold text-lg leading-7">
                            <Icon aria-hidden className="w-5 h-5 text-[#6E3219] shrink-0" />
                            <span data-field={`menu.groups.${gi}.title`}>{g.title}</span>
                          </h3>
                          {hasText(t.menu.currency) && <span data-field="menu.currency" className="text-xs font-semibold text-[#53433E] shrink-0">{t.menu.currency}</span>}
                        </header>
                        <MenuPager
                          nested
                          items={groupItems}
                          pageSize={8}
                          path={base}
                          lang={activeLang}
                          accent="#6E3219"
                          renderPage={(rows, rowStart) => (
                            <ul className="flex flex-col gap-4">
                              {rows.map((item, rn) => {
                                const ii = rowStart + rn;
                                return (
                                  <li key={ii} className={`flex items-baseline justify-between gap-4 ${ii < groupItems.length - 1 ? 'pb-3 border-b border-[#D5C6B8]/60' : ''}`}>
                                    <p className="flex flex-col">
                                      <span data-field={`${base}.${ii}.name`} className="text-base font-semibold">{item.name}</span>
                                      {hasText(item.desc) && <span data-field={`${base}.${ii}.desc`} className="text-sm text-[#53433E]">{item.desc}</span>}
                                    </p>
                                    {hasText(item.price) && (
                                      <span data-field={`${base}.${ii}.price`} className="font-semibold tabular-nums text-[#6E3219] shrink-0">{item.price}</span>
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
          </div>
        </section>

        {/* ── 5. Đánh giá khách quen ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="r12-reviews-title" className="py-14 md:py-24 bg-[#F4EDE0] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <Reveal variant="fade-up" className="flex flex-col gap-2 max-w-xl">
              <p data-field="reviews.label" className={`${LABEL} text-[#6E3219]`}>{t.reviews.label}</p>
              <h2 id="r12-reviews-title" data-field="reviews.title" className={H2}>{t.reviews.title}</h2>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((r, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                  <article className="p-6 rounded-lg bg-white border border-[#D5C6B8] flex flex-col justify-between gap-4 h-full">
                    <div className="flex flex-col gap-2">
                      <p className="flex items-center gap-1 text-[#7D5700]" aria-label="5/5">
                        {Array.from({ length: 5 }).map((_, s) => <Star key={s} aria-hidden className="w-4 h-4 fill-current" />)}
                      </p>
                      <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm md:text-base leading-[24px] text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
                    </div>
                    <footer className="pt-3 border-t border-[#D5C6B8] flex items-center justify-between gap-2">
                      <cite data-field={`reviews.items.${i}.name`} className="not-italic text-base font-semibold">{r.name}</cite>
                      <span data-field={`reviews.items.${i}.stay`} className="text-xs text-[#53433E] text-right">{r.stay}</span>
                    </footer>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 6. Bản đồ + giữ bàn ── */}
        <section id="map" data-section="map" aria-labelledby="r12-map-title" className="py-14 md:py-24 scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <Reveal variant="fade-up" className="lg:col-span-7 p-5 md:p-6 rounded-lg bg-[#EFE0B9] border border-[#D5C6B8] flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-1">
                <p data-field="map.label" className={`${LABEL} text-[#6E3219]`}>{t.map.label}</p>
                <h2 id="r12-map-title" data-field="map.title" className="font-bold text-[24px] leading-[32px] md:text-[28px] md:leading-[36px] text-balance">{t.map.title}</h2>
                <p data-field="map.desc" className="text-sm leading-[22px] text-[#29170D]/85 text-pretty">{t.map.desc}</p>
              </div>
              {t.map.mapUrl && (
                <iframe
                  src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                  className="block w-full aspect-[16/9] rounded-md border border-[#D5C6B8]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Google Maps"
                  allowFullScreen
                />
              )}
              <div className="p-5 rounded-md bg-white border border-[#D5C6B8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="flex items-center gap-4">
                  <span className="w-11 h-11 rounded-md bg-[#6E3219] text-white flex items-center justify-center shrink-0">
                    <MapIcon aria-hidden className="w-5 h-5" />
                  </span>
                  <span className="flex flex-col">
                    <span data-field="map.cardTitle" className="text-base font-semibold">{t.map.cardTitle}</span>
                    <span data-field="map.cardSub" className="text-sm text-[#53433E]">{t.map.cardSub}</span>
                  </span>
                </p>
                <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions" className={`${BTN_PRIMARY} px-5 py-2.5 shrink-0`}>
                  <span data-field="map.openLabel">{t.map.openLabel}</span>
                  <ExternalLink aria-hidden className="w-4 h-4" />
                </a>
              </div>
            </Reveal>

            <Reveal
              as="article"
              id="contact"
              data-section="contact"
              variant="fade-up"
              delay={150}
              className="lg:col-span-5 p-6 md:p-8 rounded-lg bg-[#1B1410] text-[#FAF6EE] flex flex-col justify-between gap-6 scroll-mt-20"
            >
              <div className="flex flex-col gap-2">
                <p data-field="booking.label" className={`${LABEL} text-[#E5B869]`}>{t.booking.label}</p>
                <h3 data-field="booking.title" className="font-bold text-[24px] leading-[32px] text-balance">{t.booking.title}</h3>
                <p data-field="booking.desc" className="text-sm leading-[22px] text-[#D5C6B8] text-pretty">{t.booking.desc}</p>
                <address className="not-italic text-sm text-[#D5C6B8]" data-field="contact.address">{t.contact.address}</address>
              </div>
              <div className="flex flex-col gap-3">
                <a href={telHref} data-track="cta_call" className={`${BTN_GOLD} w-full px-6 py-3 tabular-nums`}>
                  <Phone aria-hidden className="w-4 h-4" />
                  <span><span data-field="booking.btnCall">{t.booking.btnCall}</span> {t.contact.phone}</span>
                </a>
                <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo" className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-[#53433E] bg-[#2A1F19] text-sm font-semibold hover:bg-[#352821] transition-colors">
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
            <span className="w-9 h-9 rounded-md bg-[#E5B869] text-[#29170D] flex items-center justify-center shrink-0">
              <Flame aria-hidden className="w-5 h-5" />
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
      <nav aria-label={t.booking.title} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-[#1B1410]/95 backdrop-blur-sm border-t border-[#53433E]">
        <a href={telHref} data-track="cta_call_mobile" className="inline-flex items-center justify-center gap-2 py-3 rounded-md border border-[#E5B869] text-[#E5B869] text-sm font-semibold">
          <Phone aria-hidden className="w-4 h-4" />
          {t.booking.btnCall}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className={`${BTN_GOLD} py-3`}>
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.booking.btnZalo}
        </a>
      </nav>
    </div>
  );
}
