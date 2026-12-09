import { useState } from 'react';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import { useTemplateLang } from '../../_shared/LanguageSwitcher';
import { Coffee } from 'lucide-react';
import Reveal from '../../_shared/Reveal';
import {
  MenuPager, MenuPhoto, createMenuImageResolver, deriveCategories, filterByCategory, getMenuLabels, hasRealCategories, hasText,
} from '../../_shared/menu';
import imgHero from './images/hero.png';
import imgMap from './images/map.png';
import imgMenu1 from './images/menu1.png';
import imgMenu2 from './images/menu2.png';
import imgMenu3 from './images/menu3.png';
import imgMenu4 from './images/menu4.png';
import imgGallery1 from './images/gallery1.png';
import imgGallery2 from './images/gallery2.png';
import imgGallery3 from './images/gallery3.png';
import imgTestimonials1 from './images/testimonials1.png';
import imgTestimonials2 from './images/testimonials2.png';
import imgTestimonials3 from './images/testimonials3.png';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };
type TabKey = 'signature' | 'coffee' | 'tea' | 'cake';

interface Props { lang?: Lang; }

const IMGS = {
  hero: imgHero,
  menu: [
    imgMenu1,
    imgMenu2,
    imgMenu3,
    imgMenu4,
  ],
  gallery: [
    imgGallery1,
    imgGallery2,
    imgGallery3,
  ],
  testimonials: [
    imgTestimonials1,
    imgTestimonials2,
    imgTestimonials3,
  ],
  map: imgMap,
};

/** Ảnh món — key ảnh theo vị trí "menuSection_items_<i>" là quy ước cũ của template */
const MENU_IMAGES = { path: 'menuSection.items', defaults: IMGS.menu } as const;

export default function Coffe4({ lang: propLang = 'vi' }: Props) {
  // Ngôn ngữ đổi qua LanguageSwitcher chung của PublicSitePage (truyền xuống bằng prop lang),
  // không có switcher riêng trong template này.
  const { activeLang: lang } = useTemplateLang(propLang, ['vi', 'en', 'zh', 'ko'] as const);
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[lang] as Record<string, unknown>, customData) as typeof viJson;
  const [activeTab, setActiveTab] = useState<TabKey>('signature');
  const [catTab, setCatTab] = useState(0);
  const resolveImg = createMenuImageResolver(images);
  const menuLabels = getMenuLabels(lang);
  const allItems = Array.isArray(t.menuSection.items) ? t.menuSection.items : [];
  const categories = deriveCategories(allItems, item => item.category);
  const realTabs = hasRealCategories(categories);
  const visible = filterByCategory(allItems, realTabs && catTab > 0 ? categories[catTab - 1] ?? null : null, item => item.category);
  const visibleItems = visible;
  const visibleIndexes = visible.map(v => v.index);

  return (
    <div className="text-[#191c1e] font-inter bg-[#f7f9fb]">
      {/* Nav */}
      <nav data-section="nav" className="fixed top-0 w-full z-50 bg-[#f7f9fb]/80 backdrop-blur-md shadow-sm">
        <div className="flex justify-between items-center px-6 py-4 max-w-[1280px] mx-auto">
          <a className="font-lexend text-2xl font-bold text-primary flex items-center gap-2" href="#top">
            <span className="material-symbols-outlined text-[#1B4332]" style={{ fontVariationSettings: "'FILL' 1" }}>water_ec</span>
            <span data-field="nav.brand" className="tracking-tight">{t.nav.brand}</span>
          </a>
          <div className="hidden md:flex gap-10">
            <a className="text-[#424752] hover:text-primary transition-colors duration-200 text-sm font-medium aria-[current=location]:text-primary" href="#top">{t.nav.home}</a>
            <a className="text-[#424752] hover:text-primary transition-colors duration-200 text-sm font-medium aria-[current=location]:text-primary" href="#thuc-don">{t.nav.menu}</a>
            <a className="text-[#424752] hover:text-primary transition-colors duration-200 text-sm font-medium aria-[current=location]:text-primary" href="#khong-gian">{t.nav.space}</a>
            <a className="text-[#424752] hover:text-primary transition-colors duration-200 text-sm font-medium aria-[current=location]:text-primary" href="#danh-gia">{t.nav.reviews}</a>
            <a className="text-[#424752] hover:text-primary transition-colors duration-200 text-sm font-medium aria-[current=location]:text-primary" href="#lien-he">{t.nav.contact}</a>
          </div>
          <div className="flex items-center gap-6">
            <a href="#lien-he" data-track="contact" className="bg-primary text-white px-6 py-2 rounded-full text-sm font-medium shadow-lg hover:bg-primary-container transition-all cursor-pointer">{t.nav.contactBtn}</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section data-section="hero" className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${images['hero'] ?? IMGS.hero}')` }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.6))' }} />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-6 text-white">
          <div className="max-w-3xl">
            <Reveal as="h1" data-field="hero.title" variant="fade-up" className="font-lexend text-[48px] leading-[1.2] font-bold tracking-[-0.02em] mb-6">{t.hero.title}</Reveal>
            <Reveal as="p" data-field="hero.desc" variant="fade-up" delay={120} className="text-lg leading-[1.6] mb-10 opacity-90">{t.hero.desc}</Reveal>
            <Reveal variant="fade-up" delay={240} className="flex flex-wrap gap-6">
              <a
                className="bg-[#1B4332] text-white px-8 py-4 rounded-full text-sm font-medium flex items-center gap-2 hover:scale-105 transition-transform shadow-xl"
                href="#thuc-don"
              >
                <span className="material-symbols-outlined">restaurant_menu</span> {t.hero.btnExplore}
              </a>
              <a
                className="text-white px-8 py-4 rounded-full text-sm font-medium flex items-center gap-2 hover:bg-white/20 transition-all border border-white/30"
                style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(12px)' }}
                href="#khong-gian"
              >
                <span className="material-symbols-outlined">camera_enhance</span> {t.hero.btnSpace}
              </a>
            </Reveal>
          </div>
        </div>
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 animate-bounce">
          <span className="material-symbols-outlined text-white text-3xl">keyboard_double_arrow_down</span>
        </div>
      </section>

      {/* Features */}
      <section data-section="features" className="py-20 bg-[#f7f9fb]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {(Array.isArray(t.features.items) ? t.features.items : []).map((feat, i) => (
              <Reveal key={i} variant="fade-up" delay={i * 110}>
              <div className={`flex flex-col items-center text-center p-6 bg-white rounded-2xl shadow-sm h-full ${i === 1 ? 'border-t-4 border-[#00a9fd]' : ''}`}>
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 ${i === 0 ? 'bg-[#1B4332]/10' : i === 1 ? 'bg-[#00a9fd]/10' : 'bg-primary/10'}`}>
                  <span className={`material-symbols-outlined text-3xl ${i === 0 ? 'text-[#1B4332]' : i === 1 ? 'text-secondary' : 'text-primary'}`}>{feat.icon}</span>
                </div>
                <h3 data-field={`features.items.${i}.title`} className={`font-lexend text-2xl font-semibold mb-3 ${i === 0 ? 'text-[#1B4332]' : i === 1 ? 'text-secondary' : 'text-primary'}`}>{feat.title}</h3>
                <p data-field={`features.items.${i}.desc`} className="text-base leading-[1.6] text-[#424752]">{feat.desc}</p>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Menu Tabs */}
      <section data-section="menuSection" className="py-20 bg-white overflow-hidden" id="thuc-don">
        <div className="max-w-[1280px] mx-auto px-6">
          <Reveal variant="fade-up" className="text-center mb-20">
            <h2 data-field="menuSection.sectionTitle" className="font-lexend text-[32px] leading-[1.3] font-semibold text-[#1B4332] mb-3">{t.menuSection.sectionTitle}</h2>
            <div className="w-24 h-1 bg-[#1B4332] mx-auto rounded-full" />
          </Reveal>
          {/* Tab: mẫu gốc là tab trang trí (chỉ "Signature" có món). Khi món có nhóm thật (nhập từ ảnh
              menu hoặc chủ quán điền "category") → tab lọc thật: Tất cả + từng nhóm. */}
          <Reveal variant="fade-up" delay={100} className="flex justify-center flex-wrap gap-6 mb-20">
            {realTabs
              ? [menuLabels.all, ...categories].map((label, ti) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={catTab === ti}
                  onClick={() => setCatTab(ti)}
                  className={`px-8 py-3 rounded-full text-sm font-medium transition-all shadow-sm cursor-pointer ${catTab === ti ? 'bg-[#1B4332] text-white' : 'bg-[#f7f9fb] text-[#424752]'}`}
                >
                  {label}
                </button>
              ))
              : (Object.keys(t.menuSection.tabs) as TabKey[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  data-field={`menuSection.tabs.${tab}`}
                  className={`px-8 py-3 rounded-full text-sm font-medium transition-all shadow-sm cursor-pointer ${activeTab === tab ? 'bg-[#1B4332] text-white' : 'bg-[#f7f9fb] text-[#424752]'}`}
                >
                  {t.menuSection.tabs[tab]}
                </button>
              ))}
          </Reveal>

          {realTabs || activeTab === 'signature' ? (
            <MenuPager
              items={visibleItems}
              pageSize={6}
              mobilePageSize={4}
              resetKey={realTabs ? catTab : activeTab}
              path="menuSection.items"
              sourceIndexes={visibleIndexes}
              lang={lang}
              accent="#1B4332"
              renderPage={(page, start) => (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {page.map(({ item, index: i }, n) => (
                    <Reveal as="li" key={i} variant="fade-up" delay={n * 70}>
                      <article className="flex gap-6 p-2 hover:bg-[#f7f9fb] transition-colors rounded-2xl group">
                        <div className="w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden">
                          <MenuPhoto
                            src={resolveImg(MENU_IMAGES, i, item)}
                            alt={item.name}
                            accent="#1B4332"
                            fallbackIcon={Coffee}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        <div className="flex flex-col justify-center border-b border-[#c2c6d4] flex-grow min-w-0 pb-3">
                          <div className="flex justify-between items-baseline gap-3 mb-1">
                            <h4 data-field={`menuSection.items.${i}.name`} className="font-lexend text-2xl font-semibold text-[#1B4332]">{item.name}</h4>
                            <span data-field={`menuSection.items.${i}.price`} className="text-sm font-medium text-primary font-bold whitespace-nowrap">{item.price}</span>
                          </div>
                          {hasText(item.desc) && (
                            <p data-field={`menuSection.items.${i}.desc`} className="text-base leading-[1.6] text-[#424752]">{item.desc}</p>
                          )}
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </ul>
              )}
            />
          ) : (
            <div className="text-center py-20 bg-[#f7f9fb] rounded-2xl border-2 border-dashed border-[#c2c6d4]">
              <p data-field="menuSection.placeholder" className="text-base leading-[1.6] text-[#424752] italic">{t.menuSection.placeholder}</p>
            </div>
          )}
        </div>
      </section>

      {/* Gallery */}
      <section data-section="gallery" className="py-20 bg-[#f2f4f6]" id="khong-gian">
        <div className="max-w-[1280px] mx-auto px-6">
          <Reveal variant="fade-up" className="flex flex-col md:flex-row justify-between items-end mb-20 gap-6">
            <div className="max-w-2xl">
              <h2 data-field="gallery.sectionTitle" className="font-lexend text-[32px] leading-[1.3] font-semibold text-[#1B4332] mb-3">{t.gallery.sectionTitle}</h2>
              <p data-field="gallery.sectionDesc" className="text-lg leading-[1.6] text-[#424752]">{t.gallery.sectionDesc}</p>
            </div>
            <div className="hidden md:flex gap-1">
              <div className="w-12 h-1 bg-[#1B4332] rounded-full" />
              <div className="w-4 h-1 bg-[#c2c6d4] rounded-full" />
              <div className="w-4 h-1 bg-[#c2c6d4] rounded-full" />
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[800px]">
            <Reveal variant="zoom-in" className="md:col-span-8 h-full rounded-2xl overflow-hidden group relative">
              <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" src={images['gallery_0'] ?? IMGS.gallery[0]} alt={t.gallery.labelMain} loading="lazy" />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-10">
                <p className="text-white font-lexend text-2xl font-semibold">{t.gallery.labelMain}</p>
              </div>
            </Reveal>
            <div className="md:col-span-4 grid grid-rows-2 gap-6 h-full">
              <Reveal variant="zoom-in" delay={120} className="rounded-2xl overflow-hidden group relative">
                <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" src={images['gallery_1'] ?? IMGS.gallery[1]} alt={t.gallery.labelCorner1} loading="lazy" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <p className="text-white text-sm font-medium">{t.gallery.labelCorner1}</p>
                </div>
              </Reveal>
              <Reveal variant="zoom-in" delay={220} className="rounded-2xl overflow-hidden group relative">
                <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" src={images['gallery_2'] ?? IMGS.gallery[2]} alt={t.gallery.labelCorner2} loading="lazy" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <p className="text-white text-sm font-medium">{t.gallery.labelCorner2}</p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials — dark forest green bg */}
      <section data-section="testimonials" className="py-20 bg-[#1B4332] text-white relative overflow-hidden" id="danh-gia">
        <div className="absolute top-0 right-0 opacity-10">
          <span className="material-symbols-outlined text-[300px]" style={{ fontVariationSettings: "'FILL' 1" }}>format_quote</span>
        </div>
        <div className="max-w-[1280px] mx-auto px-6 relative z-10">
          <Reveal variant="fade-up" className="text-center mb-20">
            <h2 data-field="testimonials.sectionTitle" className="font-lexend text-[32px] leading-[1.3] font-semibold mb-3">{t.testimonials.sectionTitle}</h2>
            <p data-field="testimonials.sectionSubtitle" className="text-base leading-[1.6] opacity-80">{t.testimonials.sectionSubtitle}</p>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {(Array.isArray(t.testimonials.items) ? t.testimonials.items : []).map((item, i) => (
              <Reveal key={i} variant="fade-up" delay={i * 120} className="p-10 rounded-2xl border border-white/20" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                <div className="flex gap-1 mb-6 text-[#00a9fd]">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <span key={si} className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  ))}
                </div>
                <p className="text-base leading-[1.6] italic mb-10">"{item.text}"</p>
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 rounded-full bg-[#e0e3e5] overflow-hidden border-2 border-[#00a9fd]">
                    <img className="w-full h-full object-cover" src={images[`testimonial_${i}`] ?? IMGS.testimonials[i]} alt={item.name} loading="lazy" />
                  </div>
                  <div>
                    <p className="text-sm font-medium font-bold">{item.name}</p>
                    <p className="text-xs font-semibold opacity-70">{item.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section data-section="contact" className="py-20 bg-white" id="lien-he">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <Reveal variant="fade-right" className="rounded-2xl overflow-hidden shadow-2xl h-[500px]">
              {t.contact.mapUrl ? (
                <iframe
                  src={toGoogleMapsEmbedUrl(t.contact.mapUrl)}
                  className="w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Google Maps"
                />
              ) : (
                <img className="w-full h-full object-cover" src={images['map'] ?? IMGS.map} alt={t.contact.address} loading="lazy" />
              )}
            </Reveal>
            <Reveal variant="fade-left" delay={150}>
              <h2 data-field="contact.sectionTitle" className="font-lexend text-[32px] leading-[1.3] font-semibold text-[#1B4332] mb-10">{t.contact.sectionTitle}</h2>
              <div className="space-y-10">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-full bg-[#1B4332] flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-white">location_on</span>
                  </div>
                  <div>
                    <h4 className="font-lexend text-2xl font-semibold text-[#191c1e] mb-1">{t.contact.addressLabel}</h4>
                    <p data-field="contact.address" className="text-base leading-[1.6] text-[#424752]">{t.contact.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-full bg-[#1B4332] flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-white">schedule</span>
                  </div>
                  <div>
                    <h4 className="font-lexend text-2xl font-semibold text-[#191c1e] mb-1">{t.contact.hoursLabel}</h4>
                    <p data-field="contact.hours" className="text-base leading-[1.6] text-[#424752]">{t.contact.hours}</p>
                    <p className="text-xs font-semibold text-secondary font-bold mt-1">{t.contact.openStatus}</p>
                  </div>
                </div>
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-full bg-[#1B4332] flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-white">call</span>
                  </div>
                  <div>
                    <h4 className="font-lexend text-2xl font-semibold text-[#191c1e] mb-1">{t.contact.contactLabel}</h4>
                    <p className="text-base leading-[1.6] text-[#424752]">Hotline: {t.contact.hotline}</p>
                    <p className="text-base leading-[1.6] text-[#424752]">Email: {t.contact.email}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer data-section="footer" className="bg-white py-20 border-t border-[#c2c6d4]">
        <Reveal variant="fade" className="flex flex-col md:flex-row justify-between items-center px-6 max-w-[1280px] mx-auto gap-6">
          <div className="text-center md:text-left">
            <a data-field="footer.brand" className="font-lexend text-2xl font-bold text-primary mb-1 block" href="#">{t.footer.brand}</a>
            <p data-field="footer.desc" className="text-base leading-[1.6] text-[#424752] max-w-sm">{t.footer.desc}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <a className="text-[#424752] hover:underline text-xs font-semibold" href="#">{t.footer.privacy}</a>
            <a className="text-[#424752] hover:underline text-xs font-semibold" href="#">{t.footer.terms}</a>
            <a className="text-[#424752] hover:underline text-xs font-semibold" href="#">{t.footer.careers}</a>
            <a className="text-[#424752] hover:underline text-xs font-semibold" href="#">{t.footer.ads}</a>
          </div>
        </Reveal>
        <div className="max-w-[1280px] mx-auto px-6 mt-10 pt-10 border-t border-[#c2c6d4] text-center">
          <p className="text-xs font-semibold text-[#727784]">{t.footer.copyright}</p>
        </div>
      </footer>
    </div>
  );
}
