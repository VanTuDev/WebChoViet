/**
 * ─── Villa-12 · Hàn River Black Villa — Đà Nẵng ──────────────────────────────
 * Biệt thự nguyên căn kiến trúc đen tối giản, hồ bơi đá bazan riêng, cách Cầu
 * Sông Hàn 3 phút đi bộ. Chuyển từ thiết kế Google Stitch (1440px) → responsive.
 *
 * Bản sắc: nền trắng sáng tương phản ảnh kiến trúc đen, navy (#022448) + vàng
 * (#F49432), tiêu đề Be Vietnam Pro đậm, bento ảnh + dải 4 điểm nổi bật.
 *
 * Mọi CTA đặt phòng dẫn về Zalo / gọi điện — không có luồng booking thật.
 */
import {
  Waves,
  BedDouble,
  KeyRound,
  Car,
  Phone,
  MessageCircle,
  MapPin,
  Map as MapIcon,
  Navigation,
  ExternalLink,
  Sparkles,
  Star,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { BookingRequest } from '../../_shared/booking';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgPool from './images/pool.jpg';
import imgLivingRoom from './images/livingRoom.jpg';
import imgBedroom from './images/bedroom.jpg';
import imgHanBridge from './images/hanBridge.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

/** Slot ảnh (key khớp imageSlots trong categories/villa.ts) → ảnh mặc định */
const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  pool: imgPool,
  livingRoom: imgLivingRoom,
  bedroom: imgBedroom,
  hanBridge: imgHanBridge,
};

// ── Trang trí gán theo thứ tự item (không phải nội dung dịch → không nằm trong i18n) ──
const HIGHLIGHT_ICONS = [Waves, BedDouble, KeyRound, Car];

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
const FIG_CAPTION = 'absolute inset-x-0 bottom-0 bg-[#101419]/85 text-[#F8F9FF] px-4 md:px-6 py-3 flex items-center justify-between gap-3';

export default function Villa12({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG: Record<string, string> = { ...DEFAULT_IMGS, ...images };

  const telHref = `tel:${t.contact.phone.replace(/[^\d+]/g, '')}`;
  const zaloHref = `https://zalo.me/${t.contact.zalo.replace(/\D/g, '')}`;
  const directionsHref = mapsSearchUrl(t.contact.address);

  return (
    // break-keep chỉ cho tiếng Hàn (ngắt dòng theo từ); tiếng Trung không có dấu cách nên giữ mặc định
    <div className={`bg-[#F8F9FF] text-[#181C22] antialiased overflow-x-hidden pb-16 md:pb-0 ${activeLang === 'ko' ? 'break-keep' : ''}`}>
      <link rel="stylesheet" href={CJK_FONT_URL} />

      {/* ── Header trắng dính (KHÔNG bọc Reveal — transform làm lệch sticky) ── */}
      <header data-section="nav" className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#C4C6CF]">
        <nav className="max-w-[1240px] mx-auto px-5 md:px-12 py-3 md:py-4 flex items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded bg-[#022448] text-white flex items-center justify-center shrink-0">
              <Waves aria-hidden className="w-4 h-4" />
            </span>
            <span data-field="nav.brand" className="font-bold text-xl leading-7 truncate">{t.nav.brand}</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#43474E]">
            <li><a href="#spaces" data-field="nav.linkSpaces" className="hover:text-[#022448] transition-colors">{t.nav.linkSpaces}</a></li>
            <li><a href="#bridge" data-field="nav.linkBridge" className="hover:text-[#022448] transition-colors">{t.nav.linkBridge}</a></li>
            <li><a href="#reviews" data-field="nav.linkReviews" className="hover:text-[#022448] transition-colors">{t.nav.linkReviews}</a></li>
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
        <section data-section="hero" aria-labelledby="hrv-hero-title" className="relative">
          <div className="relative max-w-[1440px] mx-auto w-full min-h-[560px] md:min-h-0 md:aspect-[16/9] md:max-h-[660px] overflow-hidden bg-[#101419]">
            <img src={IMG.heroBg} alt={t.hero.title} width={1440} height={810} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101419]/90 via-[#101419]/55 to-[#101419]/15" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="max-w-[1240px] mx-auto px-5 md:px-12 pb-10 md:pb-12 text-[#F8F9FF]">
                <Reveal as="p" variant="fade-up" data-field="hero.eyebrow" className={`${LABEL} text-[#F49432]`}>
                  {t.hero.eyebrow}
                </Reveal>
                <Reveal
                  as="h1"
                  id="hrv-hero-title"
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
                    className="inline-flex items-center justify-center px-8 py-3.5 bg-white text-[#181C22] rounded border border-[#74777F] text-sm font-medium hover:bg-[#F1F3FC] transition-colors"
                  >
                    {t.hero.btnSecondary}
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Hồ bơi & không gian (nền trắng) ── */}
        <section id="spaces" data-section="spaces" aria-labelledby="hrv-spaces-title" className="py-14 md:py-24 bg-white border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="spaces.label" className={`${LABEL} text-[#8E4E00]`}>{t.spaces.label}</p>
                <h2 id="hrv-spaces-title" data-field="spaces.title" className={`${H2} mt-1`}>{t.spaces.title}</h2>
              </div>
              <p data-field="spaces.priceTag" className="font-semibold tabular-nums text-[13px] leading-[18px] text-[#022448]">{t.spaces.priceTag}</p>
            </Reveal>

            {/* Bento ảnh: hồ bơi lớn + 2 ảnh xếp chồng */}
            <ul className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 mb-8">
              <Reveal as="li" variant="blur-up" className="lg:col-span-7 relative aspect-[16/10] rounded-md overflow-hidden border border-[#C4C6CF]">
                <figure className="w-full h-full m-0">
                  <img src={IMG.pool} alt={t.spaces.main.caption} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                  <figcaption className={FIG_CAPTION}>
                    <span data-field="spaces.main.caption" className="text-base font-semibold leading-6">{t.spaces.main.caption}</span>
                    <span data-field="spaces.main.meta" className="text-[13px] font-medium text-[#F49432] shrink-0">{t.spaces.main.meta}</span>
                  </figcaption>
                </figure>
              </Reveal>
              <li className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-4 lg:gap-6">
                {([
                  { key: 'livingRoom', item: t.spaces.side[0], field: 'spaces.side.0.caption' },
                  { key: 'bedroom', item: t.spaces.side[1], field: 'spaces.side.1.caption' },
                ]).map(({ key, item, field }, i) => item && (
                  <Reveal key={key} variant="zoom-in" delay={100 + i * 120} className="relative aspect-[16/10] rounded-md overflow-hidden border border-[#C4C6CF]">
                    <figure className="w-full h-full m-0">
                      <img src={IMG[key]} alt={item.caption} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      <figcaption className="absolute inset-x-0 bottom-0 bg-[#101419]/80 text-[#F8F9FF] px-4 py-2.5">
                        <span data-field={field} className="text-sm font-medium">{item.caption}</span>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </li>
            </ul>

            {/* Dải 4 điểm nổi bật (tiện nghi) */}
            <ul aria-label={t.spaces.title} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {t.spaces.highlights.map((h, i) => {
                const Icon = HIGHLIGHT_ICONS[i] ?? Waves;
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 80} className="bg-[#F1F3FC] border border-[#C4C6CF] rounded-md p-5 md:p-6 flex items-center gap-4">
                    <Icon aria-hidden className="w-6 h-6 text-[#022448] shrink-0" />
                    <p>
                      <span data-field={`spaces.highlights.${i}.title`} className="block text-base font-semibold leading-6">{h.title}</span>
                      <span data-field={`spaces.highlights.${i}.desc`} className="block text-sm leading-[22px] text-[#43474E]">{h.desc}</span>
                    </p>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 3. Cầu Sông Hàn: khoảng cách + liên hệ ── */}
        <section id="bridge" data-section="bridge" aria-labelledby="hrv-bridge-title" className="py-14 md:py-24 bg-[#F8F9FF] border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <Reveal variant="fade-up">
                <p data-field="bridge.label" className={`${LABEL} text-[#8E4E00]`}>{t.bridge.label}</p>
                <h2 id="hrv-bridge-title" data-field="bridge.title" className={`${H2} mt-1`}>{t.bridge.title}</h2>
                <p data-field="bridge.desc" className="text-base leading-[26px] text-[#43474E] mt-2 text-pretty">{t.bridge.desc}</p>
              </Reveal>
              <Reveal variant="fade-up" delay={120} className="bg-white border border-[#C4C6CF] rounded-md px-6">
                <ul className="divide-y divide-[#C4C6CF]">
                  {t.bridge.distances.map((item, i) => (
                    <li key={i} className="py-4 flex items-center justify-between gap-4">
                      <span data-field={`bridge.distances.${i}.place`} className="text-base font-semibold leading-6">{item.place}</span>
                      <span data-field={`bridge.distances.${i}.time`} className="text-[13px] leading-[18px] font-medium tabular-nums text-[#022448] bg-[#D5E3FF] px-3 py-1 rounded-sm shrink-0">{item.time}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <Reveal variant="zoom-in" delay={100} className="relative aspect-[16/10] rounded-md overflow-hidden border border-[#C4C6CF]">
                <figure className="w-full h-full m-0">
                  <img src={IMG.hanBridge} alt={t.bridge.photo.caption} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                  <figcaption className={FIG_CAPTION}>
                    <span data-field="bridge.photo.caption" className="text-base font-semibold leading-6">{t.bridge.photo.caption}</span>
                    <span data-field="bridge.photo.meta" className="text-[13px] font-medium text-[#F49432] shrink-0">{t.bridge.photo.meta}</span>
                  </figcaption>
                </figure>
              </Reveal>
              <Reveal
                as="article"
                id="contact"
                data-section="contact"
                aria-labelledby="hrv-contact-title"
                variant="fade-up"
                delay={200}
                className="bg-white border border-[#C4C6CF] rounded-md p-5 md:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 scroll-mt-20"
              >
                <header>
                  <h3 id="hrv-contact-title" data-field="contact.label" className={`${LABEL} text-[#8E4E00]`}>{t.contact.label}</h3>
                  <a href={telHref} data-track="cta_call_contact_text" className="font-bold text-xl leading-7 tabular-nums mt-1 inline-block hover:underline">
                    <span data-field="contact.phone">{t.contact.phone}</span>
                  </a>
                </header>
                <p className="grid grid-cols-2 gap-2">
                  <a href={telHref} data-track="cta_call" className="inline-flex items-center justify-center gap-1 px-5 py-3 bg-[#F1F3FC] text-[#181C22] border border-[#74777F] rounded text-sm font-medium hover:bg-white transition-colors">
                    <Phone aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnCall">{t.contact.btnCall}</span>
                  </a>
                  <a href={zaloHref} target="_blank" rel="noopener noreferrer" data-track="cta_zalo" className={`${BTN_PRIMARY} inline-flex px-5 py-3`}>
                    <MessageCircle aria-hidden className="w-4 h-4" />
                    <span data-field="contact.btnZalo">{t.contact.btnZalo}</span>
                  </a>
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Mini ERP — form yêu cầu đặt villa (nguyên căn → không cần chọn phòng) ── */}
        <BookingRequest
          lang={activeLang}
          accent="#022448"
          hostPhone={t.contact.phone}
          className="py-14 md:py-24 bg-white border-t border-[#C4C6CF]"
          innerClassName="max-w-[1240px]"
        />

        {/* ── 4. Đánh giá ── */}
        <section id="reviews" data-section="reviews" aria-labelledby="hrv-reviews-title" className="py-14 md:py-24 bg-[#EBEEF6] border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12">
            <Reveal variant="fade-up" className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
              <div>
                <p data-field="reviews.label" className={`${LABEL} text-[#8E4E00]`}>{t.reviews.label}</p>
                <h2 id="hrv-reviews-title" data-field="reviews.title" className={`${H2} mt-1`}>{t.reviews.title}</h2>
              </div>
              <p data-field="reviews.count" className="text-[13px] leading-[18px] font-medium text-[#022448]">{t.reviews.count}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {t.reviews.items.map((review, i) => {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 5));
                return (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 120} className="h-full">
                    <article className="bg-white border border-[#C4C6CF] rounded-md p-6 flex flex-col justify-between gap-4 h-full">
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

        {/* ── 5. Bản đồ Google Maps ── */}
        <section id="map" data-section="map" aria-labelledby="hrv-map-title" className="py-14 md:py-24 bg-white border-t border-[#C4C6CF] scroll-mt-16">
          <div className="max-w-[1240px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="fade-up" className="lg:col-span-5 flex flex-col gap-4">
              <p data-field="map.label" className={`${LABEL} text-[#8E4E00]`}>{t.map.label}</p>
              <h2 id="hrv-map-title" data-field="map.title" className={H2}>{t.map.title}</h2>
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
                    <rect width="800" height="500" fill="currentColor" fillOpacity="0.08" />
                    <path d="M250 0C235 165 270 330 245 500H375C400 330 365 165 380 0H250Z" fill="currentColor" fillOpacity="0.22" />
                    <path d="M160 220H540" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                    <path d="M480 0V500M640 0V500M0 120H800M0 360H800" stroke="currentColor" strokeWidth="1.5" />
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

      {/* ── Footer sáng ── */}
      <footer data-section="footer" className="bg-[#F1F3FC] text-[#181C22] py-8 border-t border-[#C4C6CF]">
        <div className="max-w-[1240px] mx-auto px-5 md:px-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p data-field="footer.brand" className="font-bold text-xl leading-7">{t.footer.brand}</p>
            <address className="not-italic text-sm text-[#43474E]" data-field="contact.address">{t.contact.address}</address>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={telHref} data-track="cta_call_footer" className="font-semibold tabular-nums inline-flex items-center gap-1 text-[13px] text-[#022448] hover:underline">
              <Phone aria-hidden className="w-4 h-4 shrink-0" />
              <span>{t.contact.phone}</span>
            </a>
            <p data-field="footer.copy" className="text-xs font-medium text-[#43474E]">{t.footer.copy}</p>
          </div>
        </div>
      </footer>

      {/* ── Thanh CTA dính đáy trên mobile (KHÔNG bọc Reveal — fixed) ── */}
      <nav aria-label={t.contact.label} className="fixed inset-x-0 bottom-0 z-40 md:hidden grid grid-cols-2 gap-2 p-2 bg-white/95 backdrop-blur-sm border-t border-[#C4C6CF]">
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
