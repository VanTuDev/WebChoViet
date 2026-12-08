import { useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Clapperboard, Play } from 'lucide-react';
import { BRAND_NAME, DOMAIN } from '../../../config/contact';

/* Video giới thiệu 65 s — dựng từ scripts/promo-video (render lại: xem README trong đó). */
const VIDEO_SRC = '/videos/vngoweb-intro.mp4';
const POSTER = '/videos/vngoweb-intro-poster.webp';
const POSTER_SMALL = '/videos/vngoweb-intro-poster-640.webp';

/** Mốc từng phần trong video (giây) — khớp mốc chuyển cảnh trong scripts/promo-video/index.html */
const CHAPTERS = [
  { key: 'maps', start: 5 },
  { key: 'templates', start: 15 },
  { key: 'editor', start: 22.5 },
  { key: 'multilang', start: 30 },
  { key: 'qr', start: 35 },
  { key: 'booking', start: 40 },
  { key: 'publish', start: 47.5 },
] as const;

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Khối video giới thiệu trên trang chủ.
 * "Facade": chỉ hiện ảnh poster (lazy) + nút phát — thẻ <video preload="none"> không tải
 * byte nào cho tới khi người dùng bấm, nên không ảnh hưởng tốc độ tải trang chủ (LCP).
 * play() được gọi ngay trong handler click để iOS Safari cho phát kèm tiếng.
 */
export default function IntroVideo() {
  const { t } = useTranslation('landing');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const playFrom = (at: number, reveal = false) => {
    const video = videoRef.current;
    if (!video) return;
    setStarted(true);
    // bấm mốc thời gian bên dưới (mobile) → đưa khung video vào giữa màn hình
    if (reveal) video.scrollIntoView({ behavior: 'smooth', block: 'center' });
    video.currentTime = at;
    void video.play().catch(() => {
      /* trình duyệt chặn tự phát — đã bật controls nên người dùng vẫn bấm phát được */
    });
  };

  const siteUrl = `https://${DOMAIN}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: t('video.videoLabel'),
    description: t('video.answer'),
    thumbnailUrl: [`${siteUrl}${POSTER}`],
    uploadDate: '2026-12-08T00:00:00+07:00',
    duration: 'PT1M5S',
    contentUrl: `${siteUrl}${VIDEO_SRC}`,
    inLanguage: 'vi',
    publisher: {
      '@type': 'Organization',
      name: BRAND_NAME,
      url: siteUrl,
      logo: { '@type': 'ImageObject', url: `${siteUrl}/favicon.png` },
    },
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* ── SEO+GEO: Video giới thiệu ─────────────────────────────────────────
       * SEO   : <h2> nối tiếp <h1> hero; poster có alt thật + width/height chống CLS; JSON-LD VideoObject khớp video hiển thị.
       * GEO B1: Heading là câu hỏi thật ("VNGOWEB hoạt động như thế nào?").
       * GEO B2: Đoạn ngay sau heading trả lời trực tiếp, tự đứng vững.
       * GEO B3: Nội dung video liệt kê bằng <ol> các phần (có mốc thời gian, bấm để tua tới).
       * GEO B4: VideoObject (name/description/thumbnail/duration/contentUrl) khớp nội dung trên trang.
       * GEO B5: Dữ kiện thật — thời lượng 1:05, ngày đăng, tên thương hiệu lấy từ config/contact.
       * ──────────────────────────────────────────────────────────────────────── */}
      <section id="video" aria-labelledby="video-heading" className="relative py-20 overflow-hidden">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-[1100px] mx-auto px-6">
          <header className="reveal-3d text-center mb-10">
            <p className="inline-flex items-center gap-1.5 bg-primary/8 text-primary border border-primary/20 px-4 py-1.5 rounded-full text-xs font-semibold font-inter mb-5">
              <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />
              {t('video.badge')}
            </p>
            <h2
              id="video-heading"
              className="font-display font-bold text-[32px] sm:text-[40px] leading-[1.22] text-on-surface mb-3"
            >
              {t('video.title')}
            </h2>
            <p className="font-inter text-[16px] sm:text-[17px] leading-[1.65] text-on-surface-variant max-w-2xl mx-auto">
              {t('video.answer')}
            </p>
          </header>

          <figure className="reveal-3d" style={{ transitionDelay: '100ms' }}>
            {/* Khung viền gradient thương hiệu */}
            <div className="rounded-[2rem] p-1.5 sm:p-2 bg-gradient-to-br from-primary via-secondary to-tertiary shadow-2xl shadow-primary/25">
              <div className="relative aspect-video rounded-[1.6rem] overflow-hidden bg-on-surface">
                <video
                  ref={videoRef}
                  className="absolute inset-0 w-full h-full"
                  preload="none"
                  playsInline
                  controls={started}
                  width={1920}
                  height={1080}
                  aria-label={t('video.videoLabel')}
                >
                  <source src={VIDEO_SRC} type="video/mp4" />
                </video>

                {!started && (
                  <button
                    type="button"
                    onClick={() => playFrom(0)}
                    aria-label={t('video.play')}
                    className="group absolute inset-0 cursor-pointer"
                  >
                    <img
                      src={POSTER}
                      srcSet={`${POSTER_SMALL} 640w, ${POSTER} 1280w`}
                      sizes="(min-width: 1100px) 1040px, 100vw"
                      alt={t('video.posterAlt')}
                      width={1280}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-on-surface/35 via-transparent to-transparent" />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                      <span className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/40 animate-ping" style={{ animationDuration: '2.2s' }} />
                      <span className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white text-primary shadow-2xl shadow-primary/40 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                        <Play className="w-9 h-9 sm:w-10 sm:h-10 ml-1 fill-current" aria-hidden="true" />
                      </span>
                    </span>
                    <span className="absolute right-4 bottom-4 font-inter text-xs font-bold text-white bg-on-surface/70 backdrop-blur px-2.5 py-1 rounded-full">
                      1:05
                    </span>
                  </button>
                )}
              </div>
            </div>
            <figcaption className="mt-4 text-center font-inter text-sm text-on-surface-variant">
              {t('video.caption')}
            </figcaption>
          </figure>

          {/* Các phần trong video — bấm để tua tới đúng đoạn */}
          <ol
            aria-label={t('video.chaptersLabel')}
            className="mt-8 flex flex-wrap justify-center gap-2.5 list-none"
          >
            {CHAPTERS.map(c => (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={() => playFrom(c.start, true)}
                  className="flex items-center gap-2 font-inter text-[13px] font-semibold text-on-surface bg-surface-container-lowest border border-outline-variant px-3.5 py-2 rounded-full shadow-sm hover:border-primary hover:text-primary hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <time className="text-primary tabular-nums" dateTime={`PT${Math.floor(c.start)}S`}>
                    {formatTime(c.start)}
                  </time>
                  {t(`video.chapters.${c.key}`)}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
