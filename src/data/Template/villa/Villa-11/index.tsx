/**
 * ─── Villa-11 · Hàn Giang Homestay — gần Cầu Rồng, Đà Nẵng ──────────────────
 * Homestay bờ sông Hàn, trọng tâm là thư viện ảnh thực tế + ảnh phòng nghỉ.
 * Chuyển từ thiết kế Google Stitch (desktop 1440px) → responsive mobile-first.
 *
 * Bản sắc: navy đêm (#022448 / #101419) + vàng Cầu Rồng (#F49432), tiêu đề
 * Be Vietnam Pro đậm, gallery bento có chú thích trên từng ảnh.
 *
 * Mọi CTA đặt phòng dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Home,
  Phone,
  MessageCircle,
  MapPin,
  Map as MapIcon,
  ExternalLink,
  Sparkles,
  Star,
  ArrowRight,
  Wifi,
  AirVent,
  Coffee,
  CookingPot,
  Sunset,
  KeyRound,
  Bike,
  ShowerHead,
  CalendarCheck,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { MenuPager, createMenuImageResolver } from '../../_shared/menu';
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
import imgDragonBridge from './images/dragonBridge.jpg';
import imgTeaCorner from './images/teaCorner.jpg';
import imgKitchen from './images/kitchen.jpg';
import imgRooftop from './images/rooftop.jpg';
import imgRestSpace from './images/restSpace.jpg';
import imgRoom1 from './images/room1.jpg';
import imgRoom2 from './images/room2.jpg';
import imgRoom3 from './images/room3.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/villa.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  gallery1: imgDragonBridge,
  gallery2: imgTeaCorner,
  gallery3: imgKitchen,
  gallery4: imgRooftop,
  gallery5: imgRestSpace,
  gallery6: imgHeroBg,
  room1: imgRoom1,
  room2: imgRoom2,
  room3: imgRoom3,
};
type ImgKey = keyof typeof DEFAULT_IMGS;

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const GALLERY_KEYS: ImgKey[] = ['gallery1', 'gallery2', 'gallery3', 'gallery4', 'gallery5', 'gallery6'];
/** Bento: ảnh lớn 6×2 + 4 ảnh 3 cột + dải ngang toàn chiều rộng (desktop) */
const GALLERY_LAYOUT = [
  'col-span-2 lg:col-span-6 lg:row-span-2 aspect-[4/3] lg:aspect-auto lg:min-h-[420px]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-3 aspect-[4/3]',
  'lg:col-span-3 aspect-[4/3]',
  'col-span-2 lg:col-span-12 aspect-[16/9] lg:aspect-[21/9]',
];
/** Ảnh có chú thích lớn (tiêu đề + dữ kiện bên phải) */
const GALLERY_WIDE = [true, false, false, false, false, true];
const ROOM_KEYS: ImgKey[] = ['room1', 'room2', 'room3'];
/** Ảnh phòng theo vị trí (chủ site thêm/bớt phòng tuỳ ý) — phòng mới chưa có ảnh hiện ô minh hoạ */
const ROOM_IMAGES = { path: 'rooms.items', defaults: ROOM_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: ROOM_KEYS };
const AMENITY_ICONS = [Wifi, AirVent, Coffee, CookingPot, Sunset, KeyRound, Bike, ShowerHead];

/** Chỉ nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung — font chính Be Vietnam Pro kế thừa từ lớp bọc .tpl-font */
const CJK_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap';

const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const H2 = 'font-bold text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] tracking-[-0.25px]';
const LABEL = 'text-xs font-medium uppercase tracking-wider';
/** Không chứa class display — nơi dùng tự thêm `inline-flex` (hoặc `hidden sm:inline-flex`) */
const BTN_PRIMARY =
  'items-center justify-center gap-2 bg-[#022448] text-white rounded border border-[#022448] hover:bg-[#001C3B] transition-colors duration-150 text-sm font-medium';

export default function Villa11({ lang = 'vi' }: Props) {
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
              <Home aria-hidden className="w-4 h-4" />
            </span>
            <span data-field="nav.brand" className="font-bold text-xl leading-7 truncate">{t.nav.brand}</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#43474E]">
            <li><a href="#gallery" data-field="nav.linkGallery" className="hover:text-[#022448] transition-colors">{t.nav.linkGallery}</a></li>
            <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#022448] transition-colors">{t.nav.linkReviews}</a></li>
            <li><a href="#map" data-field="nav.linkMap" className="hover:text-[#022448] transition-colors">{t.nav.linkMap}</a></li>
            <li><a href="#contact" data-field="nav.linkContact" className="hover:text-[#022448] transition-colors">{t.nav.linkContact}</a></li>
          </ul>

          <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_nav" className={`${BTN_PRIMARY} hidden sm:inline-flex px-6 py-2.5 shrink-0`}>
            <MessageCircle aria-hidden className="w-4 h-4" />
            <span data-field="nav.cta">{t.nav.cta}</span>
          </a>
        </nav>
      </header>

      <main id="top">
        {/* ── 1. Hero ── */}
        <section data-section="hero" aria-labelledby="hgh-hero-title" className="relative">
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
                  id="hgh-hero-title"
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
                    href="#gallery"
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

        {/* ── 2. Thư viện ảnh thực tế (trọng tâm) ── */}
        <section id="gallery" data-section="gallery" aria-labelledby="hgh-gallery-title" className="py-14 md:py-24 bg-[#EBEEF6] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="gallery.label" className={`${LABEL} text-[#8E4E00]`}>{t.gallery.label}</p>
                <h2 id="hgh-gallery-title" data-field="gallery.title" className={`${H2} mt-1`}>{t.gallery.title}</h2>
              </div>
              <p data-field="gallery.note" className="text-[13px] leading-[18px] font-medium text-[#43474E]">{t.gallery.note}</p>
            </Reveal>
            <ul className="grid grid-cols-2 lg:grid-cols-12 gap-3 md:gap-4">
              {GALLERY_KEYS.map((key, i) => {
                const item = t.gallery.items[i];
                if (!item) return null;
                const wide = GALLERY_WIDE[i];
                return (
                  <Reveal
                    as="li"
                    key={key}
                    variant={wide ? 'blur-up' : 'zoom-in'}
                    delay={wide ? 0 : ((i - 1) % 4) * 80}
                    className={`relative rounded-md overflow-hidden border border-[#C4C6CF] bg-[#DFE2EB] ${GALLERY_LAYOUT[i]}`}
                  >
                    <figure className="w-full h-full m-0">
                      <img src={IMG[key]} alt={item.caption} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      {wide ? (
                        <figcaption className="absolute inset-x-0 bottom-0 bg-[#101419]/85 text-[#F8F9FF] px-4 md:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                          <span data-field={`gallery.items.${i}.caption`} className="text-sm md:text-base font-semibold leading-6">{item.caption}</span>
                          <span data-field={`gallery.items.${i}.meta`} className="text-[13px] font-medium text-[#F49432] shrink-0">{item.meta}</span>
                        </figcaption>
                      ) : (
                        <figcaption className="absolute inset-x-0 bottom-0 bg-[#101419]/80 text-[#F8F9FF] px-3 py-2">
                          <span data-field={`gallery.items.${i}.caption`} className="text-xs font-medium">{item.caption}</span>
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 3. Ảnh phòng nghỉ ── */}
        <section id="rooms" data-section="rooms" aria-labelledby="hgh-rooms-title" className="py-14 md:py-24 bg-[#F8F9FF] border-t border-[#C4C6CF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="rooms.label" className={`${LABEL} text-[#022448]`}>{t.rooms.label}</p>
                <h2 id="hgh-rooms-title" data-field="rooms.title" className={`${H2} mt-1`}>{t.rooms.title}</h2>
              </div>
              <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo_rooms" className="inline-flex items-center gap-1 text-sm font-medium text-[#022448] hover:underline">
                <span data-field="rooms.cta">{t.rooms.cta}</span>
                <ArrowRight aria-hidden className="w-4 h-4" />
              </a>
            </Reveal>
            <MenuPager
              items={t.rooms.items}
              pageSize={3}
              mobilePageSize={2}
              path="rooms.items"
              unit="room"
              lang={activeLang}
              accent="#022448"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {page.map((room, i) => {
                    const idx = start + i;
                    return (
                      <Reveal as="li" key={idx} variant="fade-up" delay={i * 120}>
                        <figure className="m-0 bg-white border border-[#C4C6CF] rounded-md overflow-hidden h-full flex flex-col">
                          <div className="aspect-[4/3] overflow-hidden bg-[#EBEEF6]">
                            <RoomPhoto src={roomImage(ROOM_IMAGES, idx, room)} alt={room.name} name={room.name} accent="#022448" className="w-full h-full object-cover" />
                          </div>
                          <figcaption className="p-4 flex flex-col gap-3 flex-1">
                            <span className="flex items-center justify-between gap-3">
                              <span data-field={`rooms.items.${idx}.name`} className="text-base font-semibold leading-6">{room.name}</span>
                              <span data-field={`rooms.items.${idx}.meta`} className="text-xs font-medium text-[#43474E] text-right">{room.meta}</span>
                            </span>
                            <a
                              href="#booking-request"
                              onClick={() => prefillBooking(room.name)}
                              data-track="room_book"
                              className="mt-auto inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded border border-[#022448] text-[#022448] hover:bg-[#EBEEF6] transition-colors text-sm font-medium"
                            >
                              <CalendarCheck aria-hidden className="w-4 h-4" />
                              {bl.bookThis}
                            </a>
                          </figcaption>
                        </figure>
                      </Reveal>
                    );
                  })}
                </ul>
              )}
            />
          </div>
        </section>

        {/* ── 4. Tiện nghi ── */}
        <section id="amenities" data-section="amenities" aria-labelledby="hgh-amenities-title" className="py-14 md:py-20 bg-[#F1F3FC] border-t border-[#C4C6CF]">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="mb-8">
              <p data-field="amenities.label" className={`${LABEL} text-[#8E4E00]`}>{t.amenities.label}</p>
              <h2 id="hgh-amenities-title" data-field="amenities.title" className={`${H2} mt-1`}>{t.amenities.title}</h2>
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

        {/* ── Mini ERP — form yêu cầu đặt phòng (về Dashboard + email chủ site) ── */}
        <BookingRequest
          lang={activeLang}
          rooms={t.rooms.items.map(r => r.name)}
          accent="#022448"
          hostPhone={t.contact.phone}
          className="py-14 md:py-24 bg-[#F8F9FF] border-t border-[#C4C6CF]"
          innerClassName="max-w-[1240px]"
        />

        {/* ── 5. Đánh giá (nền tối) ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="hgh-reviews-title" className="py-14 md:py-24 bg-[#101419] text-[#F8F9FF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={`${LABEL} text-[#F49432]`}>{t.reviews.label}</p>
                <h2 id="hgh-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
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

        {/* ── 6. Bản đồ + Liên hệ trực tiếp ── */}
        <section id="map" data-section="map" aria-labelledby="hgh-map-title" className="py-14 md:py-24 bg-[#F8F9FF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={`${LABEL} text-[#022448]`}>{t.map.label}</p>
              <h2 id="hgh-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
              <p data-field="map.desc" className="text-base leading-[26px] text-[#43474E] text-pretty">{t.map.desc}</p>

              <article id="contact" data-section="contact" aria-labelledby="hgh-contact-title" className="bg-[#F1F3FC] border border-[#C4C6CF] rounded-md p-5 md:p-6 flex flex-col gap-4 mt-1 scroll-mt-20">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <h3 id="hgh-contact-title" data-field="contact.title" className="text-base font-semibold leading-6">{t.contact.title}</h3>
                  <a href={telHref} data-track="cta_call_contact_text" className="font-semibold tabular-nums text-[13px] text-[#022448] hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </header>
                <address className="not-italic text-sm text-[#43474E]" data-field="contact.address">{t.contact.address}</address>
                <div className="grid grid-cols-2 gap-2">
                  <a href={telHref} data-track="cta_call" className={`${BTN_PRIMARY} inline-flex py-3 px-4`}>
                    <Phone aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                  </a>
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track="cta_zalo"
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#F8F9FF] text-[#181C22] border border-[#74777F] rounded text-sm font-medium hover:bg-white transition-colors"
                  >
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
                  className="group block relative aspect-[16/10] w-full rounded-md overflow-hidden border border-[#C4C6CF] bg-[#EBEEF6] hover:border-[#022448] transition-colors"
                >
                  <svg className="w-full h-full text-[#022448]/20" viewBox="0 0 800 500" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.1" />
                    <path d="M260 0C240 160 280 320 250 500H380C410 320 370 160 390 0H260Z" fill="currentColor" fillOpacity="0.28" />
                    <path d="M180 245H540" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                    <path d="M470 0V500M640 0V500M0 140H800M0 360H800" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 bg-[#101419] text-[#F8F9FF] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
                    <Sparkles aria-hidden className="w-4 h-4 text-[#F49432] shrink-0" />
                    <span data-field="map.pinLandmark" className="text-xs font-medium whitespace-nowrap">{t.map.pinLandmark}</span>
                  </span>
                  <span className="absolute top-1/3 left-2/3 -translate-x-1/2 -translate-y-1/2 bg-white border border-[#022448] rounded px-3 py-1.5 flex items-center gap-1 shadow-sm">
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
