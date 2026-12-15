import React, { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const HERO_VIDEO_POSTER = "/videos/extraspace-poster.jpg";

function preferPosterOnly() {
    if (typeof window === "undefined") return true;
    if (navigator.connection?.saveData) return true;
    // На телефонах — постер (ТЗ §1.5 LCP); видео на desktop.
    return window.matchMedia("(max-width: 767px)").matches;
}

export default function HeroSection({ onOpenPromoBooking, onBookClick }) {
    const { t } = useLocale();
    const videoRef = useRef(null);
    const [videoSrc, setVideoSrc] = useState(null);

    useEffect(() => {
        if (preferPosterOnly()) {
            return undefined;
        }

        let cancelled = false;

        const load = () => {
            if (cancelled) return;
            import("@/video/extraspace.mp4")
                .then((mod) => {
                    if (!cancelled) setVideoSrc(mod.default);
                })
                .catch(() => {});
        };

        if (typeof requestIdleCallback === "function") {
            const id = requestIdleCallback(load, { timeout: 1800 });
            return () => {
                cancelled = true;
                cancelIdleCallback(id);
            };
        }

        const t = window.setTimeout(load, 120);
        return () => {
            cancelled = true;
            window.clearTimeout(t);
        };
    }, []);

    useEffect(() => {
        if (!videoSrc) return;
        const el = videoRef.current;
        if (!el) return;
        el.load();
        const p = el.play();
        if (p !== undefined && typeof p.catch === "function") {
            p.catch(() => {});
        }
    }, [videoSrc]);

    return (
        <div
            id="home-hero-section"
            className="flex-1 relative overflow-hidden min-h-[100vh] min-h-[100dvh] flex flex-col"
        >
            {videoSrc ? (
                <video
                    ref={videoRef}
                    src={videoSrc}
                    poster={HERO_VIDEO_POSTER}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover"
                />
            ) : (
                <img
                    src={HERO_VIDEO_POSTER}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    fetchPriority="high"
                />
            )}
            <div className="absolute inset-0 bg-black/60" aria-hidden />
            <div className="container mx-auto relative z-10 flex min-h-0 flex-1 flex-col px-4 pb-8 pt-20 sm:px-6 sm:pb-12 sm:pt-24 lg:px-8 lg:pb-16">
                <section className="flex min-h-0 flex-1 flex-col items-center justify-center text-center">
                    <h1 className="absolute h-px w-px overflow-hidden whitespace-nowrap border-0 p-0" style={{ clip: 'rect(0, 0, 0, 0)', margin: '-1px' }}>
                        {t('hero.h1')}
                    </h1>
                    <p className="font-soyuz-grotesk text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl" aria-hidden="true">
                        {t('hero.line1')}
                    </p>
                    <p className="font-soyuz-grotesk mb-8 text-3xl font-bold leading-tight text-white sm:mb-10 sm:text-4xl md:text-5xl lg:text-6xl" aria-hidden="true">
                        {t('hero.line2')}
                    </p>
                    <button
                        type="button"
                        onClick={onBookClick ?? onOpenPromoBooking}
                        className="flex w-full max-w-[22rem] items-center justify-center gap-2 rounded-full bg-[#31876D] px-6 py-3 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#2a7260] sm:w-auto sm:min-w-[15rem] sm:text-base"
                    >
                        <span>{t('hero.cta')}</span>
                        <ChevronRight size={16} strokeWidth={2.5} />
                    </button>
                </section>
            </div>
        </div>
    );
}
