import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Cloud, Thermometer, CheckCircle2, MapPin, Clock, Phone, Mail, Bike, Car, Navigation,
  CloudFog, ArrowDown, Star, Coffee,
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
import imgGallery0 from './images/gallery0.jpg';
import imgGallery1 from './images/gallery1.jpg';
import imgGallery2 from './images/gallery2.jpg';
import imgGallery3 from './images/gallery3.jpg';
import imgMenu0 from './images/menu0.jpg';
import imgMenu1 from './images/menu1.jpg';
import imgMenu2 from './images/menu2.jpg';
import imgMenu3 from './images/menu3.jpg';
import imgMenu4 from './images/menu4.jpg';
import imgMenu5 from './images/menu5.jpg';
import imgMoment0 from './images/moment0.jpg';
import imgMoment1 from './images/moment1.jpg';
import imgMoment2 from './images/moment2.jpg';
import imgMap from './images/map.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  gallery0: imgGallery0, gallery1: imgGallery1, gallery2: imgGallery2, gallery3: imgGallery3,
  menu0: imgMenu0, menu1: imgMenu1, menu2: imgMenu2, menu3: imgMenu3, menu4: imgMenu4, menu5: imgMenu5,
  moment0: imgMoment0, moment1: imgMoment1, moment2: imgMoment2,
  map: imgMap,
};


const GALLERY_KEYS = ['gallery0', 'gallery1', 'gallery2', 'gallery3'] as const;
const MENU_KEYS = ['menu0', 'menu1', 'menu2', 'menu3', 'menu4', 'menu5'] as const;
/** Ảnh món: slot cũ "menu0-5" theo thứ tự món mẫu; món chủ quán thêm không mượn ảnh mẫu */
const MENU_IMAGES = { path: 'menu.items', defaults: MENU_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: MENU_KEYS } as const;
const MOMENT_KEYS = ['moment0', 'moment1', 'moment2'] as const;
const GALLERY_ALTS = [
  'Misty dawn porch above a sea of clouds',
  'Charcoal fireplace inside the wooden house',
  'Tea table overlooking golden rice terraces',
  'Sunset over the valley from a wooden deck',
];
const ROUTE_ICONS = [Bike, Car];

/* Keyframes mây trôi — đặt tiền tố "bsm-" để không đụng class của app. Tôn trọng reduced-motion. */
const MIST_CSS = `
@keyframes bsm-drift-slow{0%{transform:translate3d(-6%,0,0) scale(1);opacity:.45}50%{transform:translate3d(6%,-8px,0) scale(1.08);opacity:.72}100%{transform:translate3d(-6%,0,0) scale(1);opacity:.45}}
@keyframes bsm-drift-fast{0%{transform:translate3d(8%,-4px,0) scale(1.04);opacity:.35}50%{transform:translate3d(-8%,4px,0) scale(.96);opacity:.65}100%{transform:translate3d(8%,-4px,0) scale(1.04);opacity:.35}}
.bsm-mist-slow{animation:bsm-drift-slow 28s ease-in-out infinite;will-change:transform,opacity}
.bsm-mist-fast{animation:bsm-drift-fast 19s ease-in-out infinite;will-change:transform,opacity}
.bsm-mask{-webkit-mask-image:radial-gradient(ellipse at center,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 75%);mask-image:radial-gradient(ellipse at center,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 75%)}
@media (prefers-reduced-motion:reduce){.bsm-mist-slow,.bsm-mist-fast{animation:none!important}}
`;

export default function Coffe13({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG = { ...DEFAULT_IMGS, ...images };
  const resolveImg = createMenuImageResolver(images);
  const menuItems = Array.isArray(t.menu.items) ? t.menu.items : [];

  const [booked, setBooked] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBooked(true);
  };

  return (
    <div className="bg-[#fdf9f3] text-[#1c1c18] antialiased overflow-x-hidden selection:bg-[#ffdbca] selection:text-[#331200]">
      <style>{MIST_CSS}</style>

      {/* Header */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#fdf9f3]/90 backdrop-blur-md border-b border-[#d7c2b9]/40">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-6">
          <a href="#top" className="flex flex-col leading-tight">
            <span data-field="nav.brand" className="text-xl text-[#703e20] font-medium">{t.nav.brand}</span>
            <span data-field="nav.tagline" className="text-[10px] uppercase tracking-[0.18em] text-[#4f6351] whitespace-nowrap">{t.nav.tagline}</span>
          </a>
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-7 text-sm text-[#52443d] whitespace-nowrap">
              <li><a className="hover:text-[#703e20] transition-colors" href="#top">{t.nav.linkHome}</a></li>
              <li><a className="hover:text-[#703e20] transition-colors" href="#phong-canh">{t.nav.linkGallery}</a></li>
              <li><a className="hover:text-[#703e20] transition-colors" href="#thuc-don">{t.nav.linkMenu}</a></li>
              <li><a className="hover:text-[#703e20] transition-colors" href="#danh-gia">{t.nav.linkReviews}</a></li>
              <li><a className="hover:text-[#703e20] transition-colors" href="#chi-duong">{t.nav.linkContact}</a></li>
            </ul>
          </nav>
          <div className="flex items-center gap-4">
            <p data-field="nav.weather" className="hidden 2xl:flex items-center gap-2 text-xs text-[#4f6351] whitespace-nowrap bg-[#cfe6cf]/60 px-3 py-1.5 rounded-full">
              <Thermometer aria-hidden className="w-4 h-4" />{t.nav.weather}
            </p>
            <a data-track="cta_reserve" data-field="nav.cta" href="#giu-cho" className="bg-[#703e20] text-white text-sm font-medium px-5 py-2 rounded-full hover:bg-[#8c5535] transition-colors whitespace-nowrap">
              {t.nav.cta}
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section data-section="hero" className="relative h-[82vh] min-h-[560px] flex items-end overflow-hidden">
          <img src={IMG.heroBg} alt="Photographer watching the sunrise over a sea of clouds in Ta Xua" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c18]/85 via-[#1c1c18]/25 to-transparent" />
          {/* lớp mây trôi */}
          <div aria-hidden className="bsm-mist-slow bsm-mask absolute -left-10 bottom-0 w-[70%] h-40 rounded-full bg-white/40 blur-3xl" />
          <div aria-hidden className="bsm-mist-fast bsm-mask absolute -right-10 bottom-10 w-[60%] h-32 rounded-full bg-white/30 blur-3xl" />
          <div className="relative max-w-[1280px] mx-auto w-full px-5 md:px-10 pb-16 md:pb-20">
            <Reveal as="p" data-field="hero.eyebrow" className="flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[#ffdcc3] mb-4">
              <Cloud aria-hidden className="w-4 h-4" />{t.hero.eyebrow}
            </Reveal>
            <Reveal as="h1" delay={100} data-field="hero.title" className="text-4xl sm:text-5xl md:text-6xl text-white font-medium leading-tight max-w-3xl mb-4">{t.hero.title}</Reveal>
            <Reveal as="p" delay={200} data-field="hero.subtitle" className="text-white/85 text-lg font-light max-w-xl mb-8">{t.hero.subtitle}</Reveal>
            <Reveal delay={300} className="flex flex-wrap gap-3">
              <a data-track="cta_reserve" data-field="hero.btnPrimary" href="#giu-cho" className="bg-white text-[#1c1c18] px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-[#f1ede7] transition-colors shadow-lg">{t.hero.btnPrimary}</a>
              <a data-field="hero.btnSecondary" href="#phong-canh" className="inline-flex items-center gap-2 border border-white/50 text-white px-7 py-3.5 rounded-full text-sm font-medium backdrop-blur-sm hover:bg-white/10 transition-colors">
                {t.hero.btnSecondary}<ArrowDown aria-hidden className="w-4 h-4" />
              </a>
            </Reveal>
          </div>
        </section>

        {/* Gallery */}
        <section data-section="gallery" id="phong-canh" aria-labelledby="gallery-title" className="max-w-[1280px] mx-auto px-5 md:px-10 py-20">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <h2 id="gallery-title" data-field="gallery.title" className="text-3xl md:text-4xl font-medium text-[#703e20] max-w-xl">{t.gallery.title}</h2>
            <p data-field="gallery.subtitle" className="text-[#52443d] max-w-md">{t.gallery.subtitle}</p>
          </Reveal>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.gallery.items.map((g, i) => (
              <Reveal as="li" key={i} variant="zoom-in" delay={i * 90} className={`group ${i % 2 === 1 ? 'lg:mt-12' : ''}`}>
                <figure className="m-0 relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md">
                  <img src={IMG[GALLERY_KEYS[i]]} alt={GALLERY_ALTS[i]} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
                  <p className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                    <span className="bg-black/30 backdrop-blur px-2.5 py-1 rounded-full">{t.gallery.cornerLabel} 0{i + 1}</span>
                    <time data-field={`gallery.items.${i}.time`} className="bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">{g.time}</time>
                  </p>
                  <figcaption className="absolute bottom-4 left-4 right-4 text-white">
                    <span data-field={`gallery.items.${i}.title`} className="block text-xl font-medium mb-1">{g.title}</span>
                    <span data-field={`gallery.items.${i}.text`} className="block text-xs text-white/80 leading-relaxed">{g.text}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Menu */}
        <section data-section="menu" id="thuc-don" aria-labelledby="menu-title" className="bg-[#f7f3ed] py-20">
          <div className="max-w-[1280px] mx-auto px-5 md:px-10">
            <Reveal className="text-center max-w-xl mx-auto mb-12">
              <p data-field="menu.label" className="text-xs uppercase tracking-[0.22em] text-[#4f6351] font-semibold mb-2">{t.menu.label}</p>
              <h2 id="menu-title" data-field="menu.title" className="text-3xl md:text-4xl font-medium text-[#703e20] mb-2">{t.menu.title}</h2>
              <p data-field="menu.subtitle" className="text-[#52443d]">{t.menu.subtitle}</p>
            </Reveal>
            <MenuPager
              items={menuItems}
              pageSize={6}
              mobilePageSize={3}
              path="menu.items"
              lang={activeLang}
              accent="#703e20"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {page.map((m, n) => {
                    const i = start + n;
                    return (
                      <Reveal as="li" key={i} delay={(n % 3) * 90} className="bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col group">
                        <figure className="m-0 relative h-48 overflow-hidden">
                          <MenuPhoto
                            src={resolveImg(MENU_IMAGES, i, m)}
                            alt={m.name}
                            accent="#703e20"
                            fallbackIcon={Coffee}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {hasText(m.tag) && (
                            <figcaption data-field={`menu.items.${i}.tag`} className="absolute bottom-3 left-3 bg-[#fdf9f3]/90 text-[#4f6351] text-[11px] font-semibold px-2.5 py-1 rounded-full">{m.tag}</figcaption>
                          )}
                        </figure>
                        <div className="p-5 flex flex-col gap-2 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <h3 data-field={`menu.items.${i}.name`} className="text-lg font-medium text-[#1c1c18] leading-snug">{m.name}</h3>
                            <span data-field={`menu.items.${i}.price`} className="font-semibold text-[#703e20] whitespace-nowrap">{m.price}</span>
                          </div>
                          {hasText(m.desc) && <p data-field={`menu.items.${i}.desc`} className="text-sm text-[#52443d] leading-relaxed">{m.desc}</p>}
                        </div>
                      </Reveal>
                    );
                  })}
                </ul>
              )}
            />
          </div>
        </section>

        {/* Reviews */}
        <section data-section="testimonials" id="danh-gia" aria-labelledby="reviews-title" className="max-w-[1280px] mx-auto px-5 md:px-10 py-20">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <h2 id="reviews-title" data-field="reviews.title" className="text-3xl md:text-4xl font-medium text-[#703e20]">{t.reviews.title}</h2>
            <p className="flex items-center gap-3">
              <span aria-hidden className="flex text-[#8c5535]">{[0, 1, 2, 3, 4].map(n => <Star key={n} className="w-4 h-4 fill-current" />)}</span>
              <strong data-field="reviews.rating" className="text-3xl text-[#703e20]">{t.reviews.rating}</strong>
              <span data-field="reviews.ratingNote" className="text-sm text-[#52443d]">{t.reviews.ratingNote}</span>
            </p>
          </Reveal>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.reviews.items.map((r, i) => (
              <Reveal as="li" key={i} delay={i * 100} className="bg-[#f7f3ed] rounded-2xl overflow-hidden flex flex-col">
                <img src={IMG[MOMENT_KEYS[i]]} alt="" loading="lazy" className="w-full h-40 object-cover" />
                <blockquote data-field={`reviews.items.${i}.quote`} className="p-6 text-[#1c1c18] leading-relaxed italic">&ldquo;{r.quote}&rdquo;</blockquote>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Route + booking */}
        <section data-section="contact" id="chi-duong" aria-labelledby="route-title" className="bg-[#f1ede7] py-20">
          <div className="max-w-[1280px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <Reveal className="mb-8">
                <h2 id="route-title" data-field="route.title" className="text-3xl md:text-4xl font-medium text-[#703e20] mb-2">{t.route.title}</h2>
                <p data-field="route.subtitle" className="text-[#52443d]">{t.route.subtitle}</p>
              </Reveal>
              <ul className="flex flex-col gap-4 mb-6">
                {t.route.items.map((r, i) => {
                  const Icon = ROUTE_ICONS[i] ?? Car;
                  return (
                    <Reveal as="li" key={i} delay={i * 90} className="bg-white rounded-xl p-5 flex gap-4 shadow-sm">
                      <span className="w-11 h-11 rounded-full bg-[#cfe6cf] text-[#536856] flex items-center justify-center shrink-0"><Icon aria-hidden className="w-5 h-5" /></span>
                      <div>
                        <h3 data-field={`route.items.${i}.title`} className="font-semibold text-[#703e20] mb-1">{r.title}</h3>
                        <p data-field={`route.items.${i}.text`} className="text-sm text-[#52443d] leading-relaxed">{r.text}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </ul>
              <Reveal className="relative rounded-2xl overflow-hidden shadow-md bg-white aspect-[16/10]">
                {t.route.mapUrl ? (
                  <iframe
                    src={toGoogleMapsEmbedUrl(t.route.mapUrl)}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps"
                    allowFullScreen
                  />
                ) : (
                  <img src={IMG.map} alt={t.route.mapAlt} loading="lazy" className="w-full h-full object-cover" />
                )}
                <a
                  data-track="cta_directions"
                  data-field="route.btnMaps"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.footer.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-2 bg-[#703e20] text-white text-sm px-4 py-2 rounded-lg shadow hover:bg-[#8c5535]"
                >
                  <Navigation aria-hidden className="w-4 h-4" />{t.route.btnMaps}
                </a>
              </Reveal>
            </div>

            <Reveal id="giu-cho" variant="fade-left" className="bg-white rounded-3xl p-6 md:p-10 shadow-lg self-start">
              <h3 data-field="booking.title" className="text-2xl font-medium text-[#703e20] mb-2">{t.booking.title}</h3>
              <p data-field="booking.subtitle" className="text-sm text-[#52443d] mb-6">{t.booking.subtitle}</p>
              {booked ? (
                <div role="status" className="text-center py-8">
                  <CheckCircle2 aria-hidden className="w-12 h-12 text-[#4f6351] mx-auto mb-3" />
                  <h4 data-field="booking.successTitle" className="text-lg font-semibold text-[#703e20] mb-2">{t.booking.successTitle}</h4>
                  <p data-field="booking.successText" className="text-sm text-[#52443d] mb-5">{t.booking.successText}</p>
                  <button type="button" data-field="booking.again" onClick={() => setBooked(false)} className="text-sm font-medium text-[#703e20] underline cursor-pointer">{t.booking.again}</button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block sm:col-span-2">
                    <span data-field="booking.nameLabel" className="block text-xs font-medium text-[#52443d] mb-1">{t.booking.nameLabel}</span>
                    <input required placeholder={t.booking.namePlaceholder} className="w-full px-4 py-3 rounded-xl bg-[#f7f3ed] text-sm outline-none focus:ring-1 focus:ring-[#703e20]" />
                  </label>
                  <label className="block">
                    <span data-field="booking.phoneLabel" className="block text-xs font-medium text-[#52443d] mb-1">{t.booking.phoneLabel}</span>
                    <input type="tel" required placeholder={t.booking.phonePlaceholder} className="w-full px-4 py-3 rounded-xl bg-[#f7f3ed] text-sm outline-none focus:ring-1 focus:ring-[#703e20]" />
                  </label>
                  <label className="block">
                    <span data-field="booking.dateLabel" className="block text-xs font-medium text-[#52443d] mb-1">{t.booking.dateLabel}</span>
                    <input type="date" required className="w-full px-4 py-3 rounded-xl bg-[#f7f3ed] text-sm outline-none focus:ring-1 focus:ring-[#703e20]" />
                  </label>
                  <label className="block">
                    <span data-field="booking.timeLabel" className="block text-xs font-medium text-[#52443d] mb-1">{t.booking.timeLabel}</span>
                    <select className="w-full px-4 py-3 rounded-xl bg-[#f7f3ed] text-sm outline-none focus:ring-1 focus:ring-[#703e20]">
                      {t.booking.slots.map((s, i) => <option key={i}>{s}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span data-field="booking.seatLabel" className="block text-xs font-medium text-[#52443d] mb-1">{t.booking.seatLabel}</span>
                    <select className="w-full px-4 py-3 rounded-xl bg-[#f7f3ed] text-sm outline-none focus:ring-1 focus:ring-[#703e20]">
                      {t.booking.seats.map((s, i) => <option key={i}>{s}</option>)}
                    </select>
                  </label>
                  <button type="submit" data-track="cta_reserve_submit" data-field="booking.submit" className="sm:col-span-2 py-3.5 rounded-xl bg-[#703e20] text-white text-sm font-semibold hover:bg-[#8c5535] transition-colors shadow-md cursor-pointer">
                    {t.booking.submit}
                  </button>
                </form>
              )}
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer data-section="footer" className="bg-[#31302d] text-[#f4f0ea]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 text-sm">
          <div>
            <p className="text-xl text-[#ffdcc3] mb-1"><span data-field="nav.brand">{t.nav.brand}</span></p>
            <p data-field="nav.tagline" className="text-[11px] uppercase tracking-[0.18em] text-[#b6ccb6] mb-4">{t.nav.tagline}</p>
            <p data-field="footer.about" className="text-xs text-[#f4f0ea]/70 leading-relaxed mb-4">{t.footer.about}</p>
            <p data-field="footer.place" className="flex items-center gap-2 text-xs text-[#ffdcc3]"><MapPin aria-hidden className="w-4 h-4" />{t.footer.place}</p>
          </div>
          <address className="not-italic flex flex-col gap-3 text-xs text-[#f4f0ea]/80">
            <h2 className="text-sm font-semibold text-white">{t.footer.villageTitle}</h2>
            <p className="flex gap-2"><MapPin aria-hidden className="w-4 h-4 shrink-0 text-[#ffdcc3]" /><span data-field="footer.address">{t.footer.address}</span></p>
            <p className="flex gap-2"><Navigation aria-hidden className="w-4 h-4 shrink-0 text-[#ffdcc3]" /><span data-field="footer.distance">{t.footer.distance}</span></p>
            <p className="flex gap-2"><Clock aria-hidden className="w-4 h-4 shrink-0 text-[#ffdcc3]" /><span data-field="footer.hours">{t.footer.hours}</span></p>
          </address>
          <address className="not-italic flex flex-col gap-3 text-xs text-[#f4f0ea]/80">
            <h2 className="text-sm font-semibold text-white">{t.footer.contactTitle}</h2>
            <p className="flex gap-2"><Phone aria-hidden className="w-4 h-4 shrink-0 text-[#ffdcc3]" /><a data-track="cta_call" data-field="footer.hotline" href={`tel:${t.footer.phone.replace(/\s/g, '')}`}>{t.footer.hotline}</a></p>
            <p className="flex gap-2"><Phone aria-hidden className="w-4 h-4 shrink-0 text-[#ffdcc3]" /><span data-field="footer.bookingLine">{t.footer.bookingLine}</span></p>
            <p className="flex gap-2"><Mail aria-hidden className="w-4 h-4 shrink-0 text-[#ffdcc3]" /><a data-field="footer.email" href={`mailto:${t.footer.email}`}>{t.footer.email}</a></p>
          </address>
          <div className="flex flex-col gap-3 text-xs text-[#f4f0ea]/80">
            <h2 className="text-sm font-semibold text-white">{t.footer.forecastTitle}</h2>
            <p className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3">
              <span className="flex items-center gap-2"><CloudFog aria-hidden className="w-4 h-4 text-[#ffdcc3]" /><span data-field="footer.forecastLabel">{t.footer.forecastLabel}</span></span>
              <strong data-field="footer.forecastValue" className="text-[#b6ccb6]">{t.footer.forecastValue}</strong>
            </p>
            <p data-field="footer.forecastText" className="leading-relaxed">{t.footer.forecastText}</p>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-5 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-2 text-[11px] text-[#f4f0ea]/60">
          <small data-field="footer.copy">{t.footer.copy}</small>
          <small data-field="footer.slogan" className="italic">{t.footer.slogan}</small>
        </div>
      </footer>
    </div>
  );
}
