import { Suspense, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Star } from 'lucide-react';
import { ROUTES } from '../../config/routes';
import { TEMPLATES } from '../../data';
import { COMPONENT_MAP } from '../../data/templates/registry';
import { useTemplateAccess, formatTemplatePrice } from '../../hooks/useTemplateAccess';
import { useTemplateStars } from '../../hooks/useTemplateStars';
import { useAppContext } from '../../store/AppContext';
import TemplateFrame from '../../data/Template/_shared/TemplateFrame';

type Lang = 'vi' | 'en' | 'zh' | 'ko';

const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: 'vi', label: 'VN' },
  { value: 'en', label: 'EN' },
  { value: 'zh', label: 'ZH' },
  { value: 'ko', label: 'KO' },
];

export default function TemplatePreviewPage() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const [lang, setLang] = useState<Lang>('vi');

  const template = TEMPLATES.find(t => t.id === templateId);
  const Component = templateId ? COMPONENT_MAP[templateId] : null;
  const { getEffectiveAccess } = useTemplateAccess();
  const { getStarCount, isStarred, toggleStar } = useTemplateStars();
  const { user, isAuthenticated, openLoginModal, showSnackbar } = useAppContext();

  if (!Component || !template) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50">
        <Helmet>
          <title>Không tìm thấy template — VNGOWEB</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <p className="text-gray-500 text-sm">Không tìm thấy template.</p>
        <button
          onClick={() => navigate(ROUTES.MARKETPLACE)}
          className="px-6 py-2 bg-primary text-white text-xs font-bold rounded-full"
        >
          ← Quay lại Marketplace
        </button>
      </div>
    );
  }

  const access = getEffectiveAccess(template.id, user?.plan ?? 'free');
  const isFree = access.ready && access.price === 0;
  const starred = isStarred(template.id);

  const handleToggleStar = () => {
    if (!isAuthenticated) { openLoginModal(); return; }
    toggleStar(template.id).catch(err => showSnackbar(err instanceof Error ? err.message : 'Không thể sao mẫu này.', 'error'));
  };

  return (
    <div className="relative">
      <Helmet>
        <title>{`Xem trước ${template.name} — VNGOWEB`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      {/* ── Template renders at full height, no offset ───────────────── */}
      <div className="pb-14">
        <Suspense fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        }>
          <TemplateFrame><Component lang={lang} /></TemplateFrame>
        </Suspense>
      </div>

      {/* ── Floating bottom toolbar ───────────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-9999 flex items-center justify-between px-4 py-2.5 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">

        {/* Left: back */}
        <button
          onClick={() => navigate(ROUTES.MARKETPLACE)}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Quay lại</span>
        </button>

        {/* Center: name + badge + lang switcher */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-900 hidden sm:block">{template.name}</span>
          {template.badge && (
            <span className={`text-[10px] font-extrabold tracking-wider text-white px-2.5 py-0.5 rounded-full uppercase ${
              template.badge === 'BÁN CHẠY' ? 'bg-rose-500' : template.badge === 'PREMIUM' ? 'bg-amber-500' : 'bg-orange-600'
            }`}>
              {template.badge}
            </span>
          )}

          {/* Sao mẫu — kiểu GitHub star, bấm để sao/bỏ sao */}
          <button
            onClick={handleToggleStar}
            title={starred ? 'Bỏ sao' : 'Sao mẫu này'}
            aria-pressed={starred}
            className={`hidden sm:flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
              starred
                ? 'text-fnb-amber bg-fnb-amber/10 border-fnb-amber/30 hover:bg-fnb-amber/20'
                : 'text-gray-500 bg-gray-50 border-gray-200 hover:text-fnb-amber hover:border-fnb-amber/30'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${starred ? 'fill-fnb-amber' : ''}`} />
            {getStarCount(template.id)}
          </button>

          {/* Lang switcher */}
          <div className="flex items-center bg-gray-100 rounded-full p-0.5 gap-0.5">
            {LANG_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setLang(opt.value)}
                title={opt.label}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold transition-all ${
                  lang === opt.value
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: price + CTA */}
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            isFree ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-800 border border-gray-200'
          }`}>
            {formatTemplatePrice(access)}
          </span>
          <button
            onClick={() => navigate(`/template-editor/new?template=${templateId}`)}
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-xs font-bold rounded-full transition-colors shadow-sm active:scale-95"
          >
            {isFree ? 'Dùng miễn phí' : 'Mua ngay'}
          </button>
        </div>
      </div>
    </div>
  );
}
