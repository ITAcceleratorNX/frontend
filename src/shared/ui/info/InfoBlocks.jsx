import React from 'react';
import { MapPin } from 'lucide-react';

/**
 * Общие блоки информационных и SEO-страниц (ТЗ «Визуальная доработка
 * информационных страниц», Figma «Об аренде склада» 100-782).
 * Сетка: контент 1296 px (поля 72 px на 1440), отступ между блоками 96 / 56 px.
 */

export const INFO_PAGE_BG = 'bg-[#FAFAF9]';

export function InfoContainer({ className = '', children }) {
  return (
    <div className={`mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-[72px] ${className}`}>
      {children}
    </div>
  );
}

/** Секция с вертикальным ритмом макета: 56 px между блоками на Mobile, 96 px на Desktop. */
export function InfoSection({ id, className = '', containerClassName = '', children }) {
  return (
    <section id={id} className={`w-full py-7 lg:py-12 ${className}`}>
      <InfoContainer className={containerClassName}>{children}</InfoContainer>
    </section>
  );
}

/** Heading/H2 и Heading/Mobile H2 — все заголовки разделов одного размера. */
export const INFO_H2_CLASS =
  'font-soyuz-grotesk text-[32px] font-bold lowercase leading-[1.05] text-[#202422] sm:text-[40px] lg:text-[48px]';

const BRAND_RE = /(Extra\s?Space)/;

/** Заголовки в нижнем регистре, но название бренда — как пишется. */
function keepBrandCase(children) {
  if (typeof children !== 'string' || !BRAND_RE.test(children)) return children;
  return children.split(BRAND_RE).map((part, index) =>
    BRAND_RE.test(part) ? (
      <span key={index} className="normal-case">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function InfoH2({ as: Tag = 'h2', className = '', children, ...rest }) {
  return (
    <Tag className={`${INFO_H2_CLASS} ${className}`} {...rest}>
      {keepBrandCase(children)}
    </Tag>
  );
}

export const INFO_LEAD_CLASS = 'text-[15px] leading-relaxed text-[#5C625F] sm:text-base';

export const INFO_BTN_PRIMARY =
  'inline-flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#31876D] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#2a7260] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2 sm:h-[54px]';

export const INFO_BTN_OUTLINE_LIGHT =
  'inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-white/70 bg-transparent px-7 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 hover:!transform-none hover:!shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-[54px]';

export const INFO_BTN_OUTLINE =
  'inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-[#31876D] bg-white px-7 text-[15px] font-semibold text-[#31876D] transition-colors hover:bg-[#EEF5F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2 sm:h-[54px]';

/**
 * Первый экран макета: фото в скруглённой карточке с тёмным градиентом,
 * текст и CTA слева. `variant="split"` — для вырезанных предметных фото на светлом фоне.
 */
export function InfoHero({
  badge,
  title,
  subtitle,
  note,
  image,
  imageAlt = '',
  imagePosition = 'center',
  variant = 'photo',
  badgeIcon: BadgeIcon = MapPin,
  children,
}) {
  if (variant === 'split') {
    return (
      <section className="w-full px-2 pt-2 sm:px-4 sm:pt-4">
        <div className="mx-auto grid max-w-[1408px] items-center gap-6 overflow-hidden rounded-[24px] bg-[#EEF5F2] px-5 py-10 sm:rounded-[32px] sm:px-10 lg:min-h-[520px] lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-14 lg:py-16">
          <div className="max-w-[640px]">
            {badge ? (
              <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-[#202422]">
                {BadgeIcon ? <BadgeIcon className="h-4 w-4 text-[#31876D]" aria-hidden /> : null}
                {badge}
              </span>
            ) : null}
            <h1 className="font-soyuz-grotesk text-[40px] font-bold lowercase leading-[1.02] text-[#202422] sm:text-[52px] lg:text-[64px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-5 max-w-[560px] text-base leading-relaxed text-[#3F4643] sm:text-lg">
                {subtitle}
              </p>
            ) : null}
            {note ? (
              <p className="mt-3 max-w-[560px] text-[15px] font-semibold leading-relaxed text-[#202422]">
                {note}
              </p>
            ) : null}
            {children ? <div className="mt-8 flex flex-col gap-3 sm:flex-row">{children}</div> : null}
          </div>
          {image ? (
            <div className="flex items-center justify-center">
              <img
                src={image}
                alt={imageAlt}
                className="h-auto w-full max-w-[200px] mix-blend-multiply sm:max-w-[300px] lg:max-w-[360px]"
                loading="eager"
                decoding="async"
              />
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="relative isolate mx-auto flex min-h-[520px] max-w-[1408px] overflow-hidden rounded-[24px] sm:rounded-[32px] lg:min-h-[580px]">
        <img
          src={image}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: imagePosition }}
          width={1920}
          height={1280}
          loading="eager"
          decoding="async"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0F1F1A]/90 via-[#0F1F1A]/55 to-[#0F1F1A]/15 lg:bg-gradient-to-r lg:from-[#0F1F1A]/90 lg:via-[#0F1F1A]/50 lg:to-[#0F1F1A]/5"
          aria-hidden
        />
        <div className="relative z-10 flex w-full flex-col justify-end px-5 pb-8 pt-24 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14">
          <div className="max-w-[640px] text-white">
            {badge ? (
              <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-2 text-[13px] font-semibold text-white backdrop-blur">
                {BadgeIcon ? <BadgeIcon className="h-4 w-4 text-[#9ED5C4]" aria-hidden /> : null}
                {badge}
              </span>
            ) : null}
            <h1 className="font-soyuz-grotesk text-[40px] font-bold lowercase leading-[1.02] sm:text-[52px] lg:text-[64px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-4 max-w-[560px] text-base leading-relaxed text-white/90 sm:text-lg">
                {subtitle}
              </p>
            ) : null}
            {note ? (
              <p className="mt-3 max-w-[560px] text-[15px] font-semibold leading-relaxed text-white">
                {note}
              </p>
            ) : null}
            {children ? <div className="mt-7 flex flex-col gap-3 sm:flex-row">{children}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Карточки с иконками из прежних макетов (преимущества, условия). */
export function InfoFeatureCards({ items = [], columns = 4 }) {
  const cols =
    columns === 3
      ? 'sm:grid-cols-2 lg:grid-cols-3'
      : columns === 2
        ? 'sm:grid-cols-2'
        : 'sm:grid-cols-2 lg:grid-cols-4';
  return (
    <ul className={`grid grid-cols-1 gap-4 ${cols}`}>
      {items.map((item) => (
        <li
          key={item.title}
          className="flex h-full flex-col gap-4 rounded-[24px] border border-[#E7ECE9] bg-white p-6"
        >
          {item.Icon ? (
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF5F2] text-[#31876D]">
              <item.Icon size={22} aria-hidden />
            </span>
          ) : null}
          <div>
            <h3 className="text-[17px] font-bold leading-snug text-[#202422]">{item.title}</h3>
            {item.text ? (
              <p className="mt-2 text-[14px] leading-relaxed text-[#5C625F]">{item.text}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Последовательные шаги: номер в круге и соединительная линия на Desktop. */
export function InfoSteps({ items = [] }) {
  const cols = items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  return (
    <ol className={`relative grid grid-cols-1 gap-4 sm:grid-cols-2 ${cols}`}>
      {items.map((item, index) => (
        <li
          key={item.title ?? item}
          className="relative flex h-full flex-col gap-4 rounded-[24px] bg-white p-6 ring-1 ring-[#E7ECE9]"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#31876D] font-soyuz-grotesk text-lg font-bold text-white">
              {item.num ?? index + 1}
            </span>
            {index < items.length - 1 ? (
              <span className="hidden h-px flex-1 bg-[#CFE3DB] lg:block" aria-hidden />
            ) : null}
          </div>
          {item.title ? (
            <div>
              <h3 className="text-[17px] font-bold leading-snug text-[#202422]">{item.title}</h3>
              {item.text ? (
                <p className="mt-2 text-[14px] leading-relaxed text-[#5C625F]">{item.text}</p>
              ) : null}
            </div>
          ) : (
            <p className="text-[15px] leading-relaxed text-[#202422]">{item}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Шапка раздела: H2 слева, пояснение справа/снизу. */
export function InfoSectionHeader({ title, lead, className = '' }) {
  return (
    <header
      className={`mb-8 grid gap-4 lg:mb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-12 ${className}`}
    >
      <InfoH2>{title}</InfoH2>
      {lead ? <p className={`${INFO_LEAD_CLASS} max-w-[620px]`}>{lead}</p> : null}
    </header>
  );
}
