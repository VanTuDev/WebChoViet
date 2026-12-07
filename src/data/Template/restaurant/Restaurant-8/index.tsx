/**
 * ─── Restaurant-8 · Bếp Lửa Phố Núi — quán nướng gà & heo tộc ────────────────
 * Quán nướng phố núi (Đà Lạt): gà đồi nướng lu, heo tộc nướng giòn, lẩu & rượu cần,
 * combo nhóm, đêm lửa trại. Chuyển từ thiết kế Google Stitch (1440px) → responsive.
 *
 * Bản sắc: nền đêm than (#1B1410) + vàng lửa (#E5B869) + đỏ đèn lồng (#9E2A2B),
 * tường vàng đất (#EFE0B9). Font Be Vietnam Pro kế thừa từ lớp bọc .tpl-font.
 * Mọi CTA đặt bàn dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Flame,
  Utensils,
  Trees,
  Music,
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
import imgChicken from './images/chicken.jpg';
import imgPork from './images/pork.jpg';
import imgGrill from './images/grill.jpg';
import imgInterior from './images/interior.jpg';
import imgTerrace from './images/terrace.jpg';
import imgCampfire from './images/campfire.jpg';
import imgRiceWine from './images/riceWine.jpg';
import imgHotpot from './images/hotpot.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/restaurant.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  signature1: imgChicken,
  signature2: imgPork,
  menuPhoto1: imgGrill,
  menuPhoto2: imgInterior,
  gallery1: imgTerrace,
  gallery2: imgCampfire,
  gallery3: imgRiceWine,
  gallery4: imgHotpot,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const PILLAR_STYLE = [
  { Icon: Flame, tone: 'bg-[#6E3219] text-white' },
  { Icon: Utensils, tone: 'bg-[#9E2A2B] text-white' },
  { Icon: Trees, tone: 'bg-[#394B3D] text-white' },
];
/** Món đinh: ảnh trái/phải xen kẽ, khung màu riêng */
const SIGNATURE_STYLE = [
  { img: 'signature1' as ImgKey, card: 'bg-[#EFE0B9] text-[#29170D]', accent: 'text-[#6E3219]', photoFirst: true },
  { img: 'signature2' as ImgKey, card: 'bg-[#DCE6DD] text-[#162419]', accent: 'text-[#394B3D]', photoFirst: false },
];
/** Ảnh món đinh theo thứ tự món mẫu (slot "signature1/2" cũ) — món thêm sau không mượn ảnh mẫu */
const SIGNATURE_IMAGES = { path: 'signature', defaults: [imgChicken, imgPork], legacyKeys: ['signature1', 'signature2'] } as const;
const GALLERY_KEYS: ImgKey[] = ['gallery1', 'gallery2', 'gallery3', 'gallery4'];
/** Gallery so le 7/5 — 5/7 (desktop) */
const GALLERY_SPAN = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const LABEL = 'text-xs font-semibold uppercase tracking-wider';
const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px]';
const H3 = 'font-bold text-xl leading-7';
const PRICE = 'font-semibold tabular-nums';
const BTN_GOLD =
  'inline-flex items-center justify-center gap-2 rounded-md bg-[#E5B869] text-[#29170D] text-sm font-semibold hover:bg-[#EFE0B9] transition-colors duration-150';

export default function Restaurant8({ lang = 'vi' }: Props) {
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

      {/* ── Header masthead căn giữa (KHÔNG bọc Reveal — sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#1B1410] text-[#FAF6EE] border-b border-[#53433E]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 h-16 md:h-20 flex items-center justify-between gap-4">
          <ul className="hidden lg:flex items-center gap-6 text-sm font-medium flex-1">
            <li><a href="#grill" data-field="nav.linkGrill" className="hover:text-[#E5B869] transition-colors">{t.nav.linkGrill}</a></li>
            <li><a href="#menu" data-field="nav.linkMenu" className="hover:text-[#E5B869] transition-colors">{t.nav.linkMenu}</a></li>
            <li><a href="#combo" data-field="nav.linkCombo" className="hover:text-[#E5B869] transition-colors">{t.nav.linkCombo}</a></li>
          </ul>
          <a href="#top" className="flex items-center gap-2 min-w-0 shrink-0">
            <span className="w-9 h-9 rounded-md bg-[#9E2A2B] text-white flex items-center justify-center shrink-0">
              <Flame aria-hidden className="w-5 h-5" />
            </span>
            <span data-field="nav.brand" className="font-bold text-xl leading-none truncate">{t.nav.brand}</span>
          </a>
          <div className="flex items-center justify-end gap-6 lg:flex-1">
            <ul className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#E5B869] transition-colors">{t.nav.linkReviews}</a></li>
              <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#E5B869] transition-colors">{t.nav.linkMap}</a></li>
            </ul>
            <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_GOLD} max-sm:hidden px-4 py-2 shrink-0`}>
              <MessageCircle aria-hidden className="w-4 h-4" />
              <span data-field="nav.cta">{t.nav.cta}</span>
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero căn giữa + dải 3 điểm nhấn đè mép dưới ── */}
        <section data-section="hero" aria-labelledby="r8-hero-title" className="relative pb-10">
          <div className="relative max-w-[1440px] mx-auto min-h-[560px] flex items-center justify-center text-center overflow-hidden bg-[#1B1410]">
            <img src={IMG.heroBg} alt={t.hero.title} width={1440} height={720} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1B1410]/70 via-[#1B1410]/65 to-[#1B1410]/90" />
            <div className="relative z-10 max-w-3xl mx-auto px-5 md:px-12 pt-16 pb-24 md:py-24 flex flex-col items-center gap-4 text-[#FAF6EE]">
              <Reveal as="p" variant="fade-up" className="bg-[#1B1410]/85 text-[#E5B869] px-3 py-1 rounded-full">
                <span data-field="hero.eyebrow" className={LABEL}>{t.hero.eyebrow}</span>
              </Reveal>
              <Reveal as="h1" id="r8-hero-title" variant="fade-up" delay={100} data-field="hero.title" className="font-bold text-[36px] leading-[42px] md:text-[60px] md:leading-[68px] tracking-[-0.5px] text-balance">
                {t.hero.title}
              </Reveal>
              <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base md:text-lg leading-[26px] text-[#FAF6EE]/90 max-w-xl text-pretty">
                {t.hero.subtitle}
              </Reveal>
              <Reveal variant="fade-up" delay={300} className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a href="#menu" className={`${BTN_GOLD} px-6 py-3`}>
                  <Flame aria-hidden className="w-4 h-4" />
                  <span data-field="hero.btnMenu">{t.hero.btnMenu}</span>
                </a>
                <a href={telHref} data-track="cta_call_hero" className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#FAF6EE]/40 bg-[#1B1410]/80 text-sm font-semibold tabular-nums hover:bg-[#1B1410] transition-colors">
                  <Phone aria-hidden className="w-4 h-4" />
                  <span>{t.contact.phone}</span>
                </a>
              </Reveal>
            </div>
          </div>

          <div className="relative z-20 max-w-[1240px] mx-auto px-5 md:px-12 -mt-14">
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {t.pillars.map((p, i) => {
                const { Icon, tone } = PILLAR_STYLE[i] ?? PILLAR_STYLE[0];
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 100} className="p-5 md:p-6 rounded-lg bg-white border border-[#D5C6B8] flex items-center gap-4">
                    <span className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${tone}`}>
                      <Icon aria-hidden className="w-5 h-5" />
                    </span>
                    <p>
                      <span data-field={`pillars.${i}.title`} className="block text-base font-semibold leading-6">{p.title}</span>
                      <span data-field={`pillars.${i}.desc`} className="block text-sm leading-[22px] text-[#53433E] tabular-nums">{p.desc}</span>
                    </p>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 2. Món đinh: gà nướng lu & heo tộc (so le ảnh/chữ) ── */}
        <section id="grill" data-section="signature" aria-label={t.nav.linkGrill} className="py-14 md:py-24 scroll-mt-20">
          <ul className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            {t.signature.map((dish, i) => {
              const s = SIGNATURE_STYLE[i] ?? SIGNATURE_STYLE[0];
              return (
                <li key={i} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                  <Reveal variant="zoom-in" className={`lg:col-span-7 ${s.photoFirst ? '' : 'lg:order-2'}`}>
                    <MenuPhoto src={resolveImg(SIGNATURE_IMAGES, i, dish)} alt={dish.name} accent="#6E3219" className="w-full h-64 md:h-96 object-cover rounded-lg border border-[#D5C6B8]" />
                  </Reveal>
                  <Reveal as="article" variant="fade-up" delay={120} className={`lg:col-span-5 p-6 md:p-8 rounded-lg border border-[#D5C6B8] flex flex-col justify-between gap-4 ${s.card}`}>
                    <div className="flex flex-col gap-2">
                      <p data-field={`signature.${i}.label`} className={`${LABEL} ${s.accent}`}>{dish.label}</p>
                      <h2 data-field={`signature.${i}.name`} className="font-bold text-[26px] leading-[34px] md:text-[30px] md:leading-[38px]">{dish.name}</h2>
                      <p data-field={`signature.${i}.desc`} className="text-sm md:text-base leading-[24px] opacity-85 text-pretty">{dish.desc}</p>
                    </div>
                    <footer className="pt-4 border-t border-[#D5C6B8] flex items-center justify-between gap-3">
                      <span data-field={`signature.${i}.note`} className="text-sm font-medium">{dish.note}</span>
                      <span data-field={`signature.${i}.price`} className={`${PRICE} text-lg ${s.accent}`}>{dish.price}</span>
                    </footer>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── 3. Thực đơn (bảng than tối 4/8) ── */}
        <section id="menu" data-section="menu" aria-labelledby="r8-menu-title" className="py-14 md:py-24 bg-[#1B1410] text-[#FAF6EE] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <Reveal variant="fade-up" className="lg:col-span-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p data-field="menu.label" className={`${LABEL} text-[#E5B869]`}>{t.menu.label}</p>
                <h2 id="r8-menu-title" data-field="menu.title" className={H2}>{t.menu.title}</h2>
                <p data-field="menu.desc" className="text-sm leading-[22px] text-[#D5C6B8] text-pretty">{t.menu.desc}</p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                <img src={IMG.menuPhoto1} alt={t.menu.groups[0]?.title ?? t.menu.title} loading="lazy" className="w-full h-40 md:h-56 object-cover rounded-lg border border-[#53433E]" />
                <img src={IMG.menuPhoto2} alt={t.menu.title} loading="lazy" className="w-full h-40 md:h-56 object-cover rounded-lg border border-[#53433E]" />
              </div>
            </Reveal>
            {/* Lật theo NHÓM món (4 nhóm/trang như thiết kế gốc); nhóm dài tự gọn bằng "Xem thêm" trong thẻ */}
            <MenuPager
              className="lg:col-span-8"
              items={menuGroups}
              pageSize={4}
              mobilePageSize={2}
              path="menu.groups"
              unit="group"
              lang={activeLang}
              accent="#E5B869"
              tone="dark"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-stretch">
                  {page.map((g, n) => {
                    const gi = start + n;
                    const groupItems = Array.isArray(g.items) ? g.items : [];
                    const base = `menu.groups.${gi}.items`;
                    return (
                      <Reveal as="li" key={gi} variant="fade-up" delay={(n % 2) * 120} className="p-5 md:p-6 rounded-lg bg-[#2A1F19] border border-[#53433E] flex flex-col gap-4">
                        <h3 data-field={`menu.groups.${gi}.title`} className={`${H3} text-[#E5B869] pb-2 border-b border-[#53433E]`}>{g.title}</h3>
                        <MenuPager
                          nested
                          items={groupItems}
                          pageSize={8}
                          path={base}
                          lang={activeLang}
                          accent="#E5B869"
                          tone="dark"
                          renderPage={(rows, rowStart) => (
                            <ul className="flex flex-col gap-3">
                              {rows.map((item, rn) => {
                                const ii = rowStart + rn;
                                return (
                                  <li key={ii} className="flex items-baseline justify-between gap-3">
                                    <span data-field={`${base}.${ii}.name`} className="text-base font-medium">{item.name}</span>
                                    {hasText(item.price) && (
                                      <span data-field={`${base}.${ii}.price`} className={`${PRICE} text-[#E5B869] shrink-0`}>{item.price}</span>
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
                </ul>
              )}
            />
          </div>
        </section>

        {/* ── 4. Đêm lửa trại + combo nhóm ── */}
        <section id="combo" data-section="combo" aria-labelledby="r8-combo-title" className="py-14 md:py-24 scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <Reveal as="article" variant="fade-up" className="lg:col-span-4 p-6 md:p-8 rounded-lg bg-[#6E3219] text-white flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <span className="w-10 h-10 rounded-full bg-[#E5B869] text-[#29170D] flex items-center justify-center">
                  <Music aria-hidden className="w-5 h-5" />
                </span>
                <p data-field="combo.night.label" className={`${LABEL} text-[#E5B869]`}>{t.combo.night.label}</p>
                <h2 id="r8-combo-title" data-field="combo.night.title" className="font-bold text-[26px] leading-[34px]">{t.combo.night.title}</h2>
                <p data-field="combo.night.desc" className="text-sm leading-[22px] text-white/90 text-pretty">{t.combo.night.desc}</p>
              </div>
              <footer className="pt-4 border-t border-white/20 flex items-center justify-between">
                <span data-field="combo.night.note" className="text-sm font-semibold">{t.combo.night.note}</span>
                <Flame aria-hidden className="w-5 h-5 text-[#E5B869]" />
              </footer>
            </Reveal>
            <ul className="lg:col-span-8 flex flex-col gap-6 justify-between">
              {t.combo.items.map((c, i) => (
                <Reveal
                  as="li"
                  key={i}
                  variant="fade-up"
                  delay={i * 120}
                  className={`p-5 md:p-6 rounded-lg bg-white border flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 ${i === 1 ? 'border-[#6E3219]' : 'border-[#D5C6B8]'}`}
                >
                  <article className="flex flex-col gap-1 max-w-lg">
                    <p className="flex flex-wrap items-center gap-3">
                      <span data-field={`combo.items.${i}.tag`} className={`px-3 py-1 rounded-full text-xs font-semibold ${i === 1 ? 'bg-[#6E3219] text-white' : 'bg-[#EFE0B9] text-[#29170D]'}`}>{c.tag}</span>
                      <span data-field={`combo.items.${i}.price`} className={`${PRICE} text-lg text-[#6E3219]`}>{c.price}</span>
                    </p>
                    <h3 data-field={`combo.items.${i}.name`} className={H3}>{c.name}</h3>
                    <p data-field={`combo.items.${i}.desc`} className="text-sm leading-[22px] text-[#53433E]">{c.desc}</p>
                  </article>
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="cta_zalo_combo"
                    className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md text-sm font-semibold text-white transition-colors shrink-0 ${i === 1 ? 'bg-[#1B1410] hover:bg-[#6E3219]' : 'bg-[#6E3219] hover:bg-[#9E2A2B]'}`}
                  >
                    <span data-field={`combo.items.${i}.cta`}>{c.cta}</span>
                  </a>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 5. Hình ảnh tại quán (so le 7/5) ── */}
        <section id="gallery" data-section="gallery" aria-labelledby="r8-gallery-title" className="py-14 md:py-24 bg-[#F4EDE0] border-t border-[#D5C6B8]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col gap-8">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="max-w-2xl">
                <p data-field="gallery.label" className={`${LABEL} text-[#6E3219]`}>{t.gallery.label}</p>
                <h2 id="r8-gallery-title" data-field="gallery.title" className={`${H2} mt-1 text-balance`}>{t.gallery.title}</h2>
              </div>
              <p data-field="gallery.desc" className="text-sm leading-[22px] text-[#53433E] max-w-md text-pretty">{t.gallery.desc}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
              {GALLERY_KEYS.map((key, i) => {
                const caption = t.gallery.items[i]?.caption ?? t.gallery.title;
                return (
                  <Reveal as="li" key={key} variant="zoom-in" delay={(i % 2) * 120} className={GALLERY_SPAN[i]}>
                    <figure className="m-0 flex flex-col gap-2">
                      <img src={IMG[key]} alt={caption} loading="lazy" className="w-full h-64 md:h-80 object-cover rounded-lg border border-[#D5C6B8]" />
                      <figcaption data-field={`gallery.items.${i}.caption`} className="text-sm text-[#53433E]">{caption}</figcaption>
                    </figure>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 6. Đánh giá ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="r8-reviews-title" className="py-14 md:py-24 bg-[#F6ECD1] border-y border-[#D5C6B8] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-4 flex flex-col gap-2">
              <h2 id="r8-reviews-title" data-field="reviews.label" className={`${LABEL} text-[#6E3219]`}>{t.reviews.label}</h2>
              <p className="flex items-baseline gap-2">
                <span data-field="reviews.score" className="font-bold text-[48px] leading-none md:text-[60px] text-[#6E3219] tabular-nums">{t.reviews.score}</span>
                <span data-field="reviews.scoreSuffix" className="text-base text-[#53433E]">{t.reviews.scoreSuffix}</span>
              </p>
              <p className="flex gap-1 text-[#7D5700]" aria-label="5/5">
                {Array.from({ length: 5 }).map((_, s) => <Star key={s} aria-hidden className="w-4 h-4 fill-current" />)}
              </p>
              <p data-field="reviews.desc" className="text-sm leading-[22px] text-[#53433E] text-pretty">{t.reviews.desc}</p>
            </Reveal>
            <ul className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {t.reviews.items.map((r, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                  <figure className="m-0 p-6 rounded-lg bg-white border border-[#D5C6B8] flex flex-col justify-between gap-4 h-full">
                    <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm md:text-base leading-[24px] text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
                    <figcaption data-field={`reviews.items.${i}.name`} className="text-base font-semibold text-[#6E3219]">{r.name}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 7. Bản đồ + đặt bàn ── */}
        <section id="map" data-section="map" aria-labelledby="r8-booking-title" className="py-14 md:py-24 scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <Reveal variant="zoom-in" className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 h-full min-h-[340px] rounded-lg overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD] flex flex-col">
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                    className="block w-full flex-1 min-h-[300px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                  <figcaption>
                    <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions_map" className="bg-[#1B1410] text-[#FAF6EE] px-5 py-3 flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 min-w-0"><MapIcon aria-hidden className="w-4 h-4 text-[#E5B869] shrink-0" /><span className="truncate">{t.contact.address}</span></span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#E5B869] shrink-0"><span data-field="map.openLabel">{t.map.openLabel}</span><ExternalLink aria-hidden className="w-3.5 h-3.5" /></span>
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
                  className="group relative h-full min-h-[340px] rounded-lg overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD] p-5 md:p-6 flex flex-col justify-between"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1.5 rounded-md bg-white border border-[#D5C6B8] text-xs font-medium inline-flex items-center gap-1 min-w-0">
                      <MapIcon aria-hidden className="w-4 h-4 shrink-0" />
                      <span className="truncate">Google Maps · {t.contact.address}</span>
                    </span>
                    <span className="px-3 py-1.5 rounded-full bg-white border border-[#D5C6B8] text-xs font-semibold text-[#394B3D] group-hover:bg-[#394B3D] group-hover:text-white transition-colors inline-flex items-center gap-1">
                      <span data-field="map.openLabel">{t.map.openLabel}</span>
                      <ExternalLink aria-hidden className="w-3.5 h-3.5" />
                    </span>
                  </span>
                  <span className="my-auto flex flex-col items-center gap-2 py-6">
                    <span className="px-4 py-2 rounded-lg bg-[#1B1410] text-[#FAF6EE] flex items-center gap-2">
                      <Flame aria-hidden className="w-4 h-4 text-[#E5B869]" />
                      <span data-field="map.pinName" className="text-base font-semibold">{t.map.pinName}</span>
                    </span>
                    <span className="w-10 h-10 rounded-full bg-[#9E2A2B] text-white flex items-center justify-center border-2 border-white">
                      <MapPin aria-hidden className="w-5 h-5" />
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D5C6B8]/60">
                    {t.map.landmarks.map((lm, i) => (
                      <span key={i} data-field={`map.landmarks.${i}`} className={`px-2.5 py-1 rounded bg-white text-xs font-medium ${i === 1 ? 'text-[#394B3D]' : 'text-[#53433E]'}`}>{lm}</span>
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
              className="lg:col-span-5 p-6 md:p-8 rounded-lg bg-[#1B1410] text-[#FAF6EE] flex flex-col justify-between gap-6 scroll-mt-20"
            >
              <div className="flex flex-col gap-2">
                <p data-field="booking.label" className={`${LABEL} text-[#E5B869]`}>{t.booking.label}</p>
                <h2 id="r8-booking-title" data-field="booking.title" className="font-bold text-[26px] leading-[34px]">{t.booking.title}</h2>
                <p data-field="booking.desc" className="text-sm leading-[22px] text-[#D5C6B8] text-pretty">{t.booking.desc}</p>
                <address className="not-italic text-sm text-[#D5C6B8]" data-field="contact.address">{t.contact.address}</address>
              </div>
              <div className="flex flex-col gap-3">
                <a href={telHref} data-track="cta_call" className={`${BTN_GOLD} w-full px-6 py-3 tabular-nums`}>
                  <Phone aria-hidden className="w-4 h-4" />
                  <span><span data-field="booking.btnCall">{t.booking.btnCall}</span> {t.contact.phone}</span>
                </a>
                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_zalo"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border border-[#53433E] bg-[#2A1F19] text-sm font-semibold hover:bg-[#352821] transition-colors"
                >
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
            <span className="w-9 h-9 rounded-md bg-[#9E2A2B] text-white flex items-center justify-center shrink-0">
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
