import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const SIZES = {
  "3": {
    key: "3",
    label: "3 м²",
    fitLabel: "Поместится: 8–12 коробок, 2–4 чемодана, велосипед, тумба или комод",
    vacantLabel: "3 м²",
    priceLabel: "18 000 ₸",
    ctaLabel: "Выбрать бокс 3 м²",
    searchSize: "3",
    areas: [3],
    videoSrc: "/videos/individualnoe-hranenie.mp4",
    posterSrc: "/videos/individualnoe-hranenie-poster.jpg",
  },
  "6-7": {
    key: "6-7",
    label: "6–7 м²",
    fitLabel: "Поместится: шкаф, диван, холодильник, стол, коробки",
    vacantLabel: "6–7 м²",
    priceLabel: "36 000 ₸",
    ctaLabel: "Выбрать бокс 6–7 м²",
    searchSize: "6",
    areas: [6, 7],
    videoSrc: "/videos/individualnoe-hranenie.mp4",
    posterSrc: "/videos/individualnoe-hranenie-poster.jpg",
  },
};

function pluralizeBoxes(n, t) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return t("boxfit.box5");
  if (last === 1) return t("boxfit.box1");
  if (last >= 2 && last <= 4) return t("boxfit.box2");
  return t("boxfit.box5");
}

function countVacantBoxes(warehouses, areas) {
  if (!Array.isArray(warehouses) || !areas?.length) return 0;
  let count = 0;
  for (const wh of warehouses) {
    if (!wh || wh.type === "CLOUD") continue;
    const boxes = Array.isArray(wh.storage) ? wh.storage : [];
    for (const box of boxes) {
      if (box?.status !== "VACANT") continue;
      const raw = parseFloat(box.available_volume ?? box.total_volume ?? box.area);
      if (!Number.isFinite(raw)) continue;
      const area = Math.round(raw * 100) / 100;
      if (areas.some((a) => Math.abs(a - area) < 0.15)) count += 1;
    }
  }
  return count;
}

/**
 * «Что поместится в бокс?» — переключатель 3 / 6–7 м² + видео + CTA на схему.
 */
export default function BoxFitSection({ warehouses = [], onSelectSize }) {
  const { t } = useLocale();
  const [activeKey, setActiveKey] = useState("6-7");
  const videoRef = useRef(null);
  const sectionRef = useRef(null);
  const hasAutoPlayedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const active = SIZES[activeKey];
  const fitText = activeKey === "3" ? t("boxfit.fit3") : t("boxfit.fit67");
  const ctaLabel = activeKey === "3" ? t("boxfit.cta3") : t("boxfit.cta67");
  const vacantCount = useMemo(
    () => countVacantBoxes(warehouses, active.areas),
    [warehouses, active.areas]
  );

  const replayVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise?.catch) playPromise.catch(() => {});
  }, []);

  const handlePlayClick = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      const playPromise = video.play();
      if (playPromise?.catch) playPromise.catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasAutoPlayedRef.current) return;
        hasAutoPlayedRef.current = true;
        video.muted = true;
        const playPromise = video.play();
        if (playPromise?.catch) playPromise.catch(() => {});
      },
      { threshold: 0.45 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [activeKey]);

  useEffect(() => {
    hasAutoPlayedRef.current = false;
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
    setIsPlaying(false);
  }, [activeKey]);

  return (
    <section
      ref={sectionRef}
      id="box-fit-section"
      className="w-full bg-white py-12 sm:py-16 lg:py-20"
      aria-labelledby="box-fit-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[32px] bg-[#F5F6F8] p-5 sm:rounded-[40px] sm:p-7 lg:p-8">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="flex flex-col justify-center">
              <h2
                id="box-fit-heading"
                className="font-soyuz-grotesk mb-3 text-3xl font-bold lowercase leading-none text-[#202422] sm:text-4xl md:text-5xl"
              >
                {t("boxfit.title1")}
                <br />
                {t("boxfit.title2")}
              </h2>
              <p className="mb-6 max-w-md text-sm leading-relaxed text-[#5C625F] sm:text-[15px] sm:leading-[23px]">
                {t("boxfit.lead")}
              </p>

              <div
                className="mb-5 inline-flex w-fit rounded-full bg-white p-1 shadow-sm"
                role="tablist"
                aria-label={t("boxfit.tabAria")}
              >
                {Object.values(SIZES).map((size) => {
                  const selected = size.key === activeKey;
                  return (
                    <button
                      key={size.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveKey(size.key)}
                      className={
                        selected
                          ? "rounded-full bg-[#31876D] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                          : "rounded-full px-5 py-2.5 text-sm font-semibold text-[#5C625F] transition-colors hover:text-[#202422]"
                      }
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>

              <p className="mb-3 text-sm leading-relaxed text-[#5C625F]">
                <span className="font-semibold text-[#202422]">{t("boxfit.fits")}</span> {fitText}
              </p>

              <p className="mb-6 flex items-center gap-2.5 text-sm font-medium text-[#31876D]">
                <span className="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden>
                  <span className="absolute inset-0 rounded-full bg-[#31876D]/25" />
                  <span className="relative h-2 w-2 rounded-full bg-[#31876D]" />
                </span>
                <span>
                  {t("boxfit.freeNow")}{" "}
                  <span className="font-semibold">
                    {vacantCount} {pluralizeBoxes(vacantCount, t)} {active.vacantLabel}
                  </span>
                </span>
              </p>

              <div className="mt-auto flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:rounded-full sm:p-1.5 sm:pl-5">
                <div className="min-w-0 flex-1 py-1">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#5C625F]">
                    {t("boxfit.from")}
                  </p>
                  <p className="leading-none">
                    <span className="text-xl font-bold text-[#202422] sm:text-2xl">{active.priceLabel}</span>
                    <span className="ml-1 text-sm font-medium text-[#5C625F]">{t("boxfit.month")}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSize?.(active.searchSize)}
                  className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#31876D] px-6 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:text-base"
                >
                  {ctaLabel}
                </button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-[#E8EAED]">
              <video
                ref={videoRef}
                key={active.videoSrc + active.key}
                src={active.videoSrc}
                poster={active.posterSrc}
                muted
                playsInline
                preload="metadata"
                className="aspect-[4/3] h-full w-full object-cover"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              >
                {t("video.unsupported")}
              </video>

              {!isPlaying && (
                <button
                  type="button"
                  onClick={handlePlayClick}
                  className="absolute inset-0 flex items-center justify-center bg-black/10 transition-opacity hover:bg-black/20"
                  aria-label={t("boxfit.watchVideo")}
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg sm:h-20 sm:w-20">
                    <span
                      className="ml-1 border-y-[10px] border-l-[16px] border-y-transparent border-l-[#31876D]"
                      aria-hidden
                    />
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={replayVideo}
                className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#202422] shadow-md transition hover:bg-white"
                aria-label={t("boxfit.replay")}
              >
                <RefreshCw className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
