/**
 * ─── Villa-9 · An Thượng Urban Villa — Đà Nẵng ───────────────────────────────
 * Villa phố thị hiện đại khu phố Tây An Thượng (Ngũ Hành Sơn), gần biển Mỹ Khê
 * và Cầu Rồng. Chuyển từ thiết kế Google Stitch (desktop 1440px) → responsive.
 *
 * Bản sắc: navy đêm thành phố (#022448 / #101419) + vàng Cầu Rồng (#F49432),
 * tiêu đề Be Vietnam Pro đậm, nút góc bo 4px, section "phố xá" nền tối.
 *
 * Mọi CTA đặt phòng dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Building2,
  Wifi,
  KeyRound,
  Sparkles,
  Utensils,
  Users,
  Car,
  Waves,
  Laptop,
  AirVent,
  Plane,
  UtensilsCrossed,
  ParkingCircle,
  Phone,
  MessageCircle,
  MapPin,
  Map as MapIcon,
  Navigation,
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
import imgLoftSuite from './images/loftSuite.jpg';
import imgRooftopPool from './images/rooftopPool.jpg';
import imgBedroom from './images/bedroom.jpg';
import imgDragonBridge from './images/dragonBridge.jpg';
import imgStreetCafe from './images/streetCafe.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/villa.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  space1: imgLoftSuite,
  space2: imgRooftopPool,
  space3: imgBedroom,
  street1: imgDragonBridge,
  street2: imgStreetCafe,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const SPACE_IMAGE_KEYS: ImgKey[] = ['space1', 'space2', 'space3'];
/** Ảnh phòng theo vị trí (chủ site thêm/bớt hạng phòng tuỳ ý) — phòng mới chưa có ảnh hiện ô minh hoạ */
const SPACE_IMAGES = { path: 'spaces.items', defaults: SPACE_IMAGE_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: SPACE_IMAGE_KEYS };
const SPACE_FEATURE_ICONS = [[Wifi, KeyRound], [Sparkles, Utensils], [Users, Car]];
/** Nguyên căn (cuối) → gọi nhận giá đoàn; còn lại → hỏi phòng qua Zalo */
const SPACE_CTA_CALL = [false, false, true];
const AMENITY_ICONS = [KeyRound, Wifi, Waves, Laptop, AirVent, Plane, UtensilsCrossed, ParkingCircle];
const STREET_IMAGE_KEYS: ImgKey[] = ['street1', 'street2'];
const STREET_LAYOUT = ['lg:col-span-7 aspect-[16/10]', 'lg:col-span-5 aspect-[4/3] lg:aspect-auto'];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const H2 = 'font-bold text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] tracking-[-0.25px]';
const H3 = 'font-semibold text-xl leading-7';
const LABEL = 'text-xs font-medium uppercase tracking-wider';
/** Không chứa class display — nơi dùng tự thêm `inline-flex` (hoặc `hidden sm:inline-flex`) */
const BTN_PRIMARY =
  'items-center justify-center gap-2 bg-[#022448] text-white rounded border border-[#022448] hover:bg-[#001C3B] transition-colors duration-150 text-sm font-medium';
const TIME_CHIP = 'text-[13px] leading-[18px] font-medium tabular-nums text-[#022448] bg-[#D5E3FF] px-3 py-1 rounded-sm shrink-0';

export default function Villa9({ lang = 'vi' }: Props) {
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
    <div className={`bg-[#F8F9FF] text-[#181C22] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── Header dính (KHÔNG bọc Reveal — transform làm lệch sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#F8F9FF]/95 backdrop-blur-sm border-b border-[#C4C6CF]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 py-3 md:py-4 flex items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded bg-[#022448] text-white flex items-center justify-center shrink-0">
              <Building2 aria-hidden className="w-4 h-4" />
            </span>
            <span data-field="nav.brand" className="font-bold text-xl leading-7 truncate">{t.nav.brand}</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#43474E]">
            <li><a href="#spaces" data-field="nav.linkSpaces" className="hover:text-[#022448] transition-colors">{t.nav.linkSpaces}</a></li>
            <li><a href="#streets" data-field="nav.linkStreets" className="hover:text-[#022448] transition-colors">{t.nav.linkStreets}</a></li>
            <li><a href="#location" data-field="nav.linkLocation" className="hover:text-[#022448] transition-colors">{t.nav.linkLocation}</a></li>
            <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#022448] transition-colors">{t.nav.linkMap}</a></li>
          </ul>

          <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_PRIMARY} hidden sm:inline-flex px-6 py-2.5 shrink-0`}>
            <MessageCircle aria-hidden className="w-4 h-4" />
            <span data-field="nav.cta">{t.nav.cta}</span>
          </a>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero ── */}
        <section data-section="hero" aria-labelledby="atv-hero-title" className="relative">
          <div className="relative max-w-[1440px] mx-auto w-full min-h-[560px] md:min-h-0 md:aspect-[16/9] md:max-h-[660px] overflow-hidden bg-[#101419]">
            <img src={IMG.heroBg} alt={t.hero.title} width={1440} height={810} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101419]/95 via-[#101419]/70 to-[#101419]/25" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="max-w-[1240px] mx-auto px-5 md:px-12 pb-10 md:pb-12 text-[#F8F9FF]">
                <Reveal as="p" variant="fade-up" data-field="hero.eyebrow" className={`${LABEL} text-[#F49432]`}>
                  {t.hero.eyebrow}
                </Reveal>
                <Reveal
                  as="h1"
                  id="atv-hero-title"
                  variant="fade-up"
                  delay={100}
                  data-field="hero.title"
                  className="font-bold text-[32px] leading-[38px] md:text-[52px] md:leading-[60px] tracking-[-0.5px] mt-1 max-w-2xl text-balance"
                >
                  {t.hero.title}
                </Reveal>
                <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base leading-[26px] text-[#F8F9FF]/90 mt-2 max-w-xl text-pretty">
                  {t.hero.subtitle}
                </Reveal>
                <Reveal variant="fade-up" delay={300} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-6">
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_hero" className={`${BTN_PRIMARY} inline-flex px-8 py-3.5`}>
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="hero.btnPrimary">{t.hero.btnPrimary}</span>
                  </a>
                  <a
                    href="#spaces"
                    data-field="hero.btnSecondary"
                    className="inline-flex items-center justify-center px-8 py-3.5 bg-[#F8F9FF] text-[#181C22] rounded border border-[#74777F] text-sm font-medium hover:bg-white transition-colors"
                  >
                    {t.hero.btnSecondary}
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Không gian & hạng phòng ── */}
        <section id="spaces" data-section="spaces" aria-labelledby="atv-spaces-title" className="py-14 md:py-24 bg-[#EBEEF6] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="spaces.label" className={`${LABEL} text-[#8E4E00]`}>{t.spaces.label}</p>
                <h2 id="atv-spaces-title" data-field="spaces.title" className={`${H2} mt-1`}>{t.spaces.title}</h2>
              </div>
              <p data-field="spaces.priceRange" className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#43474E]">{t.spaces.priceRange}</p>
            </Reveal>

            <MenuPager
              items={t.spaces.items}
              pageSize={3}
              mobilePageSize={2}
              path="spaces.items"
              unit="room"
              lang={activeLang}
              accent="#022448"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                  {page.map((space, i) => {
                    const idx = start + i;
                    const s = sampleIndexOf(space, idx);
                    const icons = SPACE_FEATURE_ICONS[s] ?? SPACE_FEATURE_ICONS[0];
                    const isCall = SPACE_CTA_CALL[s] ?? false;
                    return (
                      <Reveal as="li" key={idx} variant="fade-up" delay={(i % 3) * 120} className="h-full">
                        <article className="bg-white border border-[#C4C6CF] rounded-md overflow-hidden flex flex-col h-full">
                          <div className="aspect-[4/3] overflow-hidden bg-[#EBEEF6]">
                            <RoomPhoto src={roomImage(SPACE_IMAGES, idx, space)} alt={space.name} name={space.name} accent="#022448" className="w-full h-full object-cover" />
                          </div>
                          <div className="p-6 flex flex-col flex-1 gap-4">
                            <header className="flex items-start justify-between gap-2">
                              <div>
                                <h3 data-field={`spaces.items.${idx}.name`} className={H3}>{space.name}</h3>
                                <p data-field={`spaces.items.${idx}.meta`} className="text-sm leading-[22px] text-[#43474E] mt-1">{space.meta}</p>
                              </div>
                              <p data-field={`spaces.items.${idx}.price`} className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#022448] shrink-0">{space.price}</p>
                            </header>
                            {(space.features?.length ?? 0) > 0 && (
                              <ul className="flex flex-col gap-1 text-sm leading-[22px] text-[#43474E] border-t border-[#C4C6CF] pt-4">
                                {space.features.map((feature, fi) => {
                                  const Icon = icons[fi] ?? Wifi;
                                  return (
                                    <li key={fi} className="flex items-center gap-2">
                                      <Icon aria-hidden className="w-4 h-4 text-[#003A6A] shrink-0" />
                                      <span data-field={`spaces.items.${idx}.features.${fi}`}>{feature}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            <footer className="mt-auto pt-2 flex flex-col gap-2">
                              <a
                                href={isCall ? telHref : zaloHref}
                                {...(isCall ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                                data-track={isCall ? 'cta_call_room' : 'cta_zalo_room'}
                                className={`${BTN_PRIMARY} inline-flex w-full py-2.5 px-4`}
                              >
                                {isCall ? <Phone aria-hidden className="w-4 h-4" /> : <MessageCircle aria-hidden className="w-4 h-4" />}
                                <span data-field={`spaces.items.${idx}.cta`}>{space.cta}</span>
                              </a>
                              <a
                                href="#booking-request"
                                onClick={() => prefillBooking(space.name)}
                                data-track="room_book"
                                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded border border-[#022448] text-[#022448] bg-white hover:bg-[#EBEEF6] transition-colors text-sm font-medium"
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
        <section id="amenities" data-section="amenities" aria-labelledby="atv-amenities-title" className="py-14 md:py-24 bg-[#F8F9FF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="mb-8">
              <p data-field="amenities.label" className={`${LABEL} text-[#8E4E00]`}>{t.amenities.label}</p>
              <h2 id="atv-amenities-title" data-field="amenities.title" className={`${H2} mt-1`}>{t.amenities.title}</h2>
            </Reveal>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {t.amenities.items.map((item, i) => {
                const Icon = AMENITY_ICONS[i] ?? Wifi;
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={(i % 4) * 80} className="flex items-center gap-3 bg-white border border-[#C4C6CF] rounded px-4 py-4">
                    <span className="w-10 h-10 rounded bg-[#D5E3FF] flex items-center justify-center text-[#022448] shrink-0">
                      <Icon aria-hidden className="w-5 h-5" />
                    </span>
                    <span data-field={`amenities.items.${i}.label`} className="text-sm font-semibold leading-5">{item.label}</span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 4. Phố xá An Thượng & Cầu Rồng (nền tối) ── */}
        <section id="streets" data-section="streets" aria-labelledby="atv-streets-title" className="py-14 md:py-24 bg-[#101419] text-[#F8F9FF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 lg:items-end mb-8">
              <div className="lg:col-span-6">
                <p data-field="streets.label" className={`${LABEL} text-[#F49432]`}>{t.streets.label}</p>
                <h2 id="atv-streets-title" data-field="streets.title" className={`${H2} mt-1`}>{t.streets.title}</h2>
              </div>
              <p data-field="streets.desc" className="lg:col-span-6 text-base leading-[26px] text-[#F8F9FF]/80 text-pretty">{t.streets.desc}</p>
            </Reveal>
            <ul className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {t.streets.items.map((item, i) => (
                <Reveal as="li" key={i} variant="zoom-in" delay={i * 120} className={`relative rounded-md overflow-hidden border border-[#F8F9FF]/15 ${STREET_LAYOUT[i] ?? STREET_LAYOUT[0]}`}>
                  <figure className="w-full h-full m-0">
                    <img src={IMG[STREET_IMAGE_KEYS[i] ?? 'street1']} alt={item.caption} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-[#101419]/85 px-5 md:px-6 py-3 flex items-center justify-between gap-3">
                      <span data-field={`streets.items.${i}.caption`} className="text-base font-semibold leading-6">{item.caption}</span>
                      <span data-field={`streets.items.${i}.time`} className="text-[13px] font-medium text-[#F49432] shrink-0">{item.time}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 5. Khoảng cách + Liên hệ ── */}
        <div className="py-14 md:py-24 bg-[#F8F9FF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section id="location" data-section="location" aria-labelledby="atv-location-title" className="lg:col-span-6 scroll-mt-16">
              <Reveal as="h2" variant="fade-up" id="atv-location-title" data-field="location.title" className={`${H2} mb-6`}>
                {t.location.title}
              </Reveal>
              <Reveal variant="fade-up" delay={120} className="bg-white border border-[#C4C6CF] rounded-md px-6">
                <ul className="divide-y divide-[#C4C6CF]">
                  {t.location.items.map((item, i) => (
                    <li key={i} className="py-4 flex items-center justify-between gap-4">
                      <span data-field={`location.items.${i}.place`} className="text-base font-semibold leading-6">{item.place}</span>
                      <span data-field={`location.items.${i}.time`} className={TIME_CHIP}>{item.time}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>

            <Reveal
              as="section"
              id="contact"
              data-section="contact"
              aria-labelledby="atv-contact-title"
              variant="fade-up"
              delay={200}
              className="lg:col-span-6 bg-[#022448] text-white rounded-md p-6 md:p-8 flex flex-col justify-between gap-6 scroll-mt-16"
            >
              <div>
                <p data-field="contact.label" className={`${LABEL} text-[#F49432]`}>{t.contact.label}</p>
                <h2 id="atv-contact-title" data-field="contact.title" className={`${H2} mt-1`}>{t.contact.title}</h2>
                <address className="not-italic text-base leading-[26px] text-white/85 mt-2">
                  <span data-field="contact.address">{t.contact.address}</span>
                  {' · '}
                  <a href={telHref} data-track="cta_call_contact_text" className="font-semibold tabular-nums hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </address>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a href={telHref} data-track="cta_call" className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#F49432] text-[#181C22] rounded text-sm font-semibold hover:brightness-105 transition">
                  <Phone aria-hidden className="w-4 h-4" />
                  <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                </a>
                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_zalo"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#F8F9FF] text-[#181C22] rounded text-sm font-medium hover:bg-white transition-colors"
                >
                  <MessageCircle aria-hidden className="w-4 h-4 text-[#022448]" />
                  <span data-field="contact.btnZalo">{t.contact.btnZalo}</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ── Mini ERP — form yêu cầu đặt phòng (về Dashboard + email chủ site) ── */}
        <BookingRequest
          lang={activeLang}
          rooms={t.spaces.items.map(s => s.name)}
          accent="#022448"
          hostPhone={t.contact.phone}
          className="py-14 md:py-24 bg-[#EBEEF6]"
          innerClassName="max-w-[1240px]"
        />

        {/* ── 6. Đánh giá (nền tối) ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="atv-reviews-title" className="py-14 md:py-24 bg-[#101419] text-[#F8F9FF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={`${LABEL} text-[#F49432]`}>{t.reviews.label}</p>
                <h2 id="atv-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
              </div>
              <p data-field="reviews.count" className="text-[13px] leading-[18px] font-medium text-[#F49432]">{t.reviews.count}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((review, i) => {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 5));
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                    <article className="bg-white text-[#181C22] rounded-md p-6 flex flex-col justify-between gap-4 h-full">
                      <div className="flex flex-col gap-2">
                        <p className="flex items-center gap-1 text-[#F49432]" aria-label={`${rating}/5`}>
                          {Array.from({ length: 5 }).map((_, s) => (
                            <Star key={s} aria-hidden className={`w-4 h-4 ${s < rating ? 'fill-current' : 'text-[#C4C6CF]'}`} />
                          ))}
                        </p>
                        <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm leading-[22px] text-pretty">
                          &ldquo;{review.quote}&rdquo;
                        </blockquote>
                      </div>
                      <footer className="border-t border-[#C4C6CF] pt-2 flex items-center justify-between gap-2">
                        <cite data-field={`reviews.items.${i}.name`} className="not-italic text-base font-semibold leading-6">{review.name}</cite>
                        <span data-field={`reviews.items.${i}.stay`} className="text-xs font-medium text-[#43474E] text-right">{review.stay}</span>
                      </footer>
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 7. Bản đồ Google Maps ── */}
        <section id="map" data-section="map" aria-labelledby="atv-map-title" className="py-14 md:py-24 bg-[#EBEEF6] border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={`${LABEL} text-[#8E4E00]`}>{t.map.label}</p>
              <h2 id="atv-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
              <p data-field="map.desc" className="text-base leading-[26px] text-[#43474E] text-pretty">{t.map.desc}</p>
              <p className="pt-2">
                <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions" className={`${BTN_PRIMARY} inline-flex px-8 py-3.5`}>
                  <Navigation aria-hidden className="w-4 h-4" />
                  <span data-field="map.btnOpen">{t.map.btnOpen}</span>
                </a>
              </p>
            </Reveal>

            <Reveal variant="zoom-in" delay={150} className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 rounded-md overflow-hidden border border-[#C4C6CF] bg-[#F1F3FC]">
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
                      <span className="flex items-center gap-2 font-medium min-w-0">
                        <MapIcon aria-hidden className="w-4 h-4 text-[#F49432] shrink-0" />
                        <span className="truncate">Google Maps · {t.contact.address}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#F49432] shrink-0">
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
                  className="group block relative aspect-[16/10] w-full rounded-md overflow-hidden border border-[#C4C6CF] bg-[#F1F3FC] hover:border-[#022448] transition-colors"
                >
                  <svg className="w-full h-full text-[#022448]/20" viewBox="0 0 800 500" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.1" />
                    <path d="M160 0V500M620 0V500M0 160H800M0 330H800" stroke="currentColor" strokeWidth="2" />
                    <path d="M160 210L480 210" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                  <span className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 bg-[#101419] text-[#F8F9FF] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
                    <Sparkles aria-hidden className="w-4 h-4 text-[#F49432] shrink-0" />
                    <span data-field="map.pinLandmark" className="text-xs font-medium whitespace-nowrap">{t.map.pinLandmark}</span>
                  </span>
                  <span className="absolute top-2/3 left-2/3 -translate-x-1/2 -translate-y-1/2 bg-white border border-[#022448] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
                    <MapPin aria-hidden className="w-4 h-4 text-[#022448] shrink-0" />
                    <span data-field="map.pinMain" className="text-xs font-medium whitespace-nowrap">{t.map.pinMain}</span>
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
            <a href={telHref} data-track="cta_call_footer" className="font-semibold tabular-nums inline-flex items-center gap-1 text-[13px] text-[#F49432] hover:underline">
              <Phone aria-hidden className="w-4 h-4 shrink-0" />
              <span>{t.contact.phone}</span>
            </a>
            <p data-field="footer.copy" className="text-xs font-medium text-[#F8F9FF]/60">{t.footer.copy}</p>
          </div>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav aria-label={t.contact.title} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-[#F8F9FF]/95 backdrop-blur-sm border-t border-[#C4C6CF]">
        <a href={telHref} data-track="cta_call_mobile" className="inline-flex items-center justify-center gap-2 py-3 rounded border border-[#022448] text-[#022448] text-sm font-medium bg-white">
          <Phone aria-hidden className="w-4 h-4" />
          {t.contact.btnCall}
        </a>
        <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_mobile" className={`${BTN_PRIMARY} inline-flex py-3`}>
          <MessageCircle aria-hidden className="w-4 h-4" />
          {t.contact.btnZalo}
        </a>
      </nav>
    </div>
  );
}
