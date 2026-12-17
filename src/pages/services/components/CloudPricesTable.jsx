import React, { useMemo } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext.jsx';

/**
 * «Цены облачного хранения» — таблица по ТЗ-макету Figma (152:2567):
 * между каруселью «Что можно хранить» и калькулятором габаритов.
 */
export default function CloudPricesTable() {
  const { t, c } = useLocale();
  const rows = useMemo(() => c('cloudPriceTiers') ?? [], [c]);

  return (
    <section id="ceny-oblako" className="mb-10 lg:mb-14">
      <header className="mx-auto mb-8 max-w-4xl text-center">
        <h2 className="text-[28px] font-bold lowercase leading-tight text-[#202422] sm:text-4xl lg:text-[44px]">
          {t('service.cloudPrices')}
        </h2>
        <p className="mt-3 text-sm text-[#5C625F] sm:text-base">{c('cloudPriceExample')}</p>
      </header>
      <div className="mx-auto max-w-[800px] overflow-hidden rounded-[20px] border border-[#E6EAE8] bg-white">
        <div className="grid grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] bg-[#E3F0EB] text-sm font-semibold text-[#202422]">
          <div className="px-4 py-3.5 sm:px-6">{t('prices.volume')}</div>
          <div className="px-4 py-3.5 sm:px-6">{t('prices.price')}</div>
        </div>
        {rows.map((row) => (
          <div
            key={row.volume}
            className="grid grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] border-t border-[#E6EAE8] text-sm text-[#202422] sm:text-base"
          >
            <div className="px-4 py-3.5 font-bold sm:px-6">{row.volume}</div>
            <div className="px-4 py-3.5 sm:px-6">{row.price}</div>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-[800px] text-center text-sm text-[#5C625F]">{c('cloudWarehouseNote')}</p>
    </section>
  );
}
