import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDown, Phone, MapPin, Clock, Mountain, Navigation, CheckCircle2, Coffee } from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { MenuPager, MenuPhoto, createMenuImageResolver } from '../../_shared/menu';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgDeck from './images/deck.jpg';
import imgAcoustic from './images/acoustic.jpg';
import imgStove from './images/stove.jpg';
import imgVinyl from './images/vinyl.jpg';
import imgMenu0 from './images/menu0.jpg';
import imgMenu1 from './images/menu1.jpg';
import imgMenu2 from './images/menu2.jpg';
import imgMenu3 from './images/menu3.jpg';
import imgMenu4 from './images/menu4.jpg';
import imgMenu5 from './images/menu5.jpg';
import imgMap from './images/map.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  deck: imgDeck,
  acoustic: imgAcoustic,
  stove: imgStove,
  vinyl: imgVinyl,
  menu0: imgMenu0,
  menu1: imgMenu1,
  menu2: imgMenu2,
  menu3: imgMenu3,
  menu4: imgMenu4,
  menu5: imgMenu5,
  map: imgMap,
};


const SPACE_ALTS = [
  'Wooden sunset deck overlooking the Da Lat valley',
  'Acoustic corner beside a window with candle light',
  'Charcoal stove with roasted sweet potato and egg coffee',
  'Old bookshelf and vinyl record corner',
];
const MENU_KEYS = ['menu0', 'menu1', 'menu2', 'menu3', 'menu4', 'menu5'] as const;
/** Ảnh món: slot cũ "Ảnh Món 1-6" theo thứ tự món mẫu; món chủ quán thêm không mượn ảnh mẫu */
const MENU_IMAGES = { path: 'menu.items', defaults: MENU_KEYS.map(k => DEFAULT_IMGS[k]), legacyKeys: MENU_KEYS } as const;

export default function Coffe10({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG = { ...DEFAULT_IMGS, ...images };
  const resolveImg = createMenuImageResolver(images);
  const menuItems = Array.isArray(t.menu.items) ? t.menu.items : [];

  const [scrolled, setScrolled] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBooked(true);
  };

  const spaceImgs = [IMG.deck, IMG.acoustic, IMG.stove, IMG.vinyl];
  const spaceLayout = [
    'md:col-span-8 aspect-[16/10] md:aspect-auto md:min-h-[520px]',
    'md:col-span-4 aspect-[4/5] md:aspect-auto md:min-h-[520px]',
    'md:col-span-6 aspect-[16/11]',
    'md:col-span-6 aspect-[16/11]',
  ];

  return (
    <div className="bg-[#fdf9f3] text-[#1c1c18] antialiased overflow-x-hidden selection:bg-[#8c5535] selection:text-white">

      {/* Header */}
      <header
        data-section="nav"
        className={`fixed top-0 left-0 w-full z-50 px-6 md:px-12 transition-all duration-300 ${
          scrolled ? 'py-3 bg-[#31302d]/90 backdrop-blur-md shadow-lg' : 'py-6 bg-gradient-to-b from-black/60 via-black/20 to-transparent'
        }`}
      >
        <nav aria-label="Main" className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="#top" className="flex items-center gap-3 text-white">
            <span data-field="nav.brand" className="text-2xl tracking-wide">{t.nav.brand}</span>
            <span data-field="nav.place" className="hidden sm:inline text-xs uppercase tracking-widest text-white/70 font-light border-l border-white/30 pl-3">
              {t.nav.place}
            </span>
          </a>
          <ul className="hidden md:flex items-center gap-8 text-xs font-light tracking-widest uppercase text-white/80">
            <li><a className="hover:text-white transition-colors" href="#spaces">{t.nav.linkSpace}</a></li>
            <li><a className="hover:text-white transition-colors" href="#menu">{t.nav.linkMenu}</a></li>
            <li><a className="hover:text-white transition-colors" href="#music">{t.nav.linkMusic}</a></li>
            <li><a className="hover:text-white transition-colors" href="#reviews">{t.nav.linkReviews}</a></li>
            <li><a className="hover:text-white transition-colors" href="#contact">{t.nav.linkContact}</a></li>
          </ul>
          <a
            data-track="cta_reserve"
            data-field="nav.cta"
            href="#booking"
            className="text-white text-xs tracking-wider uppercase border border-white/40 px-4 py-2 rounded-full hover:bg-white hover:text-[#1c1c18] transition-colors"
          >
            {t.nav.cta}
          </a>
        </nav>
      </header>

      <main id="top">
        {/* Hero */}
        <section data-section="hero" className="relative w-full h-screen min-h-[680px] flex items-end pb-20 md:pb-24 px-6 md:px-16 overflow-hidden">
          <img src={IMG.heroBg} alt={t.nav.brand} className="absolute inset-0 w-full h-full object-cover object-center scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
          <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <Reveal as="p" variant="fade-up" data-field="hero.eyebrow" className="text-xs md:text-sm font-light tracking-[0.25em] text-white/80 uppercase mb-3">
                {t.hero.eyebrow}
              </Reveal>
              <Reveal as="h1" variant="fade-up" delay={100} className="text-4xl sm:text-6xl md:text-7xl font-light text-white leading-tight mb-4 tracking-tight">
                <span data-field="hero.titleLine1">{t.hero.titleLine1}</span>
                <br />
                <span data-field="hero.titleLine2" className="italic font-light text-[#ffdcc3]">{t.hero.titleLine2}</span>
              </Reveal>
              <Reveal as="p" variant="fade-up" delay={200} data-field="hero.subtitle" className="text-white/85 text-base md:text-lg font-light tracking-wide max-w-lg">
                {t.hero.subtitle}
              </Reveal>
            </div>
            <Reveal variant="fade-up" delay={300} className="flex items-center gap-4">
              <a
                data-track="cta_reserve"
                data-field="hero.btnPrimary"
                href="#booking"
                className="px-7 py-3.5 bg-white text-[#1c1c18] hover:bg-[#f1ede7] transition-all font-medium text-sm tracking-wider uppercase rounded-full shadow-lg"
              >
                {t.hero.btnPrimary}
              </a>
              <a
                href="#spaces"
                aria-label={t.hero.scrollLabel}
                className="w-12 h-12 rounded-full border border-white/40 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
              >
                <ArrowDown aria-hidden className="w-5 h-5" />
              </a>
            </Reveal>
          </div>
        </section>

        {/* Spaces */}
        <section data-section="gallery" id="spaces" aria-labelledby="spaces-title" className="py-24 md:py-32 px-6 md:px-12 max-w-[1400px] mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <p data-field="spaces.label" className="text-xs uppercase tracking-[0.2em] text-[#703e20] mb-2 font-medium">{t.spaces.label}</p>
              <h2 id="spaces-title" data-field="spaces.title" className="text-3xl md:text-5xl font-light">{t.spaces.title}</h2>
            </div>
            <p data-field="spaces.subtitle" className="text-sm md:text-base text-[#52443d] font-light max-w-sm">{t.spaces.subtitle}</p>
          </Reveal>
          <ul className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
            {t.spaces.items.map((item, i) => (
              <Reveal as="li" key={i} variant="zoom-in" delay={i * 90} className={`group relative rounded-2xl overflow-hidden shadow-sm ${spaceLayout[i]}`}>
                <figure className="absolute inset-0 m-0">
                  <img
                    src={spaceImgs[i]}
                    alt={SPACE_ALTS[i]}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <figcaption className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-3 text-white">
                    <span>
                      <span data-field={`spaces.items.${i}.tag`} className="block text-xs tracking-widest uppercase text-[#ffdcc3] font-light mb-1">{item.tag}</span>
                      <span data-field={`spaces.items.${i}.title`} className="block text-2xl font-light">{item.title}</span>
                    </span>
                    <span data-field={`spaces.items.${i}.time`} className="shrink-0 text-xs tracking-wider uppercase border border-white/30 px-3 py-1 rounded-full backdrop-blur-sm">{item.time}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Menu */}
        <section data-section="menu" id="menu" aria-labelledby="menu-title" className="py-24 bg-[#f7f3ed] px-6 md:px-12">
          <div className="max-w-[1400px] mx-auto">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
              <div>
                <p data-field="menu.label" className="text-xs uppercase tracking-[0.2em] text-[#703e20] mb-2 font-medium">{t.menu.label}</p>
                <h2 id="menu-title" data-field="menu.title" className="text-3xl md:text-5xl font-light">{t.menu.title}</h2>
              </div>
              <p data-field="menu.note" className="text-sm font-light text-[#52443d]">{t.menu.note}</p>
            </Reveal>
            <MenuPager
              items={menuItems}
              pageSize={12}
              mobilePageSize={6}
              path="menu.items"
              lang={activeLang}
              accent="#703e20"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
                  {page.map((item, n) => {
                    const i = start + n;
                    return (
                      <Reveal as="li" key={i} variant="fade-up" delay={(n % 6) * 70} className="group flex flex-col">
                        <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-[#f1ede7]">
                          <MenuPhoto
                            src={resolveImg(MENU_IMAGES, i, item)}
                            alt={item.name}
                            accent="#703e20"
                            fallbackIcon={Coffee}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <h3 data-field={`menu.items.${i}.name`} className="text-base font-medium">{item.name}</h3>
                        <p data-field={`menu.items.${i}.price`} className="text-sm text-[#703e20] font-medium">{item.price}</p>
                      </Reveal>
                    );
                  })}
                </ul>
              )}
            />
          </div>
        </section>

        {/* Acoustic schedule */}
        <section data-section="music" id="music" aria-labelledby="music-title" className="relative py-28 md:py-36 px-6 md:px-12 bg-[#31302d] text-white overflow-hidden">
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal as="figure" variant="fade-right" className="lg:col-span-7 m-0 rounded-2xl overflow-hidden shadow-2xl relative aspect-[16/10]">
              <img src={IMG.acoustic} alt="Acoustic night around the fireplace" loading="lazy" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <figcaption data-field="music.lineup" className="absolute bottom-6 left-6 text-xs uppercase tracking-widest text-[#ffdcc3] font-light">{t.music.lineup}</figcaption>
            </Reveal>
            <Reveal variant="fade-left" className="lg:col-span-5 flex flex-col justify-center">
              <p data-field="music.label" className="text-xs uppercase tracking-[0.2em] text-[#ffdcc3] mb-2 font-medium">{t.music.label}</p>
              <h2 id="music-title" data-field="music.title" className="text-3xl md:text-5xl font-light mb-8">{t.music.title}</h2>
              <ul className="space-y-4">
                {t.music.items.map((item, i) => (
                  <li
                    key={i}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                      i === 1 ? 'border-[#ffdcc3]/30 bg-[#ffdcc3]/10' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div>
                      <span data-field={`music.items.${i}.day`} className="block text-xs uppercase tracking-wider text-[#ffdcc3]">{item.day}</span>
                      <h3 data-field={`music.items.${i}.title`} className="text-lg">{item.title}</h3>
                    </div>
                    <time className={`text-xs tracking-wider px-3 py-1 rounded-full ${i === 1 ? 'bg-[#703e20] text-white font-medium' : 'border border-white/20'}`}>{item.time}</time>
                  </li>
                ))}
              </ul>
              <p data-field="music.note" className="mt-8 text-xs text-white/60 tracking-wider">{t.music.note}</p>
            </Reveal>
          </div>
        </section>

        {/* Reviews */}
        <section data-section="testimonials" id="reviews" aria-labelledby="reviews-title" className="py-24 md:py-32 px-6 md:px-12 max-w-[1400px] mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <p data-field="reviews.label" className="text-xs uppercase tracking-[0.2em] text-[#703e20] mb-2 font-medium">{t.reviews.label}</p>
              <h2 id="reviews-title" data-field="reviews.title" className="text-3xl md:text-5xl font-light">{t.reviews.title}</h2>
            </div>
            <p className="text-sm text-[#52443d]">
              <strong data-field="reviews.rating" className="text-2xl text-[#703e20] font-medium mr-2">{t.reviews.rating}</strong>
              <span data-field="reviews.ratingNote">{t.reviews.ratingNote}</span>
            </p>
          </Reveal>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.reviews.items.map((item, i) => (
              <Reveal as="li" key={i} variant="fade-up" delay={i * 110} className="bg-[#f7f3ed] rounded-2xl p-8 flex flex-col justify-between">
                <blockquote data-field={`reviews.items.${i}.quote`} className="font-light leading-relaxed text-[#1c1c18] mb-8 italic">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <footer>
                  <p data-field={`reviews.items.${i}.name`} className="text-sm font-medium text-[#703e20]">{item.name}</p>
                  <p data-field={`reviews.items.${i}.place`} className="text-xs text-[#52443d]">{item.place}</p>
                </footer>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Contact & map */}
        <section data-section="contact" id="contact" aria-labelledby="contact-title" className="py-24 bg-[#f1ede7] px-6 md:px-12">
          <div className="max-w-[1400px] mx-auto">
            <Reveal className="mb-12">
              <p data-field="contact.label" className="text-xs uppercase tracking-[0.2em] text-[#703e20] mb-2 font-medium">{t.contact.label}</p>
              <h2 id="contact-title" data-field="contact.title" className="text-3xl md:text-5xl font-light">{t.contact.title}</h2>
            </Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <Reveal variant="fade-right" className="lg:col-span-7">
                <div className="relative rounded-2xl overflow-hidden shadow-lg bg-white aspect-[16/10]">
                  {t.contact.mapUrl ? (
                    <iframe
                      src={toGoogleMapsEmbedUrl(t.contact.mapUrl)}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Google Maps"
                      allowFullScreen
                    />
                  ) : (
                    <img src={IMG.map} alt={t.contact.mapAlt} loading="lazy" className="w-full h-full object-cover" />
                  )}
                  <span className="absolute top-3 left-3 bg-[#fdf9f3]/90 backdrop-blur px-3 py-1.5 rounded-full text-xs font-medium text-[#703e20] flex items-center gap-2">
                    <MapPin aria-hidden className="w-4 h-4" />
                    <span data-field="contact.address">{t.contact.address}</span>
                  </span>
                </div>
                <p className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#52443d]">
                  <span data-field="contact.distance">{t.contact.distance}</span>
                  <span className="flex items-center gap-4">
                    <span data-field="contact.coords" className="flex items-center gap-1"><Navigation aria-hidden className="w-4 h-4" />{t.contact.coords}</span>
                    <span data-field="contact.altitude" className="flex items-center gap-1"><Mountain aria-hidden className="w-4 h-4" />{t.contact.altitude}</span>
                  </span>
                </p>
              </Reveal>
              <ul className="lg:col-span-5 space-y-4">
                {t.contact.items.map((item, i) => (
                  <Reveal as="li" key={i} variant="fade-up" delay={i * 100} className="bg-white rounded-2xl p-6 shadow-sm">
                    <h3 data-field={`contact.items.${i}.title`} className="text-lg font-medium text-[#703e20] mb-1">{item.title}</h3>
                    <p data-field={`contact.items.${i}.text`} className="text-sm text-[#52443d] leading-relaxed">{item.text}</p>
                  </Reveal>
                ))}
                <li>
                  <a
                    data-track="cta_directions"
                    data-field="contact.btnDirections"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.contact.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#703e20] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#743c00] transition-colors"
                  >
                    <Navigation aria-hidden className="w-4 h-4" />
                    {t.contact.btnDirections}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Booking */}
        <section data-section="booking" id="booking" aria-labelledby="booking-title" className="py-24 md:py-32 px-6 md:px-12 max-w-4xl mx-auto">
          <Reveal className="text-center mb-10">
            <p data-field="booking.label" className="text-xs uppercase tracking-[0.2em] text-[#703e20] mb-2 font-medium">{t.booking.label}</p>
            <h2 id="booking-title" data-field="booking.title" className="text-3xl md:text-4xl font-light">{t.booking.title}</h2>
          </Reveal>
          <Reveal className="bg-[#f1ede7] rounded-2xl p-6 md:p-8 shadow-sm">
            {booked ? (
              <p role="status" className="flex items-center justify-center gap-3 text-[#703e20] py-6 text-center">
                <CheckCircle2 aria-hidden className="w-6 h-6 shrink-0" />
                <span data-field="booking.success">{t.booking.success}</span>
              </p>
            ) : (
              <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <label className="block">
                  <span data-field="booking.phoneLabel" className="block text-xs uppercase tracking-wider text-[#52443d] mb-1 font-medium">{t.booking.phoneLabel}</span>
                  <input type="tel" required placeholder={t.booking.phonePlaceholder} className="w-full px-4 py-3 rounded-xl bg-[#fdf9f3] text-sm outline-none focus:ring-1 focus:ring-[#703e20]" />
                </label>
                <label className="block">
                  <span data-field="booking.dateLabel" className="block text-xs uppercase tracking-wider text-[#52443d] mb-1 font-medium">{t.booking.dateLabel}</span>
                  <input type="date" required className="w-full px-4 py-3 rounded-xl bg-[#fdf9f3] text-sm outline-none focus:ring-1 focus:ring-[#703e20]" />
                </label>
                <label className="block">
                  <span data-field="booking.timeLabel" className="block text-xs uppercase tracking-wider text-[#52443d] mb-1 font-medium">{t.booking.timeLabel}</span>
                  <select className="w-full px-4 py-3 rounded-xl bg-[#fdf9f3] text-sm outline-none focus:ring-1 focus:ring-[#703e20]">
                    {t.booking.slots.map((s, i) => <option key={i}>{s}</option>)}
                  </select>
                </label>
                <div className="flex items-end">
                  <button
                    type="submit"
                    data-track="cta_reserve_submit"
                    data-field="booking.submit"
                    className="w-full py-3.5 bg-[#703e20] hover:bg-[#743c00] text-white rounded-xl text-sm font-medium tracking-wider uppercase transition-colors shadow-md cursor-pointer"
                  >
                    {t.booking.submit}
                  </button>
                </div>
              </form>
            )}
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer data-section="footer" className="border-t border-[#d7c2b9]/40 py-12 px-6 md:px-12 bg-[#fdf9f3]">
        <address className="not-italic max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-[#52443d] font-light">
          <span className="flex items-center gap-3 text-center md:text-left">
            <strong data-field="footer.brand" className="text-lg text-[#703e20] font-normal">{t.footer.brand}</strong>
            <span data-field="footer.address" className="text-xs">{t.footer.address}</span>
          </span>
          <span className="flex items-center gap-6 text-xs uppercase tracking-wider">
            <span className="flex items-center gap-1"><Clock aria-hidden className="w-4 h-4" /><span data-field="footer.hours">{t.footer.hours}</span></span>
            <a data-track="cta_call" href={`tel:${t.footer.phone.replace(/\s/g, '')}`} className="flex items-center gap-1 hover:text-[#703e20]">
              <Phone aria-hidden className="w-4 h-4" />
              {t.footer.hotlineLabel}: <span data-field="footer.phone">{t.footer.phone}</span>
            </a>
          </span>
          <small data-field="footer.copy" className="text-xs text-[#52443d]/70">{t.footer.copy}</small>
        </address>
      </footer>
    </div>
  );
}
