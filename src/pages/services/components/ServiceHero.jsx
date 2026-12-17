import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Play } from 'lucide-react';

/**
 * Compact top block: title + short description + CTA, with explanation video next to it.
 * No big hero-image, no dark gradient — the new pages live on the main site.
 *
 * Video is lazy-loaded on first scroll into view (IntersectionObserver), shows poster
 * with a play button until the user clicks (no autoplay to avoid distracting LCP).
 */
export default function ServiceHero({
  badge,
  title,
  description,
  ctaLabel = 'Рассчитать стоимость',
  background = 'bg-[#FAFAF9]',
  onCtaClick,
  videoSrc,
  videoPoster,
  videoTitle,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handlePlay = () => {
    setIsPlaying(true);
    const el = videoRef.current;
    if (!el) return;
    el.load();
    const p = el.play();
    if (p !== undefined && typeof p.catch === 'function') p.catch(() => {});
  };

  return (
    <section className={`w-full ${background}`}>
      <div className="mx-auto w-full max-w-[1248px] px-4 pb-6 pt-10 sm:px-6 sm:pt-14 lg:pb-12 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            {badge && (
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#E3F0EB] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#1F5E4B]">
                {badge}
              </span>
            )}
            <h1 className="font-soyuz-grotesk text-[32px] font-bold leading-[1.05] text-[#202422] sm:text-[44px] lg:text-[52px] lg:max-w-[520px]">
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#5C625F] sm:text-base">
              {description}
            </p>
            {onCtaClick && (
              <button
                type="button"
                onClick={onCtaClick}
                className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#31876D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2a7260] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2 sm:h-14 sm:px-8 sm:text-base"
              >
                {ctaLabel}
                <ChevronRight size={16} aria-hidden />
              </button>
            )}
          </div>

          {videoSrc ? (
            <div ref={containerRef}>
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-black">
                <video
                  ref={videoRef}
                  poster={videoPoster}
                  controls={isPlaying}
                  playsInline
                  preload="metadata"
                  title={videoTitle ?? title}
                  className="absolute inset-0 h-full w-full object-cover"
                >
                  {isVisible && isPlaying ? (
                    <source src={videoSrc} type="video/mp4" />
                  ) : null}
                  Ваш браузер не поддерживает воспроизведение видео.
                </video>
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={handlePlay}
                    aria-label="Воспроизвести видео"
                    className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors hover:bg-black/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 shadow-lg transition-transform hover:scale-105 sm:h-20 sm:w-20">
                      <Play size={28} className="ml-1 text-[#31876D]" fill="currentColor" />
                    </span>
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
