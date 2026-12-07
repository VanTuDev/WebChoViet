/**
 * ─── Villa-14 · Thông Reo Camp & Homestay — Măng Đen, Tây Nguyên ─────────────
 * Lều glamping + nhà gỗ giữa rừng thông Măng Đen (Kon Plông, Kon Tum), đêm lửa
 * trại & gà nướng cơm lam. Chuyển từ thiết kế Google Stitch (1440px) → responsive.
 *
 * Bản sắc: xanh rừng thông (#394B3D) + nâu đất (#6E3219) + vàng lửa (#E5B869),
 * nền giấy ngà (#FAF6EE), tiêu đề Be Vietnam Pro đậm, section lửa trại nền đêm.
 *
 * Mọi CTA đặt chỗ dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Trees,
  Tent,
  Mountain,
  Flame,
  ShowerHead,
  BedDouble,
  Coffee,
  Wifi,
  ParkingCircle,
  Drumstick,
  Footprints,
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
import imgGlampingTent from './images/glampingTent.jpg';
import imgWoodCabin from './images/woodCabin.jpg';
import imgCampfire from './images/campfire.jpg';
import imgGrilledChicken from './images/grilledChicken.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/villa.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  stay1: imgGlampingTent,
  stay2: imgWoodCabin,
  evening1: imgCampfire,
  evening2: imgGrilledChicken,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const STAY_KEYS: ImgKey[] = ['stay1', 'stay2'];
/** Ảnh lều/nhà gỗ theo vị trí (chủ site thêm/bớt tuỳ ý) — chỗ ở mới chưa có ảnh hiện ô minh hoạ */
const STAY_IMAGES = { path: 'stays.items', defaults: STAY_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: STAY_KEYS };
const STAY_FEATURE_ICONS = [[Tent, Trees], [Mountain, Flame]];
const EVENING_KEYS: ImgKey[] = ['evening1', 'evening2'];
const AMENITY_ICONS = [Flame, ShowerHead, BedDouble, Coffee, Wifi, ParkingCircle, Drumstick, Footprints];
const PIN_ICONS = [Trees, Mountain];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px]';
const H3 = 'font-bold text-[22px] leading-7';
const LABEL = 'text-xs font-medium uppercase tracking-wider';
/** Nút xanh rừng — không chứa class display, nơi dùng tự thêm `inline-flex` */
const BTN_FOREST =
  'items-center justify-center gap-2 bg-[#394B3D] text-white rounded border border-[#394B3D] hover:bg-[#162419] transition-colors duration-150 text-sm font-medium';

export default function Villa14({ lang = 'vi' }: Props) {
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

      {/* ── Header dính (KHÔNG bọc Reveal — transform làm lệch sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-sm border-b border-[#D5C6B8]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 py-3 md:py-4 flex items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded bg-[#394B3D] text-white flex items-center justify-center shrink-0">
              <Trees aria-hidden className="w-4 h-4" />
            </span>
            <span data-field="nav.brand" className="font-bold text-[22px] leading-7 truncate">{t.nav.brand}</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#53433E]">
            <li><a href="#stays" data-field="nav.linkStays" className="hover:text-[#394B3D] transition-colors">{t.nav.linkStays}</a></li>
            <li><a href="#campfire" data-field="nav.linkCampfire" className="hover:text-[#394B3D] transition-colors">{t.nav.linkCampfire}</a></li>
            <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#394B3D] transition-colors">{t.nav.linkReviews}</a></li>
            <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#394B3D] transition-colors">{t.nav.linkMap}</a></li>
          </ul>

          <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_FOREST} hidden sm:inline-flex px-6 py-2.5 shrink-0`}>
            <MessageCircle aria-hidden className="w-4 h-4" />
            <span data-field="nav.cta">{t.nav.cta}</span>
          </a>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero ── */}
        <section data-section="hero" aria-labelledby="trh-hero-title" className="relative">
          <div className="relative max-w-[1440px] mx-auto w-full min-h-[560px] md:min-h-0 md:aspect-[16/9] md:max-h-[660px] overflow-hidden bg-[#1B1410]">
            <img src={IMG.heroBg} alt={t.hero.title} width={1440} height={810} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B1410]/95 via-[#1B1410]/65 to-[#1B1410]/20" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="max-w-[1240px] mx-auto px-5 md:px-12 pb-10 md:pb-12 text-[#FAF6EE]">
                <Reveal as="p" variant="fade-up" data-field="hero.eyebrow" className={`${LABEL} text-[#E5B869]`}>
                  {t.hero.eyebrow}
                </Reveal>
                <Reveal
                  as="h1"
                  id="trh-hero-title"
                  variant="fade-up"
                  delay={100}
                  data-field="hero.title"
                  className="font-bold text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] mt-1 max-w-2xl text-balance"
                >
                  {t.hero.title}
                </Reveal>
                <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base leading-[26px] text-[#FAF6EE]/90 mt-2 max-w-xl text-pretty">
                  {t.hero.subtitle}
                </Reveal>
                <Reveal variant="fade-up" delay={300} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-6">
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="cta_zalo_hero"
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#6E3219] text-white rounded border border-[#6E3219] text-sm font-medium hover:bg-[#370D00] transition-colors"
                  >
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="hero.btnPrimary">{t.hero.btnPrimary}</span>
                  </a>
                  <a
                    href="#campfire"
                    data-field="hero.btnSecondary"
                    className="inline-flex items-center justify-center px-8 py-3.5 bg-[#FAF6EE] text-[#29170D] rounded border border-[#86736D] text-sm font-medium hover:bg-white transition-colors"
                  >
                    {t.hero.btnSecondary}
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Lều trại & nhà gỗ giữa rừng thông ── */}
        <section id="stays" data-section="stays" aria-labelledby="trh-stays-title" className="py-14 md:py-24 bg-[#DCE6DD]/40 border-t border-[#D5C6B8] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="stays.label" className={`${LABEL} text-[#394B3D]`}>{t.stays.label}</p>
                <h2 id="trh-stays-title" data-field="stays.title" className={`${H2} mt-1`}>{t.stays.title}</h2>
              </div>
              <p data-field="stays.priceRange" className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#394B3D]">{t.stays.priceRange}</p>
            </Reveal>
            <MenuPager
              items={t.stays.items}
              pageSize={2}
              mobilePageSize={2}
              path="stays.items"
              unit="room"
              lang={activeLang}
              accent="#394B3D"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                  {page.map((stay, i) => {
                    const idx = start + i;
                    const icons = STAY_FEATURE_ICONS[sampleIndexOf(stay, idx)] ?? STAY_FEATURE_ICONS[0];
                    return (
                      <Reveal as="li" key={idx} variant="fade-up" delay={i * 150} className="h-full">
                        <article className="bg-white border border-[#D5C6B8] rounded-md overflow-hidden flex flex-col h-full">
                          <div className="aspect-[4/3] overflow-hidden bg-[#EDE3D2]">
                            <RoomPhoto src={roomImage(STAY_IMAGES, idx, stay)} alt={stay.name} name={stay.name} accent="#394B3D" className="w-full h-full object-cover" />
                          </div>
                          <div className="p-6 flex flex-col flex-1 gap-4">
                            <header className="flex items-start justify-between gap-2">
                              <div>
                                <h3 data-field={`stays.items.${idx}.name`} className={H3}>{stay.name}</h3>
                                <p data-field={`stays.items.${idx}.meta`} className="text-sm leading-[22px] text-[#53433E] mt-1">{stay.meta}</p>
                              </div>
                              <p data-field={`stays.items.${idx}.price`} className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#394B3D] shrink-0">{stay.price}</p>
                            </header>
                            {(stay.features?.length ?? 0) > 0 && (
                              <ul className="flex flex-col gap-1 text-sm leading-[22px] text-[#53433E] border-t border-[#D5C6B8] pt-4">
                                {stay.features.map((feature, fi) => {
                                  const Icon = icons[fi] ?? Trees;
                                  return (
                                    <li key={fi} className="flex items-center gap-2">
                                      <Icon aria-hidden className="w-4 h-4 text-[#394B3D] shrink-0" />
                                      <span data-field={`stays.items.${idx}.features.${fi}`}>{feature}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            <footer className="mt-auto pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_stay" className={`${BTN_FOREST} inline-flex w-full py-2.5 px-4`}>
                                <MessageCircle aria-hidden className="w-4 h-4" />
                                <span data-field={`stays.items.${idx}.cta`}>{stay.cta}</span>
                              </a>
                              <a
                                href="#booking-request"
                                onClick={() => prefillBooking(stay.name)}
                                data-track="room_book"
                                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded border border-[#394B3D] text-[#394B3D] hover:bg-[#DCE6DD]/60 transition-colors text-sm font-medium"
                              >
                                <CalendarCheck aria-hidden className="w-4 h-4" />
                                {bl.bookThis}
                              </a>
                            </footer>
                          </div>
                        </article>
                      </Reveal>
                    );
                  })}
                </ul>
              )}
            />
          </div>
        </section>

        {/* ── 3. Tiện nghi ── */}
        <section id="amenities" data-section="amenities" aria-labelledby="trh-amenities-title" className="py-14 md:py-20 bg-[#FAF6EE]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="mb-8">
              <p data-field="amenities.label" className={`${LABEL} text-[#6E3219]`}>{t.amenities.label}</p>
              <h2 id="trh-amenities-title" data-field="amenities.title" className={`${H2} mt-1`}>{t.amenities.title}</h2>
            </Reveal>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {t.amenities.items.map((item, i) => {
                const Icon = AMENITY_ICONS[i] ?? Trees;
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={(i % 4) * 80} className="flex items-center gap-3 bg-white border border-[#D5C6B8] rounded px-4 py-4">
                    <span className="w-10 h-10 rounded bg-[#DCE6DD] flex items-center justify-center text-[#394B3D] shrink-0">
                      <Icon aria-hidden className="w-5 h-5" />
                    </span>
                    <span data-field={`amenities.items.${i}.label`} className="text-sm font-semibold leading-5">{item.label}</span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 4. Đêm đốt lửa trại & gà nướng cơm lam (nền đêm) ── */}
        <section id="campfire" data-section="campfire" aria-labelledby="trh-campfire-title" className="py-14 md:py-24 bg-[#1B1410] text-[#FAF6EE] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 lg:items-end mb-8">
              <div className="lg:col-span-6">
                <p data-field="campfire.label" className={`${LABEL} text-[#E5B869]`}>{t.campfire.label}</p>
                <h2 id="trh-campfire-title" data-field="campfire.title" className={`${H2} mt-1`}>{t.campfire.title}</h2>
              </div>
              <p data-field="campfire.desc" className="lg:col-span-6 text-base leading-[26px] text-[#FAF6EE]/80 text-pretty">{t.campfire.desc}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {t.campfire.items.map((item, i) => (
                <Reveal as="li" key={i} variant="zoom-in" delay={i * 150}>
                  <figure className="m-0 bg-[#2A1F19] border border-[#53433E] rounded-md overflow-hidden h-full">
                    <img src={IMG[EVENING_KEYS[i] ?? 'evening1']} alt={item.title} loading="lazy" className="w-full aspect-[4/3] object-cover" />
                    <figcaption className="p-5 md:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <p>
                        <span data-field={`campfire.items.${i}.title`} className={`${H3} block`}>{item.title}</span>
                        <span data-field={`campfire.items.${i}.desc`} className="block text-sm leading-[22px] text-[#FAF6EE]/75 mt-1">{item.desc}</span>
                      </p>
                      <span data-field={`campfire.items.${i}.tag`} className="text-[13px] font-medium text-[#E5B869] shrink-0">{item.tag}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Mini ERP — form yêu cầu đặt chỗ (về Dashboard + email chủ site) ── */}
        <BookingRequest
          lang={activeLang}
          rooms={t.stays.items.map(s => s.name)}
          accent="#394B3D"
          hostPhone={t.contact.phone}
          className="py-14 md:py-24 bg-[#FAF6EE] border-t border-[#D5C6B8]"
          innerClassName="max-w-[1240px]"
        />

        {/* ── 5. Đánh giá ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="trh-reviews-title" className="py-14 md:py-24 bg-[#FAF6EE] border-t border-[#D5C6B8] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={`${LABEL} text-[#394B3D]`}>{t.reviews.label}</p>
                <h2 id="trh-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
              </div>
              <p data-field="reviews.count" className="text-[13px] leading-[18px] font-medium text-[#394B3D]">{t.reviews.count}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((review, i) => {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 5));
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                    <article className="bg-white border border-[#D5C6B8] rounded-md p-6 flex flex-col justify-between gap-4 h-full">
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
        <section id="map" data-section="map" aria-labelledby="trh-map-title" className="py-14 md:py-24 bg-[#F6ECD1] border-t border-[#D5C6B8] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={`${LABEL} text-[#394B3D]`}>{t.map.label}</p>
              <h2 id="trh-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
              <p data-field="map.desc" className="text-base leading-[26px] text-[#53433E] text-pretty">{t.map.desc}</p>

              <article id="contact" data-section="contact" aria-labelledby="trh-contact-title" className="bg-white border border-[#D5C6B8] rounded-md p-5 md:p-6 flex flex-col gap-4 mt-1 scroll-mt-20">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <h3 id="trh-contact-title" data-field="contact.title" className="text-base font-semibold leading-6">{t.contact.title}</h3>
                  <a href={telHref} data-track="cta_call_contact_text" className="font-semibold tabular-nums text-[13px] text-[#6E3219] hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </header>
                <div className="grid grid-cols-2 gap-2">
                  <a href={telHref} data-track="cta_call" className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#F4EDE0] text-[#29170D] border border-[#86736D] rounded text-sm font-medium hover:bg-white transition-colors">
                    <Phone aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                  </a>
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo" className={`${BTN_FOREST} inline-flex py-3 px-4`}>
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnZalo">{t.contact.btnZalo}</span>
                  </a>
                </div>
              </article>
            </Reveal>

            <Reveal variant="zoom-in" delay={150} className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 rounded-md overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD]">
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                    className="block w-full aspect-[16/10] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                  <figcaption>
                    <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions_map" className="bg-[#1B1410] text-[#FAF6EE] px-6 py-3 flex items-center justify-between gap-2 text-sm">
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
                  className="group block relative aspect-[16/10] w-full rounded-md overflow-hidden border border-[#D5C6B8] bg-[#DCE6DD]/60 hover:border-[#394B3D] transition-colors"
                >
                  <svg className="w-full h-full text-[#394B3D]/25" viewBox="0 0 800 500" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.12" />
                    <path d="M0 360C180 280 320 340 500 260C640 200 720 230 800 180V500H0V360Z" fill="currentColor" fillOpacity="0.25" />
                    <path d="M100 120C260 150 420 90 680 140" stroke="currentColor" strokeWidth="3" strokeDasharray="8 8" />
                  </svg>
                  {t.map.pins.map((pin, i) => {
                    const PinIcon = PIN_ICONS[i] ?? Trees;
                    return (
                      <span
                        key={i}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 bg-white border rounded px-3 py-1.5 flex items-center gap-1 shadow-sm ${
                          i === 0 ? 'top-1/3 left-1/3 border-[#394B3D]' : 'top-1/2 left-2/3 border-[#D5C6B8]'
                        }`}
                      >
                        <PinIcon aria-hidden className={`w-4 h-4 shrink-0 ${i === 0 ? 'text-[#394B3D]' : 'text-[#6E3219]'}`} />
                        <span data-field={`map.pins.${i}`} className="text-xs font-medium whitespace-nowrap">{pin}</span>
                      </span>
                    );
                  })}
                  <span className="absolute inset-x-0 bottom-0 bg-[#1B1410]/90 text-[#FAF6EE] px-4 md:px-6 py-3 flex items-center justify-between gap-2">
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
      <footer data-section="footer" className="bg-[#1B1410] text-[#FAF6EE] py-8 border-t border-[#D5C6B8]/30">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p data-field="footer.brand" className="font-bold text-[22px] leading-7">{t.footer.brand}</p>
            <address className="not-italic text-sm text-[#FAF6EE]/80" data-field="contact.address">{t.contact.address}</address>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={telHref} data-track="cta_call_footer" className="font-semibold tabular-nums inline-flex items-center gap-1 text-[13px] text-[#E5B869] hover:underline">
              <Phone aria-hidden className="w-4 h-4 shrink-0" />
              <span>{t.contact.phone}</span>
            </a>
            <p data-field="footer.copy" className="text-xs font-medium text-[#FAF6EE]/60">{t.footer.copy}</p>
          </div>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav aria-label={t.contact.title} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-[#FAF6EE]/95 backdrop-blur-sm border-t border-[#D5C6B8]">
        <a href={telHref} data-track="cta_call_mobile" className="inline-flex items-center justify-center gap-2 py-3 rounded border border-[#394B3D] text-[#394B3D] text-sm font-medium bg-white">
          <Phone aria-hidden className="w-4 h-4" />
          {t.contact.btnCall}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className={`${BTN_FOREST} inline-flex py-3`}>
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.contact.btnZalo}
        </a>
      </nav>
    </div>
  );
}
