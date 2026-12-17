import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";
import { formatMessage } from "@/shared/i18n/formatMessage.js";

/**
 * Информационная карусель «Что можно хранить в облачном хранении».
 *
 * Карточки берут название, изображение и объём из существующих тарифов, но
 * НЕ являются тарифами для оформления: они не кликабельны, не показывают цену
 * и не влияют на калькулятор (см. `shared/config/cloudBooking.js`).
 *
 * Листается автоматически раз в 6 секунд, вручную — стрелками на desktop
 * и свайпом на mobile; после ручного перелистывания автопрокрутка продолжается.
 */

const AUTOPLAY_INTERVAL_MS = 6000;
const TRANSITION_MS = 700;
const SWIPE_THRESHOLD_PX = 40;

/** Сколько карточек помещается по ширине экрана */
function getPerView(width) {
  if (width < 640) return 1;
  if (width < 1024) return 2;
  if (width < 1280) return 3;
  return 4;
}

/** 0.25 → «0,25 м³», 9 → «9 м³» */
function formatVolume(volume) {
  const value = Number(volume);
  if (!Number.isFinite(value) || value <= 0) return null;
  return `${value.toLocaleString("ru-RU", { maximumFractionDigits: 2 })} м³`;
}

export default function CloudStorageExamples({ tariffs = [], title, subtitle }) {
  const { t, c } = useLocale();
  const resolvedTitle = title ?? t("cloud.examples.title");
  const resolvedSubtitle = subtitle ?? c("volumeExamplesLead") ?? "";

  const items = useMemo(
    () =>
      tariffs.map((tariff) => ({
        id: tariff.id,
        name: tariff.name,
        image: tariff.image,
        volumeLabel: formatVolume(tariff.baseVolume ?? tariff.maxVolume),
      })),
    [tariffs]
  );

  const total = items.length;

  const [perView, setPerView] = useState(() =>
    typeof window === "undefined" ? 1 : getPerView(window.innerWidth)
  );
  const [index, setIndex] = useState(0);
  const [isAnimated, setIsAnimated] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  // Меняется при ручном листании — перезапускает таймер автопрокрутки
  const [autoplayNonce, setAutoplayNonce] = useState(0);
  const touchStartRef = useRef(null);

  const canScroll = total > perView;
  const transitionMs = prefersReducedMotion ? 0 : TRANSITION_MS;

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleResize = () => setPerView(getPerView(window.innerWidth));
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = (event) => setPrefersReducedMotion(event.matches);
    update(query);
    if (query.addEventListener) {
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }
    query.addListener(update);
    return () => query.removeListener(update);
  }, []);

  /** Листает на `delta` карточек; игнорируется во время «бесшовного» возврата */
  const step = useCallback(
    (delta) => {
      if (!canScroll) return;
      setIndex((prev) => (prev < 0 || prev >= total ? prev : prev + delta));
    },
    [canScroll, total]
  );

  const handleManualStep = useCallback(
    (delta) => {
      step(delta);
      setAutoplayNonce((nonce) => nonce + 1);
    },
    [step]
  );

  const handleDotClick = useCallback(
    (target) => {
      if (!canScroll) return;
      setIndex((prev) => (prev < 0 || prev >= total ? prev : target));
      setAutoplayNonce((nonce) => nonce + 1);
    },
    [canScroll, total]
  );

  // Автопрокрутка: плавно, раз в 6 секунд, продолжается после ручного листания
  useEffect(() => {
    if (!canScroll || isHovered || prefersReducedMotion) return undefined;
    const timer = setInterval(() => step(1), AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [canScroll, isHovered, prefersReducedMotion, step, autoplayNonce]);

  // Бесшовный переход через край: дождаться анимации и без неё вернуться в диапазон
  useEffect(() => {
    if (total === 0) return undefined;
    if (index >= total || index < 0) {
      const timer = setTimeout(() => {
        setIsAnimated(false);
        setIndex((prev) => ((prev % total) + total) % total);
      }, transitionMs);
      return () => clearTimeout(timer);
    }
    if (!isAnimated) {
      // Двойной rAF: возврат в диапазон должен успеть отрисоваться без анимации,
      // иначе перескок «проигрался» бы обратной прокруткой
      let innerFrame = 0;
      const outerFrame = requestAnimationFrame(() => {
        innerFrame = requestAnimationFrame(() => setIsAnimated(true));
      });
      return () => {
        cancelAnimationFrame(outerFrame);
        cancelAnimationFrame(innerFrame);
      };
    }
    return undefined;
  }, [index, total, isAnimated, transitionMs]);

  const handleTouchStart = useCallback((event) => {
    // Тап на тач-устройстве может оставить «залипший» hover — автопрокрутка не должна вставать
    setIsHovered(false);
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (event) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      setIsHovered(false);
      if (!start) return;
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;
      // Вертикальный жест — это скролл страницы, а не свайп карусели
      if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      handleManualStep(deltaX < 0 ? 1 : -1);
    },
    [handleManualStep]
  );

  if (total === 0) return null;

  // Три копии подряд: позволяет листать по кругу в обе стороны без «прыжка»
  const slides = canScroll ? [...items, ...items, ...items] : items;
  const position = canScroll ? total + index : 0;
  const slideWidthPercent = 100 / slides.length;
  const activeDot = ((index % total) + total) % total;

  return (
    <section
      className="mb-10 sm:rounded-[24px] sm:bg-white sm:p-8"
      aria-roledescription="карусель"
      aria-label={resolvedTitle}
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-soyuz-grotesk text-2xl font-bold lowercase leading-tight text-[#202422] md:text-[28px]">
            {resolvedTitle}
          </h2>
          {resolvedSubtitle && (
            <p className="mt-2 max-w-xl text-sm text-[#5C625F]">{resolvedSubtitle}</p>
          )}
        </div>

        {canScroll && (
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => handleManualStep(-1)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#31876D] bg-transparent text-[#31876D] transition-colors hover:!translate-y-0 hover:!shadow-none hover:bg-[#31876D]/10"
              aria-label={t("cloud.examples.prev")}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M12 8H4M4 8L8 4M4 8L8 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleManualStep(1)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#31876D] bg-transparent text-[#31876D] transition-colors hover:!translate-y-0 hover:!shadow-none hover:bg-[#31876D]/10"
              aria-label={t("cloud.examples.next")}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M4 8H12M12 8L8 4M12 8L8 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div
        className="overflow-hidden"
        style={{ touchAction: "pan-y" }}
        onPointerEnter={(event) => {
          // Пауза только под настоящей мышью: на тач-устройствах hover «залипает»
          if (event.pointerType === "mouse") setIsHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setIsHovered(false);
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
      >
        <div
          className="flex ease-out"
          style={{
            width: `${(slides.length / perView) * 100}%`,
            transform: `translateX(-${position * slideWidthPercent}%)`,
            transitionProperty: "transform",
            transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
            transitionDuration: `${isAnimated ? transitionMs : 0}ms`,
          }}
        >
          {slides.map((item, slideIndex) => (
            <div
              key={`${item.id}-${slideIndex}`}
              className="shrink-0 px-2"
              style={{ width: `${slideWidthPercent}%` }}
              aria-hidden={
                canScroll && (slideIndex < total || slideIndex >= total * 2) ? "true" : undefined
              }
            >
              <article className="flex h-full select-none flex-col items-center rounded-[24px] bg-[#4CA286] p-4 md:p-6">
                <div className="mb-4 flex h-32 w-full items-center justify-center md:h-40">
                  <img
                    src={item.image}
                    alt={item.name}
                    draggable="false"
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <p className="text-center text-sm font-medium leading-tight text-white/90 md:text-base">
                  {item.name}
                </p>
                {item.volumeLabel && (
                  <p className="mt-3 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">
                    {item.volumeLabel}
                  </p>
                )}
              </article>
            </div>
          ))}
        </div>
      </div>

      {canScroll && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {items.map((item, dotIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleDotClick(dotIndex)}
              aria-label={formatMessage(t("cloud.examples.show"), { name: item.name })}
              aria-current={dotIndex === activeDot ? "true" : undefined}
              className={`h-2 rounded-full transition-all ${
                dotIndex === activeDot ? "w-6 bg-[#31876D]" : "w-2 bg-[#31876D]/30 hover:bg-[#31876D]/50"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
