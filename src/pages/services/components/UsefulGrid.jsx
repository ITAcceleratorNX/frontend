import React from 'react';

/**
 * Generic 2-4 column card grid for "use cases", "what you can store", "how it works".
 * Pass `items: [{ Icon?, title, text, num? }]`.
 * Spacing: 56px mobile / 96px desktop (ТЗ §15).
 */
export default function UsefulGrid({
  id,
  title,
  subtitle,
  items = [],
  columns = 4,
  background = 'bg-[#F7FAF9]',
  ordered = false,
  showIconWithStep = false,
  iconOnly = false,
}) {
  const Tag = ordered ? 'ol' : 'ul';
  const colsClass =
    columns === 3
      ? 'sm:grid-cols-2 lg:grid-cols-3'
      : columns === 2
      ? 'sm:grid-cols-2'
      : 'sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section id={id} className={`w-full ${background} py-14 lg:py-[72px]`}>
      <div className="mx-auto w-full max-w-[1248px] px-4 sm:px-6">
        <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
          <h2 className="font-soyuz-grotesk text-[28px] font-bold leading-tight text-[#202422] sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-4 text-sm leading-relaxed text-[#5C625F] sm:text-base">{subtitle}</p>
          )}
        </header>

        <Tag className={`grid gap-4 grid-cols-1 ${colsClass}`}>
          {items.map((item) => (
            <li
              key={item.title}
              className={`flex flex-col gap-3 rounded-[24px] border border-[#E6EAE8] bg-white p-6 ${
                iconOnly ? 'items-center text-center' : ''
              }`}
            >
              {item.num || item.Icon ? (
                <div className={`flex items-center gap-3 ${iconOnly ? 'justify-center' : ''}`}>
                  {item.num ? (
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#2F7F67] text-sm font-semibold text-white">
                      {item.num}
                    </span>
                  ) : null}
                  {item.Icon && (!item.num || showIconWithStep) ? (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E3F0EB] text-[#2F7F67]">
                      <item.Icon size={22} aria-hidden />
                    </div>
                  ) : null}
                </div>
              ) : null}
              <h3 className="text-base font-bold text-[#202422]">{item.title}</h3>
              {item.text && (
                <p className="text-sm leading-relaxed text-[#5C625F]">{item.text}</p>
              )}
            </li>
          ))}
        </Tag>
      </div>
    </section>
  );
}
