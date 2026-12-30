import React from 'react';
import { useLocale } from '../context/LocaleContext.jsx';
import { LP_EVENTS } from '../lib/analytics.js';
import { INFO_BTN_PRIMARY } from '../ui/info/InfoBlocks.jsx';
import { FIRST_MONTH_PROMO_ENABLED, PROMO_PRICE_TEXT } from './firstMonthPromo.js';
import { markPromoLead, trackPromoEvent } from './promoLead.js';
import { useGoToPromoForm } from './useGoToPromoForm.js';

/** «27 000 ₸» не разрывается переносом строки. */
const keepPricesTogether = (text) => text.replace(/(\d) (?=\d|₸)/g, '$1\u00a0');

/** Текст об акции и кнопка «Получить скидку» рядом с ценами на боксы. */
export default function PromoPriceBlock({ className = '', stacked = false }) {
  const { t, locale } = useLocale();
  const goToPromoForm = useGoToPromoForm();

  if (!FIRST_MONTH_PROMO_ENABLED) return null;

  const handleClick = () => {
    trackPromoEvent(LP_EVENTS.PROMO_BLOCK_CLICK);
    markPromoLead();
    goToPromoForm();
  };

  return (
    <div
      className={`flex flex-col items-start gap-4 rounded-[24px] bg-[#E3F0EB] p-5 text-left sm:p-6 ${
        stacked ? '' : 'sm:flex-row sm:items-center sm:justify-between sm:gap-6'
      } ${className}`}
    >
      <p className="text-[15px] leading-relaxed text-[#202422]">
        {keepPricesTogether(PROMO_PRICE_TEXT[locale] ?? PROMO_PRICE_TEXT.ru)}
      </p>
      <button type="button" onClick={handleClick} className={`${INFO_BTN_PRIMARY} w-full shrink-0 sm:w-auto`}>
        {t('promo.cta')}
      </button>
    </div>
  );
}
