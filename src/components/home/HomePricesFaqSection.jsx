import React from 'react';
import { Link } from 'react-router-dom';
import FAQAccordion from '@/pages/lp/components/FAQAccordion.jsx';
import { useLocale } from '@/shared/context/LocaleContext.jsx';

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
          <header className="mx-auto mb-8 max-w-3xl text-center">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
              {t('prices.title')}
            </h2>
            <p className="mt-3 text-sm text-[#5C625F] sm:text-base">
              {t('prices.lead')}
            </p>
          </header>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#e5e9ed]">
            <div className="grid grid-cols-2 bg-[#F7FAF9] text-sm font-semibold text-[#273655]">
              <div className="p-4">{t('prices.format')}</div>
              <div className="p-4">{t('prices.price')}</div>
            </div>
            {priceRows.map((row) => (
              <div
                key={row.href}
                className="grid grid-cols-2 border-t border-[#e5e9ed] text-sm text-[#374151]"
              >
                <div className="p-4 font-medium">
                  <Link to={row.href} className="text-[#31876D] hover:underline">
                    {row.format}
                  </Link>
                </div>
                <div className="p-4">{row.price}</div>
              </div>
            ))}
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