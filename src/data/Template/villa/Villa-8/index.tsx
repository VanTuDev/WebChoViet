/**
 * ─── Villa-8 · Bãi Dừa Villa — Hội An ─────────────────────────────────────────
 * Cụm villa ven biển Cửa Đại / Rừng Dừa Bảy Mẫu (Cẩm Thanh, Hội An).
 * Chuyển từ thiết kế Google Stitch (desktop 1440px) → responsive mobile-first.
 *
 * Bản sắc riêng so với Villa-1..7 (vốn dùng chung xanh rêu + nút pill):
 * tông xanh biển (#005261 / #09232A), tiêu đề Be Vietnam Pro đậm, nút góc
 * vuông bo 4px, giá hiển thị số tabular.
 *
 * Mọi CTA đặt phòng dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Waves,
  Bike,
  Wind,
  Utensils,
  Compass,
  Coffee,
  Users,
  Car,
  Phone,
  MessageCircle,
  MapPin,
  Map as MapIcon,
  Navigation,
  ExternalLink,
  Star,
  Wifi,
  AirVent,
  Flame,
  ParkingCircle,
  UtensilsCrossed,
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
import imgPool from './images/pool.jpg';
import imgOutdoorBath from './images/outdoorBath.jpg';
import imgBreakfast from './images/breakfast.jpg';
import imgBedroom from './images/bedroom.jpg';
import imgBeach from './images/beach.jpg';
import imgDiningTerrace from './images/diningTerrace.jpg';
import imgBoatDock from './images/boatDock.jpg';
import imgBasketBoat from './images/basketBoat.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/villa.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  villa1Main: imgPool,
  villa1Sub1: imgOutdoorBath,
  villa1Sub2: imgBreakfast,
  villa2Main: imgBedroom,
  villa2Sub1: imgBeach,
  villa2Sub2: imgDiningTerrace,
  villa3Main: imgBoatDock,
  villa3Sub1: imgBasketBoat,
  villa3Sub2: imgHeroBg,
  villa4Main: imgDiningTerrace,
  villa4Sub1: imgPool,
  villa4Sub2: imgBedroom,
  gallery1: imgBeach,
  gallery2: imgPool,
  gallery3: imgBasketBoat,
  gallery4: imgBedroom,
  gallery5: imgBoatDock,
  gallery6: imgOutdoorBath,
  gallery7: imgBreakfast,
  gallery8: imgDiningTerrace,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const VILLA_IMAGE_KEYS: [ImgKey, ImgKey, ImgKey][] = [
  ['villa1Main', 'villa1Sub1', 'villa1Sub2'],
  ['villa2Main', 'villa2Sub1', 'villa2Sub2'],
  ['villa3Main', 'villa3Sub1', 'villa3Sub2'],
  ['villa4Main', 'villa4Sub1', 'villa4Sub2'],
];
/** Ảnh chính của villa theo vị trí (chủ site thêm/bớt villa tuỳ ý) — villa mới chưa có ảnh hiện ô minh hoạ */
const VILLA_IMAGES = {
  path: 'villas.items',
  defaults: VILLA_IMAGE_KEYS.map(([main]) => DEFAULT_IMGS[main]),
  legacyKeys: VILLA_IMAGE_KEYS.map(([main]) => main),
};
const VILLA_FEATURE_ICONS = [[Waves, Bike], [Wind, Utensils], [Compass, Coffee], [Users, Car]];
/** Villa nguyên căn (cuối) → gọi điện nhận giá đoàn; còn lại → hỏi lịch qua Zalo */
const VILLA_CTA_CALL = [false, false, false, true];
const AMENITY_ICONS = [Waves, Bike, UtensilsCrossed, Wifi, AirVent, Car, Flame, ParkingCircle];
const GALLERY_KEYS: ImgKey[] = ['gallery1', 'gallery2', 'gallery3', 'gallery4', 'gallery5', 'gallery6', 'gallery7', 'gallery8'];
/** Bố cục gallery: ảnh lớn 6 cột × 2 hàng, 4 ảnh 3 cột, dải 3 ảnh 4 cột (desktop) */
const GALLERY_LAYOUT = [
  'col-span-2 lg:col-span-6 lg:row-span-2 aspect-[4/3] lg:aspect-auto lg:min-h-[420px]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-4 aspect-[4/3]',
  'lg:col-span-4 aspect-[4/3]',
  'col-span-2 lg:col-span-4 aspect-[4/3]',
];
const PLACE_ICONS = [MapPin, Waves];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

// Class dùng lại — giữ token màu của thiết kế Stitch
const LABEL = 'text-xs font-medium uppercase tracking-wider text-[#005261]';
const H2 = 'font-bold text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.25px]';
/** Không chứa class display — nơi dùng tự thêm `inline-flex` (hoặc `hidden sm:inline-flex`) */
const BTN_PRIMARY =
  'items-center justify-center gap-2 bg-[#005261] text-white rounded border border-[#005261] hover:bg-[#003640] transition-colors duration-150 text-sm font-medium';

export default function Villa8({ lang = 'vi' }: Props) {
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
    <div className={`bg-[#F2FBFF] text-[#041F26] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── Header dính (KHÔNG bọc Reveal — transform làm lệch sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#F2FBFF]/95 backdrop-blur-sm border-b border-[#BFC8CB]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 py-3 md:py-4 flex items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2 min-w-0">
            <svg className="w-8 h-8 text-[#005261] shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M4 20C8 16 12 16 16 20C20 24 24 24 28 20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M4 13C8 9 12 9 16 13C20 17 24 17 28 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <span data-field="nav.brand" className="font-bold text-[22px] leading-7 truncate">{t.nav.brand}</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#324A53]">
            <li><a href="#villas" data-field="nav.linkVillas" className="hover:text-[#005261] transition-colors">{t.nav.linkVillas}</a></li>
            <li><a href="#location" data-field="nav.linkLocation" className="hover:text-[#005261] transition-colors">{t.nav.linkLocation}</a></li>
            <li><a href="#gallery" data-field="nav.linkGallery" className="hover:text-[#005261] transition-colors">{t.nav.linkGallery}</a></li>
            <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#005261] transition-colors">{t.nav.linkMap}</a></li>
            <li><a href="#contact" data-field="nav.linkContact" className="hover:text-[#005261] transition-colors">{t.nav.linkContact}</a></li>
          </ul>

          <a
            href={zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            data-track="cta_zalo_nav"
            className={`${BTN_PRIMARY} hidden sm:inline-flex px-6 py-2.5 shrink-0`}
          >
            <MessageCircle aria-hidden className="w-4 h-4" />
            <span data-field="nav.cta">{t.nav.cta}</span>
          </a>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero ── */}
        <section data-section="hero" aria-labelledby="bdv-hero-title" className="relative">
          <div className="relative max-w-[1440px] mx-auto w-full min-h-[560px] md:min-h-0 md:aspect-[16/9] md:max-h-[660px] overflow-hidden bg-[#D8F2FD]">
            <img
              src={IMG.heroBg}
              alt={t.hero.title}
              width={1440}
              height={810}
              fetchPriority="high"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09232A]/95 via-[#09232A]/70 to-[#09232A]/20" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="max-w-[1240px] mx-auto px-5 md:px-12 pb-10 md:pb-12 text-[#F2FBFF]">
                <Reveal as="p" variant="fade-up" data-field="hero.eyebrow" className="text-xs font-medium uppercase tracking-wider text-[#8BD1E4]">
                  {t.hero.eyebrow}
                </Reveal>
                <Reveal
                  as="h1"
                  id="bdv-hero-title"
                  variant="fade-up"
                  delay={100}
                  data-field="hero.title"
                  className="font-bold text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] mt-1 max-w-2xl text-balance"
                >
                  {t.hero.title}
                </Reveal>
                <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-base leading-[26px] text-[#F2FBFF]/90 mt-2 max-w-xl text-pretty">
                  {t.hero.subtitle}
                </Reveal>
                <Reveal variant="fade-up" delay={300} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-6">
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_hero" className={`${BTN_PRIMARY} inline-flex px-8 py-3.5`}>
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="hero.btnPrimary">{t.hero.btnPrimary}</span>
                  </a>
                  <a
                    href="#villas"
                    data-field="hero.btnSecondary"
                    className="inline-flex items-center justify-center px-8 py-3.5 bg-[#F2FBFF] text-[#041F26] rounded border border-[#6F797C] text-sm font-medium hover:bg-white transition-colors"
                  >
                    {t.hero.btnSecondary}
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Danh sách villa (mỗi card tổ hợp 3 ảnh) ── */}
        <section id="villas" data-section="villas" aria-labelledby="bdv-villas-title" className="py-14 md:py-24 bg-[#E3F7FF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="villas.label" className={LABEL}>{t.villas.label}</p>
                <h2 id="bdv-villas-title" data-field="villas.title" className={`${H2} mt-1`}>{t.villas.title}</h2>
              </div>
              <p data-field="villas.priceRange" className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#324A53]">{t.villas.priceRange}</p>
            </Reveal>

            <MenuPager
              items={t.villas.items}
              pageSize={4}
              mobilePageSize={2}
              path="villas.items"
              unit="room"
              lang={activeLang}
              accent="#005261"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                  {page.map((villa, i) => {
                    const idx = start + i;
                    // Villa mẫu giữ bố cục 3 ảnh; villa chủ site thêm mới → 1 ảnh (hoặc ô minh hoạ khi chưa có ảnh)
                    const s = sampleIndexOf(villa, idx);
                    const keys = VILLA_IMAGE_KEYS[s];
                    const icons = VILLA_FEATURE_ICONS[s] ?? VILLA_FEATURE_ICONS[0];
                    const isCall = VILLA_CTA_CALL[s] ?? false;
                    const mainSrc = roomImage(VILLA_IMAGES, idx, villa);
                    return (
                      <Reveal as="li" key={idx} variant="fade-up" delay={(i % 2) * 120} className="h-full">
                        <article className="bg-white border border-[#BFC8CB] rounded-md overflow-hidden flex flex-col h-full">
                          {keys ? (
                            <div className="grid grid-cols-3 gap-1 bg-[#D8F2FD] aspect-[16/10] overflow-hidden">
                              <RoomPhoto src={mainSrc} alt={villa.name} name={villa.name} accent="#005261" className="col-span-2 w-full h-full object-cover" />
                              <div className="grid grid-rows-2 gap-1 h-full min-h-0">
                                <img src={IMG[keys[1]]} alt={`${villa.name} 2`} loading="lazy" className="w-full h-full object-cover min-h-0" />
                                <img src={IMG[keys[2]]} alt={`${villa.name} 3`} loading="lazy" className="w-full h-full object-cover min-h-0" />
                              </div>
                            </div>
                          ) : (
                            <div className="bg-[#D8F2FD] aspect-[16/10] overflow-hidden">
                              <RoomPhoto src={mainSrc} alt={villa.name} name={villa.name} accent="#005261" className="w-full h-full object-cover" />
                            </div>
                          )}
                          <div className="p-6 flex flex-col flex-1 gap-4">
                            <header className="flex items-start justify-between gap-2">
                              <div>
                                <h3 data-field={`villas.items.${idx}.name`} className="font-bold text-[22px] leading-7">{villa.name}</h3>
                                <p data-field={`villas.items.${idx}.meta`} className="text-sm leading-[22px] text-[#324A53] mt-1">{villa.meta}</p>
                              </div>
                              <p data-field={`villas.items.${idx}.price`} className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#005261] shrink-0">{villa.price}</p>
                            </header>
                            {(villa.features?.length ?? 0) > 0 && (
                              <ul className="flex flex-col gap-1 text-sm leading-[22px] text-[#324A53] border-t border-[#BFC8CB] pt-4">
                                {villa.features.map((feature, fi) => {
                                  const Icon = icons[fi] ?? Waves;
                                  return (
                                    <li key={fi} className="flex items-center gap-2">
                                      <Icon aria-hidden className="w-4 h-4 text-[#005546] shrink-0" />
                                      <span data-field={`villas.items.${idx}.features.${fi}`}>{feature}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            <footer className="mt-auto pt-2 grid grid-cols-2 gap-2">
                              <a
                                href={isCall ? telHref : zaloHref}
                                {...(isCall ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                                data-track={isCall ? 'cta_call_villa' : 'cta_zalo_villa'}
                                className={`${BTN_PRIMARY} inline-flex w-full py-2.5 px-3 text-center`}
                              >
                                {isCall ? <Phone aria-hidden className="w-4 h-4 shrink-0" /> : <MessageCircle aria-hidden className="w-4 h-4 shrink-0" />}
                                <span data-field={`villas.items.${idx}.cta`}>{villa.cta}</span>
                              </a>
                              <a
                                href="#booking-request"
                                onClick={() => prefillBooking(villa.name)}
                                data-track="room_book"
                                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded border border-[#005261] text-[#005261] bg-white hover:bg-[#E3F7FF] transition-colors text-sm font-medium text-center"
                              >
                                <CalendarCheck aria-hidden className="w-4 h-4 shrink-0" />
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
        <section id="amenities" data-section="amenities" aria-labelledby="bdv-amenities-title" className="py-14 md:py-24 bg-[#F2FBFF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="mb-8">
              <p data-field="amenities.label" className={LABEL}>{t.amenities.label}</p>
              <h2 id="bdv-amenities-title" data-field="amenities.title" className={`${H2} mt-1`}>{t.amenities.title}</h2>
            </Reveal>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {t.amenities.items.map((item, i) => {
                const Icon = AMENITY_ICONS[i] ?? Waves;
                return (
                  <Reveal
                    as="li"
                    key={i}
                    variant="fade-up"
                    delay={(i % 4) * 80}
                    className="flex items-center gap-3 bg-white border border-[#BFC8CB] rounded px-4 py-4"
                  >
                    <span className="w-10 h-10 rounded bg-[#D8F2FD] flex items-center justify-center text-[#005261] shrink-0">
                      <Icon aria-hidden className="w-5 h-5" />
                    </span>
                    <span data-field={`amenities.items.${i}.label`} className="text-sm font-semibold leading-5">{item.label}</span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 4. Thư viện ảnh (8 ảnh) ── */}
        <section id="gallery" data-section="gallery" aria-labelledby="bdv-gallery-title" className="py-14 md:py-24 bg-[#D8F2FD] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="mb-8">
              <p data-field="gallery.label" className={LABEL}>{t.gallery.label}</p>
              <h2 id="bdv-gallery-title" data-field="gallery.title" className={`${H2} mt-1`}>{t.gallery.title}</h2>
            </Reveal>
            <ul className="grid grid-cols-2 lg:grid-cols-12 gap-3 md:gap-4">
              {GALLERY_KEYS.map((key, i) => {
                const caption = t.gallery.items[i]?.caption ?? t.gallery.title;
                return (
                  <Reveal
                    as="li"
                    key={key}
                    variant={i === 0 ? 'blur-up' : 'zoom-in'}
                    delay={i === 0 ? 0 : ((i - 1) % 4) * 80}
                    className={`relative rounded-md overflow-hidden border border-[#BFC8CB] bg-[#CDE7F1] ${GALLERY_LAYOUT[i]}`}
                  >
                    <figure className="w-full h-full m-0">
                      <img src={IMG[key]} alt={caption} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      {i === 0 && (
                        <figcaption className="absolute inset-x-0 bottom-0 bg-[#09232A]/80 text-[#F2FBFF] px-6 py-3 text-sm font-medium">
                          <span data-field="gallery.items.0.caption">{caption}</span>
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 5. Khoảng cách + Liên hệ ── */}
        <div className="py-14 md:py-24 bg-[#F2FBFF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section id="location" data-section="location" aria-labelledby="bdv-location-title" className="lg:col-span-6 scroll-mt-16">
              <Reveal as="h2" variant="fade-up" id="bdv-location-title" data-field="location.title" className={`${H2} mb-6`}>
                {t.location.title}
              </Reveal>
              <Reveal variant="fade-up" delay={120} className="bg-white border border-[#BFC8CB] rounded-md px-6">
                <ul className="divide-y divide-[#BFC8CB]">
                  {t.location.items.map((item, i) => (
                    <li key={i} className="py-4 flex items-center justify-between gap-4">
                      <span data-field={`location.items.${i}.place`} className="text-base font-semibold leading-6">{item.place}</span>
                      <span
                        data-field={`location.items.${i}.time`}
                        className="text-[13px] leading-[18px] font-medium tabular-nums text-[#005261] bg-[#D8F2FD] px-3 py-1 rounded-sm shrink-0"
                      >
                        {item.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>

            <Reveal
              as="section"
              id="contact"
              data-section="contact"
              aria-labelledby="bdv-contact-title"
              variant="fade-up"
              delay={200}
              className="lg:col-span-6 bg-[#09232A] text-[#F2FBFF] rounded-md p-6 md:p-8 flex flex-col justify-between gap-6 scroll-mt-16"
            >
              <div>
                <p data-field="contact.label" className="text-xs font-medium uppercase tracking-wider text-[#8BD1E4]">{t.contact.label}</p>
                <h2 id="bdv-contact-title" data-field="contact.title" className={`${H2} mt-1`}>{t.contact.title}</h2>
                <address className="not-italic text-base leading-[26px] text-[#F2FBFF]/80 mt-2">
                  <span data-field="contact.address">{t.contact.address}</span>
                  {' · '}
                  <a href={telHref} data-track="cta_call_contact_text" className="font-semibold tabular-nums hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </address>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a href={telHref} data-track="cta_call" className={`${BTN_PRIMARY} inline-flex py-3.5 px-4 border-[#8BD1E4]/40`}>
                  <Phone aria-hidden className="w-4 h-4" />
                  <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                </a>
                <a
                  href={zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="cta_zalo"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#F2FBFF] text-[#041F26] rounded text-sm font-medium hover:bg-white transition-colors"
                >
                  <MessageCircle aria-hidden className="w-4 h-4 text-[#005261]" />
                  <span data-field="contact.btnZalo">{t.contact.btnZalo}</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ── Mini ERP — form yêu cầu đặt phòng (về Dashboard + email chủ site) ── */}
        <BookingRequest
          lang={activeLang}
          rooms={t.villas.items.map(v => v.name)}
          accent="#005261"
          hostPhone={t.contact.phone}
          className="py-14 md:py-24 bg-[#E3F7FF] border-t border-[#BFC8CB]"
          innerClassName="max-w-[1240px]"
        />

        {/* ── 6. Đánh giá ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="bdv-reviews-title" className="py-14 md:py-24 bg-[#D8F2FD] border-t border-[#BFC8CB]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={LABEL}>{t.reviews.label}</p>
                <h2 id="bdv-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
              </div>
              <p data-field="reviews.count" className="text-[13px] leading-[18px] font-medium text-[#005261]">{t.reviews.count}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((review, i) => {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 5));
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                    <article className="bg-white border border-[#BFC8CB] rounded-md p-6 flex flex-col justify-between gap-4 h-full">
                      <div className="flex flex-col gap-2">
                        <p className="flex items-center gap-1 text-[#005261]" aria-label={`${rating}/5`}>
                          {Array.from({ length: 5 }).map((_, s) => (
                            <Star key={s} aria-hidden className={`w-4 h-4 ${s < rating ? 'fill-current' : 'text-[#BFC8CB]'}`} />
                          ))}
                        </p>
                        <blockquote data-field={`reviews.items.${i}.quote`} className="text-sm leading-[22px] text-pretty">
                          &ldquo;{review.quote}&rdquo;
                        </blockquote>
                      </div>
                      <footer className="border-t border-[#BFC8CB] pt-2 flex items-center justify-between gap-2">
                        <cite data-field={`reviews.items.${i}.name`} className="not-italic text-base font-semibold leading-6">{review.name}</cite>
                        <span data-field={`reviews.items.${i}.villa`} className="text-xs font-medium text-[#324A53] text-right">{review.villa}</span>
                      </footer>
                    </article>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 7. Bản đồ Google Maps ── */}
        <section id="map" data-section="map" aria-labelledby="bdv-map-title" className="py-14 md:py-24 bg-[#E3F7FF] border-t border-[#BFC8CB] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={LABEL}>{t.map.label}</p>
              <h2 id="bdv-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
              <p data-field="map.desc" className="text-base leading-[26px] text-[#324A53] text-pretty">{t.map.desc}</p>
              <ul className="flex flex-col gap-2 pt-1">
                {t.map.places.map((place, i) => {
                  const Icon = PLACE_ICONS[i] ?? MapPin;
                  return (
                    <li key={i}>
                      <a
                        href={mapsSearchUrl(place.query)}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-track="cta_directions_place"
                        className="bg-white border border-[#BFC8CB] rounded px-4 py-3 flex items-center justify-between gap-2 hover:border-[#005261] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Icon aria-hidden className="w-4 h-4 text-[#005261] shrink-0" />
                          <span data-field={`map.places.${i}.label`} className="text-base font-semibold leading-6">{place.label}</span>
                        </span>
                        <ExternalLink aria-hidden className="w-4 h-4 text-[#005261] shrink-0" />
                      </a>
                    </li>
                  );
                })}
              </ul>
              <p className="pt-2">
                <a href={directionsHref} target="_blank" rel="noopener noreferrer" data-track="cta_directions" className={`${BTN_PRIMARY} inline-flex px-8 py-3.5`}>
                  <Navigation aria-hidden className="w-4 h-4" />
                  <span data-field="map.btnOpen">{t.map.btnOpen}</span>
                </a>
              </p>
            </Reveal>

            <Reveal variant="zoom-in" delay={150} className="lg:col-span-7">
              {t.map.mapUrl ? (
                <figure className="m-0 rounded-md overflow-hidden border border-[#BFC8CB] bg-[#D8F2FD]">
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.map.mapUrl)}
                    className="block w-full aspect-[16/10] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                  <figcaption>
                    <a
                      href={directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-track="cta_directions_map"
                      className="bg-[#09232A] text-[#F2FBFF] px-6 py-3 flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <MapIcon aria-hidden className="w-4 h-4 text-[#8BD1E4] shrink-0" />
                        Google Maps · {t.contact.address}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#8BD1E4] shrink-0">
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
                  className="group block relative aspect-[16/10] w-full rounded-md overflow-hidden border border-[#BFC8CB] bg-[#D8F2FD] hover:border-[#005261] transition-colors"
                >
                  <svg className="w-full h-full text-[#005261]/20" viewBox="0 0 800 500" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.12" />
                    <path d="M0 340C140 310 240 380 410 350C560 325 680 260 800 280V500H0V340Z" fill="currentColor" fillOpacity="0.35" />
                    <path d="M90 80L310 175L540 120L710 210" stroke="currentColor" strokeWidth="3" strokeDasharray="8 8" />
                    <path d="M220 0V360M490 0V330M0 190H800" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 bg-white border border-[#005261] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
                    <MapPin aria-hidden className="w-4 h-4 text-[#005261] shrink-0" />
                    <span data-field="map.pinMain" className="text-xs font-medium whitespace-nowrap">{t.map.pinMain}</span>
                  </span>
                  <span className="absolute top-1/2 left-2/3 -translate-x-1/2 -translate-y-1/2 bg-white border border-[#BFC8CB] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
                    <Waves aria-hidden className="w-4 h-4 text-[#005546] shrink-0" />
                    <span data-field="map.pinSecondary" className="text-xs font-medium whitespace-nowrap">{t.map.pinSecondary}</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-[#09232A]/90 text-[#F2FBFF] px-4 md:px-6 py-3 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-medium min-w-0">
                      <MapIcon aria-hidden className="w-4 h-4 text-[#8BD1E4] shrink-0" />
                      <span className="truncate">Google Maps · {t.contact.address}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#8BD1E4] group-hover:underline shrink-0">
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
      <footer data-section="footer" className="bg-[#09232A] text-[#F2FBFF] py-8 border-t border-[#BFC8CB]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p data-field="footer.brand" className="font-bold text-[22px] leading-7">{t.footer.brand}</p>
            <address className="not-italic text-sm text-[#F2FBFF]/80">{t.contact.address}</address>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={telHref} data-track="cta_call_footer" className="font-semibold tabular-nums inline-flex items-center gap-1 text-[13px] text-[#8BD1E4] hover:underline">
              <Phone aria-hidden className="w-4 h-4 shrink-0" />
              <span>{t.contact.phone}</span>
            </a>
            <p data-field="footer.copy" className="text-xs font-medium text-[#F2FBFF]/60">{t.footer.copy}</p>
          </div>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav
        aria-label={t.nav.linkContact}
        className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-[#F2FBFF]/95 backdrop-blur-sm border-t border-[#BFC8CB]"
      >
        <a href={telHref} data-track="cta_call_mobile" className="inline-flex items-center justify-center gap-2 py-3 rounded border border-[#005261] text-[#005261] text-sm font-medium bg-white">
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
