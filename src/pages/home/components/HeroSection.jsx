import React, { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";

const HERO_VIDEO_POSTER = "/videos/extraspace-poster.jpg";

function preferPosterOnly() {
    if (typeof window === "undefined") return true;
    if (navigator.connection?.saveData) return true;
    // На телефонах — постер (ТЗ §1.5 LCP); видео на desktop.
    return window.matchMedia("(max-width: 767px)").matches;
}

export default function HeroSection({ onOpenPromoBooking, onBookClick }) {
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
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-0 pb-8 sm:pb-12 lg:pb-16 relative z-10 flex-1 flex flex-col min-h-0">
                <section className="grid grid-cols-1 grid-rows-[1fr_auto] flex-1 min-h-0 items-center text-center">
                    <div className="flex flex-col items-center justify-start -mt-16 sm:-mt-24 lg:-mt-28">
                        <h1 className="absolute w-px h-px p-0 -m-px overflow-hidden whitespace-nowrap border-0" style={{ clip: 'rect(0, 0, 0, 0)' }}>
                            Аренда боксов и хранение вещей в Алматы
                        </h1>
                        <p className="font-soyuz-grotesk text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight" aria-hidden="true">
                            храните там, где удобно
                        </p>
                        <p className="font-soyuz-grotesk text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6 sm:mb-8" aria-hidden="true">
                            и безопасно
                        </p>
                    </div>
                    <div className="flex flex-col items-center mb-8 sm:mb-12">
                        <button
                            type="button"
                            onClick={onBookClick ?? onOpenPromoBooking}
                            className="flex w-full max-w-[22rem] items-center justify-center gap-2 rounded-full bg-[#31876D] px-6 py-3 text-sm font-medium text-white transition-colors duration-300 hover:bg-[#2a7260] sm:w-auto sm:min-w-[15rem] sm:text-base"
                        >
                            <span>Выбрать склад</span>
                            <ChevronRight size={16} strokeWidth={2.5} />
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
}
