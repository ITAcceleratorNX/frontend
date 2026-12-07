import React from 'react';
import { Link } from 'react-router-dom';
import FAQAccordion from '@/pages/lp/components/FAQAccordion.jsx';
import {
  HOME_PRICE_SUMMARY,
  HOME_FAQ,
} from '@/shared/seo/siteContent.js';

/**
 * Цены + FAQ на главной (ТЗ §2 extraspace.kz/).
 * Без вопроса про доставку — ждём уточнения Extra Space.
 */
export default function HomePricesFaqSection() {
  return (
    <>
      <section id="ceny-hraneniya" className="w-full bg-white py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-soyuz-grotesk mb-3 text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
            Цены на хранение вещей в Алматы
          </h2>
          <p className="mb-6 max-w-2xl text-sm text-[#5C625F]">
            Краткие тарифы Extra Space. Подробности и бронь — на страницах форматов.
          </p>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#e5e9ed]">
            <div className="grid grid-cols-2 bg-[#F7FAF9] text-sm font-semibold text-[#273655]">
              <div className="p-4">Формат</div>
              <div className="p-4">Цена</div>
            </div>
            {HOME_PRICE_SUMMARY.map((row) => (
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
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link to="/individual-storage" className="font-semibold text-[#31876D] hover:underline">
              Индивидуальное хранение
            </Link>
            <Link to="/cloud-storage" className="font-semibold text-[#31876D] hover:underline">
              Облачное хранение
            </Link>
            <Link to="/storage-room" className="font-semibold text-[#31876D] hover:underline">
              Камера хранения
            </Link>
          </div>
        </div>
      </section>

      <FAQAccordion
        items={HOME_FAQ}
        title="Частые вопросы"
        subtitle="Цены, адрес склада и условия Extra Space в Алматы."
      />
    </>
  );
}
