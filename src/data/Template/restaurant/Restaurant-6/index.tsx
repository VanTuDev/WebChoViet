import { UtensilsCrossed, Leaf, Star, MapPin, Phone, Mail, CalendarClock, Soup, Flame, Fish, IceCreamCone } from 'lucide-react';
import { useTemplateCustom } from '../../../../context/TemplateCustomContext';
import { MenuPager, hasText, pickDishIcon, sampleIndexOf } from '../../_shared/menu';
import { deepMerge } from '../../../../utils/deepMerge';
import { toGoogleMapsEmbedUrl } from '../../../../utils/googleMaps';
import viJson from './i18n/vi.json';
import enJson from './i18n/en.json';
import zhJson from './i18n/zh.json';
import koJson from './i18n/ko.json';
import imgHeroBg from './images/heroBg.jpg';
import imgCat0 from './images/cat0.jpg';
import imgCat1 from './images/cat1.jpg';
import imgCat2 from './images/cat2.jpg';
import imgSignature from './images/signature.jpg';
import imgChef0 from './images/chef0.jpg';
import imgChef1 from './images/chef1.jpg';
import imgChef2 from './images/chef2.jpg';
import imgMap from './images/map.jpg';

type Lang = 'vi' | 'en' | 'zh' | 'ko';
const translations: Record<Lang, typeof viJson> = { vi: viJson, en: enJson, zh: zhJson, ko: koJson };

interface Props { lang?: string }

const DEFAULT_IMGS = {
  heroBg:    imgHeroBg,
  cat_0:     imgCat0,
  cat_1:     imgCat1,
  cat_2:     imgCat2,
  signature: imgSignature,
  chef_0:    imgChef0,
  chef_1:    imgChef1,
  chef_2:    imgChef2,
  map:       imgMap,
};

/** Ảnh 3 danh mục bento — khớp thứ tự categories.items trong i18n (trang trí, không phải nội dung dịch) */
const CATEGORY_IMGS = [DEFAULT_IMGS.cat_0, DEFAULT_IMGS.cat_1, DEFAULT_IMGS.cat_2];
/** Icon 4 nhóm thực đơn — nằm ngoài i18n vì không phải nội dung dịch */
const MENU_ICONS = [Soup, Flame, Fish, IceCreamCone];
const CONTACT_ICONS = [MapPin, Phone, Mail];

export default function Restaurant6({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi', 'en', 'zh', 'ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const { customData, images } = useTemplateCustom();
  const t = deepMerge(translations[activeLang] as Record<string, unknown>, customData) as typeof viJson;
  const IMG = { ...DEFAULT_IMGS, ...images };
  const CHEFS = [IMG.chef_0, IMG.chef_1, IMG.chef_2];
  const menuGroups = Array.isArray(t.menuSection.categories) ? t.menuSection.categories : [];

  return (
    <div className="bg-[#fbf9f1] text-[#1b1c17] font-sans antialiased">

      {/* Navbar */}
      <header data-section="nav" className="sticky top-0 w-full z-50 bg-[#fbf9f1]/95 backdrop-blur-md border-b border-[#72796e]/10 shadow-sm">
        <div className="flex justify-between items-center px-6 py-3 max-w-7xl mx-auto">
          <span data-field="nav.brand" className="text-2xl font-bold text-[#154212]">{t.nav.brand}</span>
          <nav className="hidden md:flex gap-8 text-sm">
            <a className="text-[#42493e] hover:text-[#154212] transition-colors duration-300 aria-[current=location]:text-[#446900]" href="#menu">{t.nav.menu}</a>
            <a className="text-[#42493e] hover:text-[#154212] transition-colors duration-300 aria-[current=location]:text-[#446900]" href="#space">{t.nav.space}</a>
            <a className="text-[#42493e] hover:text-[#154212] transition-colors duration-300 aria-[current=location]:text-[#446900]" href="#reviews">{t.nav.reviews}</a>
            <a className="text-[#42493e] hover:text-[#154212] transition-colors duration-300 aria-[current=location]:text-[#446900]" href="#contact">{t.nav.contact}</a>
          </nav>
          <a href="#contact" data-track="reserve" className="inline-block text-center bg-[#2d5a27] text-[#9dd090] px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-[#154212] hover:text-white transition-all">
            {t.nav.cta}
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section data-section="hero" className="relative h-[80vh] flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img className="w-full h-full object-cover brightness-75" src={IMG.heroBg} alt={t.hero.title} />
          </div>
          <div className="relative z-10 px-6 max-w-4xl mx-auto md:mx-0 md:pl-16">
            <h1 data-field="hero.title" className="text-white text-4xl md:text-5xl font-bold leading-tight mb-4">
              {t.hero.title}
            </h1>
            <p data-field="hero.subtitle" className="text-white/90 text-lg leading-relaxed mb-8 max-w-2xl">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <a data-track="reserve" data-field="hero.btnReserve" href="#contact"
                className="bg-[#c1ee7d] text-[#486d04] px-8 py-3 rounded-lg font-bold text-base hover:shadow-xl transition-all">
                {t.hero.btnReserve}
              </a>
              <a data-field="hero.btnMenu" href="#menu"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold text-base hover:bg-white/10 transition-all">
                {t.hero.btnMenu}
              </a>
            </div>
          </div>
        </section>

        {/* Categories bento */}
        <section data-section="categories" className="py-20 px-6 max-w-7xl mx-auto" id="space">
          <div className="flex flex-col items-center mb-12">
            <h2 data-field="categories.title" className="text-3xl font-semibold text-[#154212] text-center">{t.categories.title}</h2>
            <div aria-hidden className="w-32 h-0.5 mx-auto mt-4 bg-gradient-to-r from-transparent via-[#154212]/20 to-transparent" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:h-100">
            {t.categories.items.map((cat, i) => (
              <div key={i} className={`${i === 0 ? 'md:col-span-2' : ''} relative group overflow-hidden rounded-xl bg-[#f6f4ec] shadow-sm cursor-pointer border border-[#72796e]/10 h-64 md:h-auto`}>
                <div aria-hidden className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all z-10" />
                <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src={CATEGORY_IMGS[i] ?? CATEGORY_IMGS[0]} alt={cat.title} loading="lazy" />
                <div className="absolute bottom-6 left-6 z-20">
                  <span data-field={`categories.items.${i}.title`} className="text-white text-2xl font-semibold">{cat.title}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Signature dish highlight */}
        <section data-section="signature" className="bg-[#f0eee6] py-20 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-16">
            <div className="w-full md:w-1/2">
              <span data-field="signature.eyebrow" className="text-[#446900] text-sm font-semibold tracking-widest uppercase">{t.signature.eyebrow}</span>
              <h2 data-field="signature.title" className="text-3xl font-semibold text-[#154212] mt-2 mb-6">{t.signature.title}</h2>
              <p data-field="signature.desc" className="text-[#42493e] text-lg leading-relaxed mb-8">
                {t.signature.desc}
              </p>
              <div className="flex flex-wrap items-center gap-6 mb-8">
                <div className="flex items-center text-[#446900]">
                  <UtensilsCrossed aria-hidden className="w-7 h-7" />
                  <span data-field="signature.badge1" className="ml-2 font-bold">{t.signature.badge1}</span>
                </div>
                <div className="flex items-center text-[#446900]">
                  <Leaf aria-hidden className="w-7 h-7" />
                  <span data-field="signature.badge2" className="ml-2 font-bold">{t.signature.badge2}</span>
                </div>
              </div>
              <a data-field="signature.cta" href="#menu"
                className="inline-block bg-[#154212] text-white px-10 py-4 rounded-lg font-bold shadow-lg hover:bg-[#446900] transition-colors">
                {t.signature.cta}
              </a>
            </div>
            <div className="w-full md:w-1/2 relative">
              <div aria-hidden className="absolute -inset-4 bg-[#2d5a27]/10 rounded-full blur-3xl z-0" />
              <img className="relative z-10 w-full aspect-[4/5] object-cover rounded-2xl shadow-2xl transition-transform hover:rotate-2 duration-700" src={IMG.signature} alt={t.signature.title} loading="lazy" />
            </div>
          </div>
        </section>

        {/* Menu — required section */}
        <section data-section="menuSection" className="py-20 px-6 max-w-7xl mx-auto" id="menu">
          <div className="text-center mb-16">
            <h2 data-field="menuSection.title" className="text-3xl font-semibold text-[#154212] mb-3">{t.menuSection.title}</h2>
            <p data-field="menuSection.subtitle" className="text-[#42493e] text-base max-w-2xl mx-auto">{t.menuSection.subtitle}</p>
          </div>

          {/* Mỗi nhóm món: tiêu đề + danh sách món chia trang riêng (nhóm dài không đẩy cả trang dài vô tận) */}
          {menuGroups.map((cat, ci) => {
            // Nhóm mẫu giữ icon thiết kế gốc; nhóm chủ quán thêm/nhập từ ảnh menu → icon đoán theo tên nhóm
            const s = sampleIndexOf(cat, ci);
            const CatIcon = (s >= 0 ? MENU_ICONS[s] : undefined) ?? pickDishIcon(cat.title, Soup);
            const groupItems = Array.isArray(cat.items) ? cat.items : [];
            const base = `menuSection.categories.${ci}.items`;
            return (
              <div key={ci} className={ci < menuGroups.length - 1 ? 'mb-14' : ''}>
                <h3 className="text-xl font-semibold text-[#154212] mb-6 flex items-center gap-3">
                  <CatIcon aria-hidden className="w-6 h-6 text-[#446900]" />
                  <span data-field={`menuSection.categories.${ci}.title`}>{cat.title}</span>
                </h3>
                <MenuPager
                  items={groupItems}
                  pageSize={6}
                  mobilePageSize={4}
                  path={base}
                  lang={activeLang}
                  accent="#446900"
                  renderPage={(page, start) => (
                    <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {page.map((item, n) => {
                        const i = start + n;
                        return (
                          <li key={i}>
                            <article className="h-full p-6 rounded-xl bg-[#f6f4ec] border border-[#72796e]/10 hover:shadow-md transition-all">
                              <div className="flex justify-between items-start gap-3 mb-2">
                                <h4 data-field={`${base}.${i}.name`} className="font-semibold text-[#1b1c17]">{item.name}</h4>
                                {hasText(item.price) && (
                                  <span data-field={`${base}.${i}.price`} className="shrink-0 font-semibold text-[#8b5e3c]">{item.price}</span>
                                )}
                              </div>
                              {hasText(item.desc) && (
                                <p data-field={`${base}.${i}.desc`} className="text-sm text-[#42493e] leading-relaxed">{item.desc}</p>
                              )}
                            </article>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                />
              </div>
            );
          })}
        </section>

        {/* Kitchen team */}
        <section data-section="team" className="py-20 px-6 max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 data-field="team.title" className="text-3xl font-semibold text-[#154212]">{t.team.title}</h2>
            <p data-field="team.subtitle" className="text-[#42493e] mt-2">{t.team.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.team.members.map((m, i) => (
              <div key={i} className="bg-[#f6f4ec] p-6 rounded-2xl border border-[#72796e]/10 hover:shadow-md transition-all">
                <img className="w-full aspect-square object-cover rounded-xl mb-4" src={CHEFS[i] ?? CHEFS[0]} alt={m.name} loading="lazy" />
                <h3 data-field={`team.members.${i}.name`} className="text-xl font-semibold text-[#154212]">{m.name}</h3>
                <p data-field={`team.members.${i}.role`} className="text-[#446900] text-sm font-semibold">{m.role}</p>
                <p data-field={`team.members.${i}.quote`} className="text-[#42493e] mt-2 text-sm italic">&ldquo;{m.quote}&rdquo;</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section data-section="testimonials" className="bg-[#dcdad2] py-20" id="reviews">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 data-field="testimonials.title" className="text-3xl font-semibold text-[#154212]">{t.testimonials.title}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {t.testimonials.items.map((item, i) => (
                <div key={i} className="bg-[#fbf9f1] p-8 rounded-xl shadow-sm border-l-4 border-[#154212]">
                  <div aria-hidden className="flex text-[#154212] mb-2 gap-0.5">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star key={si} className="w-4 h-4" fill={si < Math.floor(item.rating) ? 'currentColor' : (si < item.rating ? 'currentColor' : 'none')} />
                    ))}
                  </div>
                  <p data-field={`testimonials.items.${i}.quote`} className="text-[#42493e] italic mb-4 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
                  <div data-field={`testimonials.items.${i}.name`} className="font-bold text-[#154212]">{item.name}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Map & Contact */}
        <section data-section="contact" className="py-20 px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-8" id="contact">
          <div className="w-full md:w-2/3 h-96 rounded-2xl overflow-hidden shadow-lg border border-[#72796e]/10">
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
              <div className="relative w-full h-full">
                <img className="w-full h-full object-cover grayscale-[20%] contrast-[1.1]" src={IMG.map} alt={t.contact.address} loading="lazy" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/10">
                  <div className="bg-white p-3 rounded-full shadow-md">
                    <MapPin aria-hidden className="w-7 h-7 text-[#154212]" />
                  </div>
                  <p data-field="contact.mapLoading" className="text-sm font-medium bg-white/90 px-3 py-1 rounded-full text-[#42493e]">{t.contact.mapLoading}</p>
                </div>
              </div>
            )}
          </div>
          <div className="w-full md:w-1/3 flex flex-col justify-center gap-4">
            <h2 data-field="contact.title" className="text-2xl font-semibold text-[#154212]">{t.contact.title}</h2>
            {([
              { Icon: CONTACT_ICONS[0], value: t.contact.address, field: 'contact.address', href: undefined },
              { Icon: CONTACT_ICONS[1], value: t.contact.phone, field: 'contact.phone', href: `tel:${t.contact.phone.replace(/[^\d+]/g, '')}` },
              { Icon: CONTACT_ICONS[2], value: t.contact.email, field: 'contact.email', href: `mailto:${t.contact.email}` },
            ]).map((row) => (
              <div key={row.field} className="flex items-start gap-3">
                <row.Icon aria-hidden className="w-5 h-5 mt-0.5 text-[#446900]" />
                {row.href ? (
                  <a data-track="call" data-field={row.field} href={row.href} className="text-[#42493e] hover:text-[#154212] transition-colors">{row.value}</a>
                ) : (
                  <p data-field={row.field} className="text-[#42493e]">{row.value}</p>
                )}
              </div>
            ))}
            <div aria-hidden className="h-0.5 my-4 bg-gradient-to-r from-transparent via-[#154212]/20 to-transparent" />
            <h3 data-field="contact.hoursTitle" className="text-sm font-bold flex items-center gap-2 text-[#1b1c17]">
              <CalendarClock aria-hidden className="w-4 h-4 text-[#446900]" /> {t.contact.hoursTitle}
            </h3>
            <p className="text-sm text-[#42493e]">
              <span data-field="contact.lunchLabel">{t.contact.lunchLabel}</span>: <span data-field="contact.lunchHours">{t.contact.lunchHours}</span>
            </p>
            <p className="text-sm text-[#42493e]">
              <span data-field="contact.dinnerLabel">{t.contact.dinnerLabel}</span>: <span data-field="contact.dinnerHours">{t.contact.dinnerHours}</span>
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer data-section="footer" className="bg-[#e4e3db] border-t border-[#72796e]/10">
        <div className="flex flex-col md:flex-row justify-between items-center px-6 py-12 gap-6 max-w-7xl mx-auto">
          <div className="flex flex-col gap-1 items-center md:items-start">
            <span data-field="footer.brand" className="text-2xl font-semibold text-[#154212]">{t.footer.brand}</span>
            <span data-field="footer.copy" className="text-[#42493e] text-xs">{t.footer.copy}</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <a className="text-[#42493e] hover:text-[#446900] text-xs hover:underline transition-all" href="#">{t.footer.privacy}</a>
            <a className="text-[#42493e] hover:text-[#446900] text-xs hover:underline transition-all" href="#">{t.footer.terms}</a>
            <a className="text-[#42493e] hover:text-[#446900] text-xs hover:underline transition-all" href="#">{t.footer.careers}</a>
            <a className="text-[#42493e] hover:text-[#446900] text-xs hover:underline transition-all" href="#">{t.footer.press}</a>
          </div>
        </div>
      </footer>

      {/* FAB for quick booking */}
      <a data-track="reserve" href="#contact" aria-label={t.fab.label}
        className="fixed bottom-8 right-8 z-40 md:hidden bg-[#c1ee7d] text-[#486d04] w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all">
        <CalendarClock aria-hidden className="w-7 h-7" />
      </a>
    </div>
  );
}
