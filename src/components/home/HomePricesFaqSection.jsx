import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import FAQAccordion from '@/pages/lp/components/FAQAccordion.jsx';
import { useLocale } from '@/shared/context/LocaleContext.jsx';
import PromoPriceBlock from '@/shared/promo/PromoPriceBlock.jsx';

/**
 * Цены + FAQ на главной (ТЗ §6): центрированный H2 и таблица, ссылки только в таблице.
 */
export default function HomePricesFaqSection() {
  const { t, c } = useLocale();
  const priceRows = c('homePriceSummary') ?? [];
  const faqItems = c('homeFaq') ?? [];

  return (
    <>
      <section id="ceny-hraneniya" className="w-full bg-white py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <header className="mb-8 text-center lg:mb-10">
              <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
                {t('prices.title')}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#5C625F] sm:text-base">
                {t('prices.lead')}
              </p>
            </header>
            <div className="overflow-hidden rounded-[24px] border border-[#E3E8E5] bg-white">
              <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6 bg-[#F4F7F5] px-6 py-3.5 text-[13px] font-semibold uppercase tracking-wide text-[#5C625F] sm:grid">
                <div>{t('prices.format')}</div>
                <div className="text-right">{t('prices.price')}</div>
              </div>
              <ul className="divide-y divide-[#EDF0EE]">
                {priceRows.map((row) => (
                  <li key={row.href}>
                    <Link
                      to={row.href}
                      className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-[#F7FAF9] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-6 sm:px-6 sm:py-5"
                    >
                      <span className="text-[15px] font-semibold text-[#31876D] sm:text-base">
                        {row.format}
                      </span>
                      <span className="row-span-2 inline-flex h-9 w-9 items-center justify-center self-center rounded-full bg-[#EEF5F2] text-[#31876D] transition-transform group-hover:translate-x-0.5 sm:hidden">
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="flex items-center gap-3 text-[14px] leading-snug text-[#202422] sm:justify-end sm:text-right sm:text-[15px]">
                        <span className="min-w-0">{row.price}</span>
                        <ArrowRight
                          className="hidden h-4 w-4 shrink-0 text-[#9AA39F] transition-transform group-hover:translate-x-0.5 group-hover:text-[#31876D] sm:block"
                          aria-hidden
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <PromoPriceBlock className="mt-4" />
          </div>
        </div>
      </section>

      <FAQAccordion
        items={faqItems}
        title={t('faq.title')}
        subtitle={t('faq.home.subtitle')}
      />
    </>
  );
}