import {
  Radar, Cpu, Activity, Check, Star, StarHalf, User, MapPin, Phone, Clock,
  Globe, MessageCircle, Share2, ArrowRight,
} from 'lucide-react';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import Reveal from '../../_shared/Reveal';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHero from './images/hero.jpg';
import imgPersonalTraining from './images/personalTraining.jpg';
import imgYoga from './images/yoga.jpg';
import imgEquipment from './images/equipment.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

const DEFAULT_IMGS = {
  hero: imgHero,
  program_0: imgPersonalTraining,
  program_1: imgYoga,
  program_2: imgEquipment,
};

/** Icon 3 thẻ công nghệ — trang trí, không phải nội dung dịch nên nằm ngoài i18n */
const TECH_ICONS = [Radar, Cpu, Activity];
const SOCIAL_ICONS = [Globe, MessageCircle, Share2];

/** Lớp nhiễu hạt "gang đúc" phủ toàn trang (DESIGN.md: grain 3–5%) */
const GRAIN_BG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Viền sáng hổ phách mảnh — mô phỏng ánh đèn bắt cạnh dầm thép */
const AMBER_GLOW = 'shadow-[inset_0_0_1px_0.5px_rgba(166,77,46,0.3)]';

function RatingStars({ value }: { value: string }) {
  const rating = Math.max(0, Math.min(5, parseFloat(value) || 0));
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <span className="flex gap-1 mb-6 text-[#ffb59d]" role="img" aria-label={`${rating}/5`}>
      {Array.from({ length: full }, (_, i) => <Star key={i} aria-hidden className="w-5 h-5 fill-current" />)}
      {half && <StarHalf aria-hidden className="w-5 h-5 fill-current" />}
    </span>
  );
}

export default function Gym5({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG = { ...DEFAULT_IMGS, ...images };
  const programImgs = [IMG.program_0, IMG.program_1, IMG.program_2];
  const telHref = `tel:${t.contact.phone.replace(/[^\d+]/g, '')}`;

  return (
    <div className="bg-[#121416] text-[#e2e2e5] antialiased overflow-x-hidden selection:bg-[#a64d2e] selection:text-white">

      {/* ── Navbar (sticky — KHÔNG bọc Reveal) ─────────────────────────── */}
      <header data-section="nav" className="sticky top-0 z-50 bg-[#121416]/90 backdrop-blur-md border-b border-[#55423d]">
        <nav className="flex justify-between items-center gap-4 w-full px-5 md:px-10 h-20 max-w-[1280px] mx-auto">
          <span data-field="nav.brand" className="text-xl md:text-2xl font-extrabold tracking-tighter text-[#ffb59d]">{t.nav.brand}</span>
          <ul className="hidden md:flex gap-8 items-center text-xs uppercase tracking-wider">
            <li><a data-field="nav.link1" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors aria-[current=location]:text-[#ffb59d]" href="#tech">{t.nav.link1}</a></li>
            <li><a data-field="nav.link2" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors aria-[current=location]:text-[#ffb59d]" href="#programs">{t.nav.link2}</a></li>
            <li><a data-field="nav.link3" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors aria-[current=location]:text-[#ffb59d]" href="#membership">{t.nav.link3}</a></li>
            <li><a data-field="nav.link4" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors aria-[current=location]:text-[#ffb59d]" href="#contact">{t.nav.link4}</a></li>
          </ul>
          <a
            data-track="join"
            data-field="nav.cta"
            href="#membership"
            className="shrink-0 text-xs uppercase font-semibold text-[#ffb59d] border-2 border-[#a64d2e] px-4 md:px-6 py-2 tracking-widest rounded hover:bg-[#a64d2e] hover:text-[#ffe0d7] transition-all"
          >
            {t.nav.cta}
          </a>
        </nav>
      </header>

      <main className="relative">
        <div aria-hidden className="absolute inset-0 z-10 pointer-events-none opacity-[0.04]" style={{ backgroundImage: GRAIN_BG }} />

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section data-section="hero" aria-labelledby="gym5-hero-title" className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img src={IMG.hero} alt={t.hero.badge} className="w-full h-full object-cover grayscale-[0.2] contrast-125" width={1376} height={768} />
            <div className="absolute inset-0 bg-black/60" />
          </div>
          <div className="relative z-20 px-5 md:px-10 max-w-[1280px] mx-auto w-full py-24">
            <Reveal variant="fade-right" className="max-w-2xl border-l-4 border-[#a64d2e] pl-6 md:pl-8 py-4">
              <span data-field="hero.badge" className="text-xs uppercase text-[#ffb59d] tracking-[0.2em] block mb-4">{t.hero.badge}</span>
              <h1 id="gym5-hero-title" className="text-5xl md:text-7xl font-extrabold uppercase text-white mb-6 leading-none tracking-tight">
                <span data-field="hero.title" className="block">{t.hero.title}</span>
                <span data-field="hero.titleAccent" className="block text-[#ffb59d]">{t.hero.titleAccent}</span>
              </h1>
              <p data-field="hero.desc" className="text-base md:text-lg text-[#dcc1b9] max-w-lg leading-relaxed">{t.hero.desc}</p>
              <div className="flex flex-col sm:flex-row gap-3 mt-10">
                <a
                  data-track="booking"
                  data-field="hero.btnPrimary"
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 bg-[#a64d2e] hover:bg-[#7c2e11] text-black font-bold uppercase tracking-wider text-sm px-8 py-4 rounded shadow-[inset_0_0_1px_0.5px_rgba(255,185,90,0.5)] transition-colors"
                >
                  {t.hero.btnPrimary}
                  <ArrowRight aria-hidden className="w-4 h-4" />
                </a>
                <a
                  data-field="hero.btnSecondary"
                  href="#membership"
                  className="inline-flex items-center justify-center border-2 border-[#63686c] text-[#e2e2e5] font-bold uppercase tracking-wider text-sm px-8 py-4 rounded hover:border-[#ffb59d] hover:text-[#ffb59d] transition-colors"
                >
                  {t.hero.btnSecondary}
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Công nghệ ───────────────────────────────────────────────── */}
        <section data-section="tech" id="tech" aria-labelledby="gym5-tech-title" className="py-24 bg-[#121416] px-5 md:px-10">
          <div className="max-w-[1280px] mx-auto">
            <div className="flex flex-col md:flex-row justify-between md:items-end mb-16 gap-4">
              <Reveal className="max-w-xl">
                <h2 id="gym5-tech-title" data-field="tech.title" className="text-3xl md:text-4xl font-bold uppercase mb-4 tracking-tight">{t.tech.title}</h2>
                <div className="h-1 w-24 bg-[#a64d2e]" />
              </Reveal>
              <Reveal as="p" delay={100} data-field="tech.tagline" className="text-[#dcc1b9] text-xs uppercase tracking-widest">{t.tech.tagline}</Reveal>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {t.tech.items.map((item, i) => {
                const Icon = TECH_ICONS[i] ?? Radar;
                return (
                  <Reveal
                    as="li"
                    key={i}
                    delay={i * 100}
                    className={`${i === 1 ? 'bg-[#282a2c]' : 'bg-[#1a1c1e]'} border border-[#55423d] rounded p-8 relative overflow-hidden ${AMBER_GLOW}`}
                  >
                    <Icon aria-hidden className="w-10 h-10 text-[#ffb59d] mb-6" strokeWidth={2} />
                    <h3 data-field={`tech.items.${i}.title`} className="text-xl md:text-2xl font-bold uppercase mb-4">{item.title}</h3>
                    <p data-field={`tech.items.${i}.desc`} className="text-[#dcc1b9] leading-relaxed">{item.desc}</p>
                    <span aria-hidden className="absolute top-0 right-0 p-4 text-xs text-[#a38c84] opacity-30">{String(i + 1).padStart(2, '0')} / TECH</span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Dịch vụ đặc quyền ───────────────────────────────────────── */}
        <section data-section="programs" id="programs" aria-labelledby="gym5-programs-title" className="py-24 bg-[#0c0e10]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-10">
            <Reveal as="h2" id="gym5-programs-title" data-field="programs.title" className="text-3xl md:text-4xl font-bold uppercase mb-16 tracking-tight">
              {t.programs.title}
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-12 md:grid-rows-2 gap-4 md:h-[600px]">
              {t.programs.items.map((item, i) => {
                const main = i === 0;
                return (
                  <Reveal
                    as="li"
                    key={i}
                    variant="zoom-in"
                    delay={i * 120}
                    className={`relative group overflow-hidden border border-[#55423d] rounded min-h-[260px] ${main ? 'md:col-span-7 md:row-span-2' : 'md:col-span-5'}`}
                  >
                    <figure className="absolute inset-0 m-0">
                      <img
                        src={programImgs[i]}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover grayscale-[0.3] transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121416] to-transparent opacity-80" />
                    </figure>
                    <div className={`absolute bottom-0 left-0 ${main ? 'p-8 md:p-12' : 'p-8'}`}>
                      <h3 data-field={`programs.items.${i}.title`} className={`font-bold uppercase text-white mb-3 ${main ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'}`}>
                        {item.title}
                      </h3>
                      <p className="flex items-center gap-4">
                        {main && <span aria-hidden className="w-12 h-0.5 bg-[#ffb59d]" />}
                        <span data-field={`programs.items.${i}.tag`} className="text-xs text-[#ffb59d] uppercase tracking-widest">{item.tag}</span>
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Gói hội viên ────────────────────────────────────────────── */}
        <section data-section="membership" id="membership" aria-labelledby="gym5-membership-title" className="py-24 bg-[#121416] px-5 md:px-10">
          <div className="max-w-[1280px] mx-auto">
            <Reveal className="text-center mb-16">
              <h2 id="gym5-membership-title" data-field="membership.title" className="text-3xl md:text-4xl font-bold uppercase mb-4 tracking-tight">{t.membership.title}</h2>
              <p data-field="membership.subtitle" className="text-[#dcc1b9] text-xs uppercase tracking-[0.3em]">{t.membership.subtitle}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-3 border border-[#55423d] rounded overflow-hidden">
              {t.membership.plans.map((plan, i) => {
                const popular = i === 1;
                return (
                  <Reveal
                    as="li"
                    key={i}
                    delay={i * 120}
                    className={`relative flex flex-col p-10 md:p-12 border-b md:border-b-0 md:border-r last:border-0 border-[#55423d] transition-colors ${
                      popular ? 'bg-[#1e2022] hover:bg-[#282a2c]' : 'hover:bg-[#1a1c1e]'
                    }`}
                  >
                    {popular && (
                      <span data-field="membership.popularLabel" className="absolute top-0 right-0 bg-[#a64d2e] text-white px-4 py-1 text-xs uppercase tracking-wider">
                        {t.membership.popularLabel}
                      </span>
                    )}
                    <h3 data-field={`membership.plans.${i}.tier`} className={`text-xs mb-8 tracking-widest uppercase ${popular ? 'text-[#ffb59d]' : 'text-[#a38c84]'}`}>
                      {plan.tier}
                    </h3>
                    <p className="text-5xl md:text-6xl font-extrabold text-white mb-8 leading-none">
                      <span data-field={`membership.plans.${i}.price`}>{plan.price}</span>{' '}
                      <span data-field="membership.perMonth" className="text-xl font-bold uppercase text-[#55423d]">{t.membership.perMonth}</span>
                    </p>
                    <ul className="space-y-4 mb-12 flex-grow">
                      {plan.features.map((feature, fi) => (
                        <li key={fi} className="flex items-center gap-3 text-sm">
                          <Check aria-hidden className="w-4 h-4 text-[#ffb59d] shrink-0" strokeWidth={3} />
                          <span data-field={`membership.plans.${i}.features.${fi}`}>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      data-track="membership"
                      href={telHref}
                      className={`block text-center font-bold uppercase tracking-wider text-sm py-3 rounded transition-colors ${
                        popular
                          ? 'bg-[#a64d2e] hover:bg-[#7c2e11] text-black'
                          : 'border-2 border-[#63686c] hover:border-[#ffb59d] hover:text-[#ffb59d]'
                      }`}
                    >
                      {t.membership.ctaLabel}
                    </a>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Đánh giá hội viên ───────────────────────────────────────── */}
        <section data-section="testimonials" aria-labelledby="gym5-testimonials-title" className="py-24 bg-[#0c0e10] px-5 md:px-10 overflow-hidden">
          <div className="max-w-[1280px] mx-auto">
            <Reveal as="h2" id="gym5-testimonials-title" data-field="testimonials.title" className="text-3xl md:text-4xl font-bold uppercase mb-16 tracking-tight">
              {t.testimonials.title}
            </Reveal>
            <ul className="flex flex-col md:flex-row gap-4">
              {t.testimonials.items.map((item, i) => (
                <Reveal
                  as="li"
                  key={i}
                  delay={i * 120}
                  className={`flex-1 bg-[#1a1c1e]/40 backdrop-blur-xl border border-[#a64d2e]/20 rounded p-8 ${AMBER_GLOW}`}
                >
                  <figure className="m-0">
                    <RatingStars value={item.rating} />
                    <blockquote data-field={`testimonials.items.${i}.quote`} className="text-[#e2e2e5] mb-8 italic leading-relaxed">
                      “{item.quote}”
                    </blockquote>
                    <figcaption className="flex items-center gap-4">
                      <span aria-hidden className="w-10 h-10 rounded-full bg-[#333537] border border-[#55423d] flex items-center justify-center">
                        <User className="w-5 h-5 text-[#a38c84]" />
                      </span>
                      <span>
                        <span data-field={`testimonials.items.${i}.name`} className="block text-sm uppercase text-white tracking-wide">{item.name}</span>
                        <span data-field={`testimonials.items.${i}.role`} className="block text-xs uppercase text-[#a38c84]">{item.role}</span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Liên hệ + bản đồ ────────────────────────────────────────── */}
        <section data-section="contact" id="contact" aria-labelledby="gym5-contact-title" className="relative min-h-[560px] w-full flex items-end md:items-center">
          <div className="absolute inset-0 z-0 bg-[#1e2022]">
            {t.contact.mapUrl ? (
              <iframe
                src={toGoogleMapsEmbedUrl(t.contact.mapUrl)}
                className="w-full h-full border-0 grayscale-[0.8] contrast-125 brightness-[0.7]"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Maps"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center md:pl-[30%] pb-64 md:pb-0">
                <MapPin aria-hidden className="w-16 h-16 text-[#ffb59d] mb-4" />
                <p data-field="contact.locationName" className="text-xs uppercase tracking-[0.5em] text-[#dcc1b9] text-center px-6">{t.contact.locationName}</p>
              </div>
            )}
          </div>
          <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 md:px-10 py-10 pointer-events-none">
            <Reveal variant="fade-right" className="pointer-events-auto bg-[#0c0e10]/85 backdrop-blur-md border border-[#55423d] rounded p-8 md:p-10 max-w-sm">
              <h2 id="gym5-contact-title" data-field="contact.title" className="text-xl md:text-2xl font-bold uppercase mb-6">{t.contact.title}</h2>
              <address className="not-italic space-y-6">
                <p className="flex gap-4">
                  <MapPin aria-hidden className="w-5 h-5 text-[#ffb59d] shrink-0 mt-0.5" />
                  <span data-field="contact.address" className="text-[#dcc1b9]">{t.contact.address}</span>
                </p>
                <p className="flex gap-4">
                  <Phone aria-hidden className="w-5 h-5 text-[#ffb59d] shrink-0 mt-0.5" />
                  <a data-track="call" data-field="contact.phone" href={telHref} className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors">
                    {t.contact.phone}
                  </a>
                </p>
                <p className="flex gap-4">
                  <Clock aria-hidden className="w-5 h-5 text-[#ffb59d] shrink-0 mt-0.5" />
                  <span data-field="contact.hours" className="text-[#dcc1b9]">{t.contact.hours}</span>
                </p>
              </address>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer data-section="footer" className="bg-[#0c0e10] py-12 border-t border-[#55423d]">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 px-5 md:px-10 max-w-[1280px] mx-auto">
          <div className="space-y-4">
            <p data-field="footer.brand" className="text-xl md:text-2xl font-bold text-[#dcc1b9] uppercase">{t.footer.brand}</p>
            <p data-field="footer.tagline" className="text-xs text-[#a38c84] opacity-80 uppercase tracking-widest">{t.footer.tagline}</p>
            <p data-field="footer.copy" className="text-xs text-[#dcc1b9] max-w-xs mt-4">{t.footer.copy}</p>
          </div>
          <nav>
            <ul className="grid grid-cols-2 gap-x-16 gap-y-4">
              <li><a data-field="footer.link1" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors" href="#">{t.footer.link1}</a></li>
              <li><a data-field="footer.link2" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors" href="#">{t.footer.link2}</a></li>
              <li><a data-field="footer.link3" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors" href="#contact">{t.footer.link3}</a></li>
              <li><a data-field="footer.link4" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors" href="#">{t.footer.link4}</a></li>
            </ul>
          </nav>
          <ul className="flex gap-6">
            {SOCIAL_ICONS.map((Icon, i) => (
              <li key={i}>
                <a href="#" aria-label="Social" className="text-[#dcc1b9] hover:text-[#ffb59d] transition-colors">
                  <Icon aria-hidden className="w-5 h-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
