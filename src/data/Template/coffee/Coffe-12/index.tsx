import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Trees, Sprout, Layers, Coffee, Leaf, Flower2, Apple, Cookie, ArrowRight, CheckCircle2,
  Headset, MapPin, Clock, Phone, Mail, Navigation, Map as MapIcon, ParkingCircle, Star,
} from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { MenuPager, hasText, pickDishIcon, sampleIndexOf } from '../../_shared/menu';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgSpace0 from './images/space0.jpg';
import imgSpace1 from './images/space1.jpg';
import imgSpace2 from './images/space2.jpg';
import imgSpace3 from './images/space3.jpg';
import imgPlant0 from './images/plant0.jpg';
import imgPlant1 from './images/plant1.jpg';
import imgPlant2 from './images/plant2.jpg';
import imgPlant3 from './images/plant3.jpg';
import imgMenuFeatured from './images/menuFeatured.jpg';
import imgMap from './images/map.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

const DEFAULT_IMGS = {
  heroBg: imgHeroBg,
  space0: imgSpace0, space1: imgSpace1, space2: imgSpace2, space3: imgSpace3,
  plant0: imgPlant0, plant1: imgPlant1, plant2: imgPlant2, plant3: imgPlant3,
  menuFeatured: imgMenuFeatured,
  map: imgMap,
};


const STAT_ICONS = [Sprout, Layers, Coffee, Trees];
const MENU_ICONS = [Coffee, Leaf, Flower2, Apple, Cookie];
const MENU_ICON_BG = ['bg-[#1b382b] text-[#82a291]', 'bg-[#baefc9] text-[#3e6e50]', 'bg-[#ffdcbd] text-[#2c1600]', 'bg-[#baefc9] text-[#002110]', 'bg-[#f5e5dd] text-[#042217]'];
const PLANT_TAG_BG = ['bg-[#042217] text-white', 'bg-[#38684a] text-white', 'bg-[#1b382b] text-[#82a291]', 'bg-[#baefc9] text-[#3e6e50]'];
const SPACE_KEYS = ['space0', 'space1', 'space2', 'space3'] as const;
const PLANT_KEYS = ['plant0', 'plant1', 'plant2', 'plant3'] as const;
const REVIEW_BG = ['bg-[#baefc9] text-[#002110]', 'bg-[#c9ead7] text-[#022015]', 'bg-[#baefc9] text-[#3e6e50]'];

const initials = (name: string) => name.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase();

export default function Coffe12({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG = { ...DEFAULT_IMGS, ...images };
  const menuItems = Array.isArray(t.menu.items) ? t.menu.items : [];
  // Ô địa chỉ dùng cho nút chỉ đường — an toàn khi chủ quán xoá bớt dòng liên hệ
  const addressText = t.contact.items[0]?.text ?? '';

  const [registered, setRegistered] = useState(false);
  const [newsDone, setNewsDone] = useState(false);

  const onRegister = (e: FormEvent) => {
    e.preventDefault();
    setRegistered(true);
  };

  return (
    <div className="bg-[#fff8f5] text-[#211a15] antialiased overflow-x-hidden">

      {/* Header */}
      <header data-section="nav" className="sticky top-0 z-40 bg-[#fff8f5]/90 backdrop-blur-md border-b border-[#c2c8c2]/40">
        <nav aria-label="Main" className="max-w-[1280px] mx-auto px-5 md:px-12 h-16 flex items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-2 text-[#042217]">
            <span className="w-8 h-8 rounded-full bg-[#1b382b] text-[#82a291] flex items-center justify-center"><Trees aria-hidden className="w-4 h-4" /></span>
            <span data-field="nav.brand" className="text-lg font-semibold">{t.nav.brand}</span>
          </a>
          <ul className="hidden lg:flex items-center gap-7 text-sm text-[#424844]">
            <li><a className="hover:text-[#38684a] transition-colors" href="#khong-gian">{t.nav.linkSpace}</a></li>
            <li><a className="hover:text-[#38684a] transition-colors" href="#kieng-la">{t.nav.linkPlants}</a></li>
            <li><a className="hover:text-[#38684a] transition-colors" href="#thuc-don">{t.nav.linkMenu}</a></li>
            <li><a className="hover:text-[#38684a] transition-colors" href="#workshop">{t.nav.linkWorkshop}</a></li>
            <li><a className="hover:text-[#38684a] transition-colors" href="#danh-gia">{t.nav.linkReviews}</a></li>
            <li><a className="hover:text-[#38684a] transition-colors" href="#vi-tri">{t.nav.linkContact}</a></li>
          </ul>
          <a data-track="cta_workshop" data-field="nav.cta" href="#workshop" className="bg-[#042217] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#38684a] transition-colors">
            {t.nav.cta}
          </a>
        </nav>
      </header>

      <main id="top">
        {/* Hero */}
        <section data-section="hero" className="relative overflow-hidden bg-[#042217] text-white">
          <div className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-40" style={{ backgroundImage: `url('${IMG.heroBg}')` }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#042217] via-[#042217]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#042217] via-transparent to-[#042217]/40" />
          <div className="relative max-w-[1280px] mx-auto px-5 md:px-12 py-20 md:py-28">
            <div className="max-w-2xl flex flex-col gap-4">
              <Reveal as="p" data-field="hero.badge" className="inline-flex items-center gap-2 w-fit px-4 py-1 rounded-full bg-[#baefc9]/20 text-[#baefc9] text-xs font-semibold tracking-wider uppercase backdrop-blur-md">
                <Trees aria-hidden className="w-4 h-4" />{t.hero.badge}
              </Reveal>
              <Reveal as="h1" delay={100} data-field="hero.title" className="text-3xl md:text-5xl leading-tight font-semibold">{t.hero.title}</Reveal>
              <Reveal as="p" delay={200} data-field="hero.subtitle" className="text-[#82a291] max-w-xl leading-relaxed">{t.hero.subtitle}</Reveal>
              <Reveal delay={300} className="flex flex-wrap items-center gap-3 pt-2">
                <a data-track="cta_workshop" data-field="hero.btnPrimary" href="#workshop" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#38684a] text-white font-semibold hover:bg-[#baefc9] hover:text-[#002110] transition-colors shadow-md">
                  {t.hero.btnPrimary}<ArrowRight aria-hidden className="w-4 h-4" />
                </a>
                <a data-field="hero.btnSecondary" href="#khong-gian" className="px-6 py-3 rounded-lg bg-white/15 backdrop-blur-sm text-white font-semibold hover:bg-white/25 transition-colors">
                  {t.hero.btnSecondary}
                </a>
              </Reveal>
              <ul className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 mt-4 border-t border-white/15">
                {t.hero.stats.map((s, i) => {
                  const Icon = STAT_ICONS[i] ?? Sprout;
                  return (
                    <Reveal as="li" key={i} delay={i * 80} className="flex items-center gap-2 text-xs text-white/90">
                      <Icon aria-hidden className="w-5 h-5 shrink-0 text-[#baefc9]" /><span data-field={`hero.stats.${i}`}>{s}</span>
                    </Reveal>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Spaces */}
        <section data-section="gallery" id="khong-gian" aria-labelledby="spaces-title" className="max-w-[1280px] mx-auto px-5 md:px-12 py-20">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p data-field="spaces.label" className="text-xs uppercase tracking-widest text-[#38684a] font-semibold mb-1">{t.spaces.label}</p>
              <h2 id="spaces-title" data-field="spaces.title" className="text-2xl md:text-3xl font-medium text-[#042217]">{t.spaces.title}</h2>
            </div>
            <p data-field="spaces.subtitle" className="text-sm text-[#424844] max-w-md">{t.spaces.subtitle}</p>
          </Reveal>
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {t.spaces.items.map((s, i) => {
              const big = i < 2;
              return (
                <Reveal
                  as="li"
                  key={i}
                  delay={i * 80}
                  className={`${i === 0 ? 'lg:col-span-7' : i === 1 ? 'lg:col-span-5' : 'lg:col-span-6'} group rounded-xl bg-[#fff1ea] overflow-hidden shadow-sm ${big ? 'flex flex-col' : 'flex items-center gap-4 p-3'}`}
                >
                  {big ? (
                    <>
                      <figure className="m-0 relative h-52 overflow-hidden">
                        <img src={IMG[SPACE_KEYS[i]]} alt={s.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <figcaption data-field={`spaces.items.${i}.tag`} className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-0.5 rounded-full text-white ${i === 0 ? 'bg-[#042217]/80 backdrop-blur-md' : 'bg-[#38684a]'}`}>{s.tag}</figcaption>
                      </figure>
                      <div className="p-5">
                        <h3 data-field={`spaces.items.${i}.title`} className="text-xl font-medium text-[#042217] mb-1">{s.title}</h3>
                        <p data-field={`spaces.items.${i}.text`} className="text-sm text-[#424844] leading-relaxed">{s.text}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <img src={IMG[SPACE_KEYS[i]]} alt={s.title} loading="lazy" className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg object-cover shrink-0" />
                      <div className="pr-2">
                        <p data-field={`spaces.items.${i}.tag`} className="text-xs font-semibold text-[#38684a]">{s.tag}</p>
                        <h3 data-field={`spaces.items.${i}.title`} className="font-semibold text-[#042217]">{s.title}</h3>
                        <p data-field={`spaces.items.${i}.text`} className="text-sm text-[#424844] line-clamp-2">{s.text}</p>
                      </div>
                    </>
                  )}
                </Reveal>
              );
            })}
          </ul>
        </section>

        {/* Plants */}
        <section data-section="plants" id="kieng-la" aria-labelledby="plants-title" className="bg-[#fff1ea] py-20">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-10">
              <div>
                <p data-field="plants.label" className="text-xs uppercase tracking-widest text-[#38684a] font-semibold mb-1">{t.plants.label}</p>
                <h2 id="plants-title" data-field="plants.title" className="text-2xl md:text-3xl font-medium text-[#042217]">{t.plants.title}</h2>
              </div>
              <p className="flex items-center gap-2 text-sm text-[#424844]"><span aria-hidden className="w-2.5 h-2.5 rounded-full bg-[#38684a]" /><span data-field="plants.note">{t.plants.note}</span></p>
            </Reveal>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.plants.items.map((p, i) => (
                <Reveal as="li" key={i} delay={i * 90} className="bg-white rounded-xl p-3 flex flex-col gap-3 shadow-sm hover:-translate-y-1 transition-transform">
                  <figure className="m-0 relative h-44 rounded-lg overflow-hidden">
                    <img src={IMG[PLANT_KEYS[i]]} alt={`${p.name} — ${p.local}`} loading="lazy" className="w-full h-full object-cover" />
                    <figcaption data-field={`plants.items.${i}.tag`} className={`absolute bottom-2 right-2 px-2 py-0.5 rounded text-xs font-semibold ${PLANT_TAG_BG[i]}`}>{p.tag}</figcaption>
                  </figure>
                  <div>
                    <h3 data-field={`plants.items.${i}.name`} className="font-semibold text-[#042217]">{p.name}</h3>
                    <p data-field={`plants.items.${i}.local`} className="text-sm italic text-[#424844]">{p.local}</p>
                  </div>
                  <dl className="bg-[#faebe3] rounded-lg p-3 text-xs text-[#424844] space-y-1">
                    <div className="flex justify-between"><dt>{t.plants.lightLabel}</dt><dd data-field={`plants.items.${i}.light`} className="font-medium text-[#042217]">{p.light}</dd></div>
                    <div className="flex justify-between"><dt>{t.plants.humidityLabel}</dt><dd data-field={`plants.items.${i}.humidity`} className="font-medium text-[#042217]">{p.humidity}</dd></div>
                  </dl>
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-10 rounded-xl bg-[#042217] text-white p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <span className="w-12 h-12 rounded-full bg-[#38684a] flex items-center justify-center shrink-0"><Headset aria-hidden className="w-6 h-6" /></span>
                <div>
                  <h3 data-field="plants.callout.title" className="text-lg font-semibold">{t.plants.callout.title}</h3>
                  <p data-field="plants.callout.text" className="text-sm text-[#82a291]">{t.plants.callout.text}</p>
                </div>
              </div>
              <a data-track="cta_plant_chat" data-field="plants.callout.btn" href="#vi-tri" className="px-6 py-3 rounded bg-white text-[#042217] font-semibold hover:bg-[#baefc9] transition-colors whitespace-nowrap">{t.plants.callout.btn}</a>
            </Reveal>
          </div>
        </section>

        {/* Menu */}
        <section data-section="menu" id="thuc-don" aria-labelledby="menu-title" className="max-w-[1280px] mx-auto px-5 md:px-12 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal variant="fade-right" className="lg:col-span-5">
              <figure className="m-0 relative rounded-2xl overflow-hidden shadow-md h-80 lg:h-[420px]">
                <img src={IMG.menuFeatured} alt="Matcha latte and monstera leaves on a wooden table" loading="lazy" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#042217]/70 via-transparent to-transparent" />
                <figcaption className="absolute bottom-5 left-5 right-5 text-white">
                  <span data-field="menu.featuredBadge" className="inline-block px-2 py-0.5 rounded bg-[#38684a] text-xs font-semibold uppercase tracking-wider mb-2">{t.menu.featuredBadge}</span>
                  <span data-field="menu.featuredText" className="block text-xl">{t.menu.featuredText}</span>
                </figcaption>
              </figure>
            </Reveal>
            <div className="lg:col-span-7 flex flex-col gap-6">
              <Reveal>
                <p data-field="menu.label" className="text-xs uppercase tracking-widest text-[#38684a] font-semibold mb-1">{t.menu.label}</p>
                <h2 id="menu-title" data-field="menu.title" className="text-2xl md:text-3xl font-medium text-[#042217] mb-2">{t.menu.title}</h2>
                <p data-field="menu.subtitle" className="text-[#424844] leading-relaxed">{t.menu.subtitle}</p>
              </Reveal>
              <MenuPager
                items={menuItems}
                pageSize={6}
                mobilePageSize={5}
                path="menu.items"
                lang={activeLang}
                accent="#38684a"
                renderPage={(page, start) => (
                  <ul className="flex flex-col gap-3">
                    {page.map((item, n) => {
                      const i = start + n;
                      const s = sampleIndexOf(item, i);
                      // Món mẫu giữ icon/màu thiết kế gốc; món chủ quán thêm → icon đoán theo tên, màu xoay vòng
                      const Icon = MENU_ICONS[s] ?? pickDishIcon(item.name, Coffee);
                      const iconBg = MENU_ICON_BG[s] ?? MENU_ICON_BG[i % MENU_ICON_BG.length];
                      return (
                        <Reveal as="li" key={i} delay={n * 70} className="bg-[#fff1ea] hover:bg-[#faebe3] transition-colors p-4 rounded-xl flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}><Icon aria-hidden className="w-5 h-5" /></span>
                            <div className="min-w-0">
                              <h3 data-field={`menu.items.${i}.name`} className="font-semibold text-[#042217]">{item.name}</h3>
                              {hasText(item.desc) && <p data-field={`menu.items.${i}.desc`} className="text-sm text-[#424844]">{item.desc}</p>}
                            </div>
                          </div>
                          <span data-field={`menu.items.${i}.price`} className="font-semibold text-[#38684a] whitespace-nowrap">{item.price}</span>
                        </Reveal>
                      );
                    })}
                  </ul>
                )}
              />
            </div>
          </div>
        </section>

        {/* Workshop */}
        <section data-section="workshop" id="workshop" aria-labelledby="workshop-title" className="bg-[#042217] text-white py-20">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12">
            <Reveal className="max-w-2xl mb-10">
              <p data-field="workshop.label" className="text-xs uppercase tracking-widest text-[#baefc9] font-semibold mb-1">{t.workshop.label}</p>
              <h2 id="workshop-title" data-field="workshop.title" className="text-2xl md:text-3xl font-medium mb-2">{t.workshop.title}</h2>
              <p data-field="workshop.subtitle" className="text-[#82a291] leading-relaxed">{t.workshop.subtitle}</p>
            </Reveal>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              {t.workshop.items.map((w, i) => (
                <Reveal as="li" key={i} delay={i * 100} className="bg-[#1b382b]/80 rounded-2xl p-6 md:p-8 flex flex-col justify-between border border-white/10 shadow-lg">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <span data-field={`workshop.items.${i}.day`} className={`px-3 py-1 rounded text-xs font-semibold ${i === 0 ? 'bg-[#38684a]' : 'bg-[#4b2b05] text-[#c09163]'}`}>{w.day}</span>
                      <time data-field={`workshop.items.${i}.time`} className="font-semibold text-[#baefc9]">{w.time}</time>
                    </div>
                    <h3 data-field={`workshop.items.${i}.title`} className="text-xl font-medium">{w.title}</h3>
                    <p data-field={`workshop.items.${i}.text`} className="text-sm text-[#82a291] leading-relaxed">{w.text}</p>
                    <ul className="flex flex-col gap-1 text-xs text-white/80 pt-2">
                      {w.perks.map((p, k) => (
                        <li key={k} className="flex items-center gap-2"><CheckCircle2 aria-hidden className="w-4 h-4 text-[#baefc9] shrink-0" /><span data-field={`workshop.items.${i}.perks.${k}`}>{p}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-xs text-[#82a291]">{t.workshop.priceLabel}</span>
                      <strong data-field="workshop.price" className="text-lg text-[#baefc9]">{t.workshop.price}</strong>
                    </div>
                    <div className="text-right">
                      <span data-field={`workshop.items.${i}.seats`} className="block text-xs text-[#baefc9] mb-1">{w.seats}</span>
                      <a data-track="cta_workshop_seat" data-field={`workshop.items.${i}.btn`} href="#workshop-form" className="inline-block px-4 py-2 rounded bg-[#38684a] hover:bg-[#baefc9] hover:text-[#002110] text-white text-sm font-medium transition-colors">{w.btn}</a>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>

            <Reveal id="workshop-form" className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
              <h3 data-field="workshop.form.title" className="text-lg font-semibold mb-4">{t.workshop.form.title}</h3>
              {registered ? (
                <p role="status" className="flex items-center gap-3 text-[#baefc9]"><CheckCircle2 aria-hidden className="w-6 h-6 shrink-0" /><span data-field="workshop.form.success">{t.workshop.form.success}</span></p>
              ) : (
                <form onSubmit={onRegister} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <label className="block">
                    <span className="block text-xs text-[#82a291] mb-1">{t.workshop.form.nameLabel}</span>
                    <input required className="w-full px-4 py-3 rounded-lg bg-white/10 text-sm outline-none focus:ring-1 focus:ring-[#baefc9]" />
                  </label>
                  <label className="block">
                    <span className="block text-xs text-[#82a291] mb-1">{t.workshop.form.phoneLabel}</span>
                    <input type="tel" required className="w-full px-4 py-3 rounded-lg bg-white/10 text-sm outline-none focus:ring-1 focus:ring-[#baefc9]" />
                  </label>
                  <label className="block">
                    <span className="block text-xs text-[#82a291] mb-1">{t.workshop.form.sessionLabel}</span>
                    <select className="w-full px-4 py-3 rounded-lg bg-[#1b382b] text-sm outline-none focus:ring-1 focus:ring-[#baefc9]">
                      {t.workshop.items.map((w, i) => <option key={i}>{w.day} — {w.time}</option>)}
                    </select>
                  </label>
                  <div className="flex items-end">
                    <button type="submit" data-track="cta_workshop_submit" data-field="workshop.form.submit" className="w-full py-3 rounded-lg bg-[#38684a] hover:bg-[#baefc9] hover:text-[#002110] text-white text-sm font-semibold transition-colors cursor-pointer">
                      {t.workshop.form.submit}
                    </button>
                  </div>
                </form>
              )}
            </Reveal>
          </div>
        </section>

        {/* Reviews */}
        <section data-section="testimonials" id="danh-gia" aria-labelledby="reviews-title" className="max-w-[1280px] mx-auto px-5 md:px-12 py-20">
          <Reveal className="text-center max-w-xl mx-auto mb-10">
            <span aria-hidden className="inline-flex text-[#38684a] mb-2">{[0, 1, 2, 3, 4].map(n => <Star key={n} className="w-5 h-5 fill-current" />)}</span>
            <h2 id="reviews-title" data-field="reviews.title" className="text-2xl md:text-3xl font-medium text-[#042217]">{t.reviews.title}</h2>
            <p data-field="reviews.subtitle" className="text-[#424844] mt-1">{t.reviews.subtitle}</p>
          </Reveal>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.reviews.items.map((r, i) => (
              <Reveal as="li" key={i} delay={i * 100} className="bg-[#fff1ea] rounded-xl p-6 flex flex-col justify-between shadow-sm">
                <blockquote data-field={`reviews.items.${i}.quote`} className="italic text-[#211a15] leading-relaxed mb-6">&ldquo;{r.quote}&rdquo;</blockquote>
                <footer className="flex items-center gap-3">
                  <span aria-hidden className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${REVIEW_BG[i]}`}>{initials(r.name)}</span>
                  <span>
                    <strong data-field={`reviews.items.${i}.name`} className="block text-[#042217]">{r.name}</strong>
                    <span data-field={`reviews.items.${i}.role`} className="text-xs text-[#424844]">{r.role}</span>
                  </span>
                </footer>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Location */}
        <section data-section="contact" id="vi-tri" aria-labelledby="contact-title" className="bg-[#f5e5dd] py-20">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p data-field="contact.label" className="text-xs uppercase tracking-widest text-[#38684a] font-semibold mb-1">{t.contact.label}</p>
                <h2 id="contact-title" data-field="contact.title" className="text-2xl md:text-3xl font-medium text-[#042217] mb-2">{t.contact.title}</h2>
                <p data-field="contact.subtitle" className="text-[#424844] max-w-xl">{t.contact.subtitle}</p>
              </div>
              <p data-field="contact.coords" className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#faebe3] text-[#38684a] text-xs font-semibold shadow-sm w-fit">
                <MapPin aria-hidden className="w-4 h-4" />{t.contact.coords}
              </p>
            </Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <Reveal variant="fade-right" className="lg:col-span-7 flex flex-col gap-3">
                <div className="relative rounded-2xl overflow-hidden shadow-lg bg-white border border-[#c2c8c2]/30 min-h-[320px]">
                  {t.contact.mapUrl ? (
                    <iframe
                      src={toGoogleMapsEmbedUrl(t.contact.mapUrl)}
                      className="w-full h-[380px] border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Google Maps"
                      allowFullScreen
                    />
                  ) : (
                    <img src={IMG.map} alt={t.contact.mapAlt} loading="lazy" className="w-full h-auto object-cover" />
                  )}
                  <p className="absolute top-3 left-3 bg-[#fff8f5]/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 shadow-sm text-xs font-semibold text-[#042217]">
                    <span aria-hidden className="w-2.5 h-2.5 rounded-full bg-[#38684a] animate-pulse" /><span data-field="contact.mapBadge">{t.contact.mapBadge}</span>
                  </p>
                  <p className="absolute bottom-3 right-3 flex items-center gap-2">
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-[#fff8f5]/90 text-[#042217] backdrop-blur-md text-sm font-medium hover:bg-[#fff8f5] shadow flex items-center gap-1">
                      <MapIcon aria-hidden className="w-4 h-4" /><span data-field="contact.btnOpenMaps">{t.contact.btnOpenMaps}</span>
                    </a>
                    <a data-track="cta_directions" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressText)}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-[#042217] text-white text-sm font-medium hover:bg-[#38684a] shadow flex items-center gap-1">
                      <Navigation aria-hidden className="w-4 h-4" /><span data-field="contact.btnDirections">{t.contact.btnDirections}</span>
                    </a>
                  </p>
                </div>
                <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#424844] px-1">
                  <span data-field="contact.area">{t.contact.area}</span>
                  <span data-field="contact.drive" className="text-[#38684a] font-medium">{t.contact.drive}</span>
                </p>
              </Reveal>
              <ul className="lg:col-span-5 flex flex-col gap-3">
                {t.contact.items.map((item, i) => {
                  const Icon = [MapPin, Clock, ParkingCircle][i] ?? MapPin;
                  return (
                    <Reveal as="li" key={i} delay={i * 80} className="bg-white p-5 rounded-2xl shadow-sm flex items-start gap-4">
                      <span className="w-10 h-10 rounded-xl bg-[#baefc9] text-[#3e6e50] flex items-center justify-center shrink-0"><Icon aria-hidden className="w-5 h-5" /></span>
                      <div>
                        <h3 data-field={`contact.items.${i}.title`} className="font-semibold text-[#042217]">{item.title}</h3>
                        <p data-field={`contact.items.${i}.text`} className="text-sm text-[#211a15] mt-0.5">{item.text}</p>
                        {item.note && <p data-field={`contact.items.${i}.note`} className="text-xs text-[#38684a] font-medium mt-1">{item.note}</p>}
                      </div>
                    </Reveal>
                  );
                })}
                <Reveal as="li" delay={240} className="bg-white p-5 rounded-2xl shadow-sm flex items-start gap-4">
                  <span className="w-10 h-10 rounded-xl bg-[#baefc9] text-[#002110] flex items-center justify-center shrink-0"><Phone aria-hidden className="w-5 h-5" /></span>
                  <div>
                    <h3 data-field="contact.phoneLabel" className="font-semibold text-[#042217]">{t.contact.phoneLabel}</h3>
                    <a data-track="cta_call" data-field="contact.phone" href={`tel:${t.contact.phone.replace(/\s/g, '')}`} className="block text-lg font-bold text-[#042217] mt-0.5 hover:text-[#38684a]">{t.contact.phone}</a>
                    <p data-field="contact.phoneNote" className="text-xs text-[#424844] mt-0.5">{t.contact.phoneNote}</p>
                  </div>
                </Reveal>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer data-section="footer" className="bg-[#fff1ea] text-[#211a15]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-12 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
            <div className="flex flex-col gap-3">
              <p className="flex items-center gap-2 text-lg font-semibold text-[#042217]">
                <span className="w-8 h-8 rounded-full bg-[#1b382b] text-[#82a291] flex items-center justify-center"><Trees aria-hidden className="w-4 h-4" /></span>
                <span data-field="nav.brand">{t.nav.brand}</span>
              </p>
              <p data-field="footer.about" className="text-xs text-[#424844] leading-relaxed">{t.footer.about}</p>
            </div>
            <div className="flex flex-col gap-3">
              <h2 className="font-semibold text-[#042217]">{t.footer.hoursTitle}</h2>
              <p data-field="footer.hoursText" className="text-xs text-[#424844]">{t.footer.hoursText}</p>
              <p className="bg-[#faebe3] p-3 rounded-lg flex items-center gap-3">
                <Clock aria-hidden className="w-5 h-5 text-[#38684a]" />
                <span><strong data-field="footer.hours" className="block text-[#042217]">{t.footer.hours}</strong><span data-field="footer.days" className="text-xs text-[#424844]">{t.footer.days}</span></span>
              </p>
              <p data-field="footer.workshopNote" className="text-xs font-semibold text-[#38684a] bg-[#38684a]/10 px-3 py-1 rounded-full w-fit">{t.footer.workshopNote}</p>
            </div>
            <address className="not-italic flex flex-col gap-3 text-xs text-[#424844]">
              <h2 className="font-semibold text-sm text-[#042217]">{t.footer.contactTitle}</h2>
              <p className="flex gap-2"><MapPin aria-hidden className="w-4 h-4 text-[#38684a] shrink-0" /><span data-field="footer.address">{t.footer.address}</span></p>
              <p className="flex gap-2"><Phone aria-hidden className="w-4 h-4 text-[#38684a] shrink-0" /><span>{t.footer.phoneLabel}: <a data-track="cta_call" data-field="footer.phone" href={`tel:${t.footer.phone.replace(/\s/g, '')}`}>{t.footer.phone}</a></span></p>
              <p className="flex gap-2"><Mail aria-hidden className="w-4 h-4 text-[#38684a] shrink-0" /><a data-field="footer.email" href={`mailto:${t.footer.email}`}>{t.footer.email}</a></p>
            </address>
            <div className="flex flex-col gap-3">
              <h2 className="font-semibold text-[#042217]">{t.footer.newsTitle}</h2>
              <p data-field="footer.newsText" className="text-xs text-[#424844]">{t.footer.newsText}</p>
              {newsDone ? (
                <p role="status" className="text-sm text-[#38684a] font-medium">{t.footer.newsThanks}</p>
              ) : (
                <form onSubmit={e => { e.preventDefault(); setNewsDone(true); }} className="flex items-center bg-white rounded-lg p-1 shadow-sm">
                  <input type="email" required placeholder={t.footer.newsPlaceholder} aria-label={t.footer.newsPlaceholder} className="w-full min-w-0 px-3 py-2 bg-transparent text-sm outline-none" />
                  <button type="submit" data-track="cta_newsletter" aria-label="Subscribe" className="px-4 py-2 rounded bg-[#042217] text-white hover:bg-[#38684a] transition-colors cursor-pointer"><ArrowRight aria-hidden className="w-4 h-4" /></button>
                </form>
              )}
              <small data-field="footer.newsNote" className="text-xs text-[#727974]">{t.footer.newsNote}</small>
            </div>
          </div>
          <div className="pt-6 border-t border-[#c2c8c2]/50 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[#424844]">
            <small data-field="footer.copy">{t.footer.copy}</small>
            <ul className="flex flex-wrap items-center gap-6"><li>{t.footer.policy1}</li><li>{t.footer.policy2}</li><li>{t.footer.policy3}</li></ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
