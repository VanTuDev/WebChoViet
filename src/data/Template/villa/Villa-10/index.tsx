/**
 * ─── Villa-10 · Hòa Bắc Field Camp — Đà Nẵng ─────────────────────────────────
 * Khu cắm trại / glamping bãi cỏ 5.000m² bên đồng lúa Hòa Bắc (Hòa Vang), có
 * bàn ăn sinh hoạt chung và nhà tắm riêng. Chuyển từ thiết kế Google Stitch
 * (desktop 1440px) → responsive mobile-first.
 *
 * Bản sắc: tông đất nung (#6E3219) + xanh rêu (#394B3D) + vàng đêm (#E5B869),
 * tiêu đề Be Vietnam Pro đậm có chữ nghiêng nhấn màu, nút bo tròn, header nổi trên
 * hero và dải tóm tắt đè lên mép dưới hero.
 *
 * Mọi CTA đặt chỗ dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Tent,
  Sprout,
  Utensils,
  Bath,
  ArrowDown,
  Phone,
  MessageCircle,
  Map as MapIcon,
  ExternalLink,
  Star,
  CalendarCheck,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { MenuPager, createMenuImageResolver, sampleIndexOf } from '../../_shared/menu';
import { RoomPhoto } from '../../_shared/rooms';
import { BookingRequest, prefillBooking, getBookingLabels } from '../../_shared/booking';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgTentRow from './images/tentRow.jpg';
import imgRiceField from './images/riceField.jpg';
import imgDiningArea from './images/diningArea.jpg';
import imgBathroom from './images/bathroom.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/villa.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  storyMain: imgTentRow,
  storyInset: imgRiceField,
  facility1: imgDiningArea,
  facility2: imgBathroom,
  zone1: imgTentRow,
  zone2: imgRiceField,
  zone3: imgHeroBg,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
/** Icon + tông màu nền icon cho dải tóm tắt (2 xanh rêu, 2 đất nung như thiết kế) */
const SUMMARY_ICONS = [
  { Icon: Tent, tone: 'bg-[#DCE6DD] text-[#394B3D]' },
  { Icon: Sprout, tone: 'bg-[#DCE6DD] text-[#394B3D]' },
  { Icon: Utensils, tone: 'bg-[#F5DED6] text-[#6E3219]' },
  { Icon: Bath, tone: 'bg-[#F5DED6] text-[#6E3219]' },
];
const FACILITY_KEYS: ImgKey[] = ['facility1', 'facility2'];
const ZONE_KEYS: ImgKey[] = ['zone1', 'zone2', 'zone3'];
/** Ảnh khu lều theo vị trí (chủ site thêm/bớt khu tuỳ ý) — khu mới chưa có ảnh hiện ô minh hoạ */
const ZONE_IMAGES = { path: 'zones.items', defaults: ZONE_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: ZONE_KEYS };
/** Khu cuối (Glamping) dùng nút đất nung nổi bật, còn lại nút xanh rêu */
const ZONE_CTA_STRONG = [false, false, true];
const PIN_ICONS = [Tent, Sprout];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px]';
const H3 = 'font-bold text-[22px] leading-7';
const LABEL = 'text-xs font-medium uppercase tracking-wider';
const CHIP = 'text-[13px] leading-[18px] font-medium text-[#394B3D] bg-[#DCE6DD] px-3 py-1 rounded-full shrink-0';

export default function Villa10({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG: Record<string, string> = { ...DEFAULT_IMGS, ...images };
  const roomImage = createMenuImageResolver(images);
  const bl = getBookingLabels(activeLang);

  const telHref = `tel:${t.contact.phone.replace(/[^\d+]/g, '')}`;
  const zaloHref = `https://zalo.me/${t.contact.zalo.replace(/\D/g, '')}`;
  const directionsHref = mapsSearchUrl(t.contact.address);

  return (
    // break-keep chỉ cho tiếng Hàn (ngắt dòng theo từ); tiếng Trung không có dấu cách nên giữ mặc định
    <div className={`bg-[#FAF6EE] text-[#29170D] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── 1. Hero toàn khung + header nổi + dải tóm tắt ── */}
      <section id="top" data-section="hero" aria-labelledby="hbc-hero-title" className="relative bg-[#FAF6EE] pb-12">
        <div className="relative max-w-[1440px] mx-auto w-full min-h-[620px] md:min-h-0 md:aspect-[16/9] md:max-h-[740px] overflow-hidden bg-[#1B1410]">
          <img src={IMG.heroBg} alt={`${t.hero.titleStart} ${t.hero.titleAccent} ${t.hero.titleEnd}`} width={1440} height={810} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1B1410]/55 via-[#1B1410]/45 to-[#1B1410]/95" />

          {/* Header nổi trên hero (không sticky) */}
          <header data-section="nav" className="absolute inset-x-0 top-0 z-30">
            <nav className="max-w-[1240px] mx-auto px-5 md:px-12 py-5 md:py-6 flex items-center justify-between gap-4">
              <a href="#top" className="flex items-center gap-2 text-[#FAF6EE] min-w-0">
                <span className="w-9 h-9 rounded-full bg-[#FAF6EE]/95 text-[#394B3D] flex items-center justify-center shrink-0">
                  <Tent aria-hidden className="w-5 h-5" />
                </span>
                <span data-field="nav.brand" className="font-bold text-[22px] leading-7 truncate">{t.nav.brand}</span>
              </a>
              <ul className="hidden lg:flex items-center gap-8 bg-[#1B1410]/65 px-6 py-2.5 rounded-full border border-[#FAF6EE]/15 text-sm font-medium text-[#FAF6EE]">
                <li><a href="#story" data-field="nav.linkStory" className="hover:text-[#E5B869] transition-colors">{t.nav.linkStory}</a></li>
                <li><a href="#facilities" data-field="nav.linkFacilities" className="hover:text-[#E5B869] transition-colors">{t.nav.linkFacilities}</a></li>
                <li><a href="#zones" data-field="nav.linkZones" className="hover:text-[#E5B869] transition-colors">{t.nav.linkZones}</a></li>
                <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#E5B869] transition-colors">{t.nav.linkReviews}</a></li>
                <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#E5B869] transition-colors">{t.nav.linkMap}</a></li>
              </ul>
              <a
                href={zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                data-track="cta_zalo_nav"
                className="hidden sm:inline-flex items-center gap-2 px-6 py-2.5 bg-[#E5B869] text-[#29170D] rounded-full text-sm font-medium hover:brightness-105 transition shrink-0"
              >
                <MessageCircle aria-hidden className="w-4 h-4" />
                <span data-field="nav.cta">{t.nav.cta}</span>
              </a>
            </nav>
          </header>

          <div className="absolute inset-x-0 bottom-20 md:bottom-16 z-20">
            <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="max-w-2xl text-[#FAF6EE]">
                <Reveal as="p" variant="fade-up" className="inline-block bg-[#1B1410]/85 px-3 py-1 rounded-full">
                  <span data-field="hero.eyebrow" className={`${LABEL} text-[#E5B869]`}>{t.hero.eyebrow}</span>
                </Reveal>
                <Reveal
                  as="h1"
                  id="hbc-hero-title"
                  variant="fade-up"
                  delay={100}
                  className="font-bold text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] mt-1 text-balance"
                >
                  <span data-field="hero.titleStart">{t.hero.titleStart}</span>{' '}
                  <em data-field="hero.titleAccent" className="italic font-normal text-[#E5B869]">{t.hero.titleAccent}</em>{' '}
                  <span data-field="hero.titleEnd">{t.hero.titleEnd}</span>
                </Reveal>
                <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base leading-[26px] text-[#FAF6EE]/90 mt-2 max-w-xl text-pretty">
                  {t.hero.subtitle}
                </Reveal>
              </div>
              <Reveal variant="fade-up" delay={300} className="shrink-0">
                <a href="#zones" className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#FAF6EE] text-[#29170D] rounded-full text-sm font-medium hover:bg-white transition-colors">
                  <span data-field="hero.btnZones">{t.hero.btnZones}</span>
                  <ArrowDown aria-hidden className="w-4 h-4" />
                </a>
              </Reveal>
            </div>
          </div>
        </div>

        {/* Dải tóm tắt đè lên mép dưới hero */}
        <div className="max-w-[1140px] mx-auto -mt-10 relative z-30 px-5 md:px-12">
          <Reveal as="ul" variant="fade-up" className="bg-white rounded-lg border border-[#D5C6B8] p-4 md:p-6 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#D5C6B8] shadow-sm">
            {t.summary.map((item, i) => {
              const { Icon, tone } = SUMMARY_ICONS[i] ?? SUMMARY_ICONS[0];
              return (
                <li key={i} className="lg:px-4 flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${tone}`}>
                    <Icon aria-hidden className="w-5 h-5" />
                  </span>
                  <p className="min-w-0">
                    <span data-field={`summary.${i}.title`} className="block text-sm md:text-base font-semibold leading-6">{item.title}</span>
                    <span data-field={`summary.${i}.desc`} className="block text-xs md:text-sm leading-5 text-[#53433E]">{item.desc}</span>
                  </p>
                </li>
              );
            })}
          </Reveal>
        </div>
      </section>

      <main>
        {/* ── 2. Câu chuyện không gian (ảnh chồng lớp + chữ thoáng) ── */}
        <section id="story" data-section="story" aria-labelledby="hbc-story-title" className="py-14 md:py-24 bg-[#FAF6EE] scroll-mt-4">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <Reveal variant="blur-up" className="lg:col-span-7 relative pb-10 pr-10 md:pb-12 md:pr-12">
              <img src={IMG.storyMain} alt={t.story.imageAlt} loading="lazy" className="w-full aspect-[16/11] object-cover rounded-lg" />
              <img
                src={IMG.storyInset}
                alt={t.story.insetAlt}
                loading="lazy"
                className="w-40 md:w-64 aspect-[4/3] object-cover rounded-lg border-4 border-[#FAF6EE] absolute bottom-0 right-0 shadow-md"
              />
            </Reveal>
            <Reveal variant="fade-up" delay={150} className="lg:col-span-5 flex flex-col gap-6 lg:pl-4">
              <div>
                <p data-field="story.label" className={`${LABEL} text-[#394B3D]`}>{t.story.label}</p>
                <h2 id="hbc-story-title" className={`${H2} mt-1`}>
                  <span data-field="story.titleStart">{t.story.titleStart}</span>{' '}
                  <em data-field="story.titleAccent" className="italic font-normal text-[#6E3219]">{t.story.titleAccent}</em>
                </h2>
              </div>
              <p data-field="story.desc" className="text-base leading-[26px] text-[#53433E] text-pretty">{t.story.desc}</p>
              <dl className="border-t border-[#D5C6B8] pt-4 grid grid-cols-2 gap-4">
                {t.story.stats.map((stat, i) => (
                  <div key={i}>
                    <dt data-field={`story.stats.${i}.value`} className="text-[13px] leading-[18px] font-semibold text-[#6E3219] tabular-nums">{stat.value}</dt>
                    <dd data-field={`story.stats.${i}.label`} className="text-sm leading-[22px] text-[#53433E]">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {/* ── 3. Tiện ích sinh hoạt: bàn ăn & nhà tắm riêng ── */}
        <section id="facilities" data-section="facilities" aria-labelledby="hbc-facilities-title" className="py-14 md:py-24 bg-[#F6ECD1] scroll-mt-4">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="facilities.label" className={`${LABEL} text-[#6E3219]`}>{t.facilities.label}</p>
                <h2 id="hbc-facilities-title" data-field="facilities.title" className={`${H2} mt-1`}>{t.facilities.title}</h2>
              </div>
              <p data-field="facilities.note" className="text-sm leading-[22px] text-[#53433E]">{t.facilities.note}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-stretch">
              {t.facilities.items.map((item, i) => (
                <Reveal as="li" key={i} variant="fade-up" delay={i * 150} className="h-full">
                  <article className="bg-white rounded-lg overflow-hidden flex flex-col h-full">
                    <img src={IMG[FACILITY_KEYS[i] ?? 'facility1']} alt={item.title} loading="lazy" className="w-full aspect-[16/10] object-cover" />
                    <div className="p-6 md:p-8 flex flex-col gap-2 flex-1">
                      <header className="flex flex-wrap items-center justify-between gap-2">
                        <h3 data-field={`facilities.items.${i}.title`} className={H3}>{item.title}</h3>
                        <span data-field={`facilities.items.${i}.chip`} className={CHIP}>{item.chip}</span>
                      </header>
                      <p data-field={`facilities.items.${i}.desc`} className="text-sm leading-[22px] text-[#53433E] text-pretty">{item.desc}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 4. Các khu lều & giá ── */}
        <section id="zones" data-section="zones" aria-labelledby="hbc-zones-title" className="py-14 md:py-24 bg-[#FAF6EE] scroll-mt-4">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="zones.label" className={`${LABEL} text-[#394B3D]`}>{t.zones.label}</p>
                <h2 id="hbc-zones-title" data-field="zones.title" className={`${H2} mt-1`}>{t.zones.title}</h2>
              </div>
              <p data-field="zones.priceRange" className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#6E3219]">{t.zones.priceRange}</p>
            </Reveal>
            <MenuPager
              items={t.zones.items}
              pageSize={3}
              mobilePageSize={2}
              path="zones.items"
              unit="room"
              lang={activeLang}
              accent="#394B3D"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                  {page.map((zone, i) => {
                    const idx = start + i;
                    const strong = ZONE_CTA_STRONG[sampleIndexOf(zone, idx)] ?? false;
                    return (
                      <Reveal as="li" key={idx} variant="fade-up" delay={(i % 3) * 120} className="h-full">
                        <article className="bg-white rounded-lg border border-[#D5C6B8] p-5 md:p-6 flex flex-col justify-between gap-4 h-full">
                          <div className="flex flex-col gap-4">
                            <div className="aspect-[4/3] overflow-hidden rounded-md">
                              <RoomPhoto src={roomImage(ZONE_IMAGES, idx, zone)} alt={zone.name} name={zone.name} accent="#394B3D" className="w-full h-full object-cover" />
                            </div>
                            <header className="flex items-start justify-between gap-2">
                              <div>
                                <h3 data-field={`zones.items.${idx}.name`} className={H3}>{zone.name}</h3>
                                <p data-field={`zones.items.${idx}.meta`} className="text-sm leading-[22px] text-[#53433E]">{zone.meta}</p>
                              </div>
                              <p data-field={`zones.items.${idx}.price`} className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#394B3D] shrink-0">{zone.price}</p>
                            </header>
                            <p data-field={`zones.items.${idx}.desc`} className="text-sm leading-[22px] text-[#53433E] text-pretty">{zone.desc}</p>
                          </div>
                          <footer className="flex flex-col gap-2">
                            <a
                              href={zaloHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-track="cta_zalo_zone"
                              className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full text-sm font-medium text-white transition-colors ${
                                strong ? 'bg-[#6E3219] hover:bg-[#370D00]' : 'bg-[#394B3D] hover:bg-[#162419]'
                              }`}
                            >
                              <MessageCircle aria-hidden className="w-4 h-4" />
                              <span data-field={`zones.items.${idx}.cta`}>{zone.cta}</span>
                            </a>
                            <a
                              href="#booking-request"
                              onClick={() => prefillBooking(zone.name)}
                              data-track="room_book"
                              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full text-sm font-medium text-[#394B3D] border border-[#394B3D]/40 hover:bg-[#F6ECD1] transition-colors"
                            >
                              <CalendarCheck aria-hidden className="w-4 h-4" />
                              {bl.bookThis}
                            </a>
                          </footer>
                        </article>
                      </Reveal>
                    );
                  })}
                </ul>
              )}
            />
          </div>
        </section>

        {/* ── Mini ERP — form yêu cầu đặt chỗ (về Dashboard + email chủ site) ── */}
        <BookingRequest
          lang={activeLang}
          rooms={t.zones.items.map(z => z.name)}
          accent="#394B3D"
          hostPhone={t.contact.phone}
          className="py-14 md:py-24 bg-[#F6ECD1] border-t border-[#D5C6B8]"
          innerClassName="max-w-[1240px]"
        />

        {/* ── 5. Đánh giá ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="hbc-reviews-title" className="py-14 md:py-24 bg-[#F4EDE0] border-t border-[#D5C6B8] scroll-mt-4">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={`${LABEL} text-[#6E3219]`}>{t.reviews.label}</p>
                <h2 id="hbc-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
              </div>
              <p data-field="reviews.count" className="text-[13px] leading-[18px] font-medium text-[#394B3D]">{t.reviews.count}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((review, i) => {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 5));
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                    <article className="bg-white rounded-lg p-6 md:p-8 flex flex-col justify-between gap-4 h-full">
                      <div className="flex flex-col gap-2">
                        <p className="flex items-center gap-1 text-[#7D5700]" aria-label={`${rating}/5`}>
                          {Array.from({ length: 5 }).map((_, s) => (
                            <Star key={s} aria-hidden className={`w-4 h-4 ${s < rating ? 'fill-current' : 'text-[#D5C6B8]'}`} />
                          ))}
                        </p>
                        <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm leading-[22px] text-pretty">
                          &ldquo;{review.quote}&rdquo;
                        </blockquote>
                      </div>
                      <footer className="border-t border-[#D5C6B8] pt-2 flex items-center justify-between gap-2">
                        <cite data-field={`reviews.items.${i}.name`} className="not-italic text-base font-semibold leading-6">{review.name}</cite>
                        <span data-field={`reviews.items.${i}.stay`} className="text-xs font-medium text-[#53433E] text-right">{review.stay}</span>
                      </footer>
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 6. Bản đồ + liên hệ ── */}
        <section id="map" data-section="map" aria-labelledby="hbc-map-title" className="py-14 md:py-24 bg-[#FAF6EE] border-t border-[#D5C6B8] scroll-mt-4">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={`${LABEL} text-[#394B3D]`}>{t.map.label}</p>
              <h2 id="hbc-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
              <p data-field="map.desc" className="text-base leading-[26px] text-[#53433E] text-pretty">{t.map.desc}</p>

              <article id="contact" data-section="contact" aria-labelledby="hbc-contact-title" className="bg-[#394B3D] text-white rounded-lg p-6 md:p-8 flex flex-col gap-4 mt-1 scroll-mt-4">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <h3 id="hbc-contact-title" data-field="contact.title" className="text-base font-semibold leading-6">{t.contact.title}</h3>
                  <a href={telHref} data-track="cta_call_contact_text" className="font-semibold tabular-nums text-[13px] text-[#E5B869] hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </header>
                <div className="grid grid-cols-2 gap-2">
                  <a href={telHref} data-track="cta_call" className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#FAF6EE] text-[#29170D] rounded-full text-sm font-medium hover:bg-white transition-colors">
                    <Phone aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                  </a>
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="cta_zalo"
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#E5B869] text-[#29170D] rounded-full text-sm font-medium hover:brightness-105 transition"
                  >
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnZalo">{t.contact.btnZalo}</span>
                  </a>
                </div>
              </article>
            </Reveal>

            <Reveal variant="zoom-in" delay={150} className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 rounded-lg overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD]">
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                    className="block w-full aspect-[16/10] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                  <figcaption>
                    <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions_map" className="bg-[#1B1410] text-[#FAF6EE] px-6 py-3.5 flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 font-medium min-w-0">
                        <MapIcon aria-hidden className="w-4 h-4 text-[#E5B869] shrink-0" />
                        <span className="truncate">Google Maps · {t.contact.address}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#E5B869] shrink-0">
                        <span data-field="map.barHint">{t.map.barHint}</span>
                        <ExternalLink aria-hidden className="w-3.5 h-3.5" />
                      </span>
                    </a>
                  </figcaption>
                </figure>
              ) : (
                // Fallback khi chủ site chưa dán mapUrl: bản đồ minh hoạ, bấm mở chỉ đường
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_directions_map"
                  aria-label={`Google Maps · ${t.contact.address}`}
                  className="group block relative aspect-[16/10] w-full rounded-lg overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD]/60 hover:border-[#394B3D] transition-colors"
                >
                  <svg className="w-full h-full text-[#394B3D]/25" viewBox="0 0 800 500" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.12" />
                    <path d="M0 310C180 260 360 350 560 280C680 240 750 260 800 240V500H0V310Z" fill="currentColor" fillOpacity="0.25" />
                    <path d="M80 140C280 180 460 110 720 160" stroke="currentColor" strokeWidth="3" strokeDasharray="8 8" />
                  </svg>
                  {t.map.pins.map((pin, i) => {
                    const PinIcon = PIN_ICONS[i] ?? Tent;
                    return (
                      <span
                        key={i}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 bg-white border rounded-full px-4 py-2 flex items-center gap-1 shadow-sm ${
                          i === 0 ? 'top-1/3 left-1/3 border-[#394B3D]' : 'top-1/2 left-2/3 border-[#D5C6B8]'
                        }`}
                      >
                        <PinIcon aria-hidden className={`w-4 h-4 shrink-0 ${i === 0 ? 'text-[#394B3D]' : 'text-[#6E3219]'}`} />
                        <span data-field={`map.pins.${i}`} className="text-xs font-medium whitespace-nowrap">{pin}</span>
                      </span>
                    );
                  })}
                  <span className="absolute inset-x-0 bottom-0 bg-[#1B1410]/90 text-[#FAF6EE] px-4 md:px-6 py-3.5 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-medium min-w-0">
                      <MapIcon aria-hidden className="w-4 h-4 text-[#E5B869] shrink-0" />
                      <span className="truncate">Google Maps · {t.contact.address}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#E5B869] group-hover:underline shrink-0">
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
      <footer data-section="footer" className="bg-[#394B3D] text-white py-8">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p data-field="footer.brand" className="font-bold text-[22px] leading-7">{t.footer.brand}</p>
            <address className="not-italic text-sm text-white/80" data-field="contact.address">{t.contact.address}</address>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={telHref} data-track="cta_call_footer" className="font-semibold tabular-nums inline-flex items-center gap-1 text-[13px] text-[#E5B869] hover:underline">
              <Phone aria-hidden className="w-4 h-4 shrink-0" />
              <span>{t.contact.phone}</span>
            </a>
            <p data-field="footer.copy" className="text-xs font-medium text-white/70">{t.footer.copy}</p>
          </div>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav aria-label={t.contact.title} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-[#FAF6EE]/95 backdrop-blur-sm border-t border-[#D5C6B8]">
        <a href={telHref} data-track="cta_call_mobile" className="inline-flex items-center justify-center gap-2 py-3 rounded-full border border-[#394B3D] text-[#394B3D] text-sm font-medium bg-white">
          <Phone aria-hidden className="w-4 h-4" />
          {t.contact.btnCall}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className="inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#394B3D] text-white text-sm font-medium">
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.contact.btnZalo}
        </a>
      </nav>
    </div>
  );
}
