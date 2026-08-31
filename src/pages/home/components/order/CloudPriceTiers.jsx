import React, { useMemo } from "react";

import { getCloudTierRows, resolveCloudTier } from "@/shared/config/cloudPricing.js";

/**
 * Компактная сетка «цена за 1 м³ в месяц» над калькулятором облачного хранения:
 * клиент видит стоимость куба до расчёта. Активный диапазон подсвечивается,
 * когда объём уже посчитан.
 */
export default function CloudPriceTiers({ tierPrices, currentVolume = 0 }) {
  const rows = useMemo(() => getCloudTierRows(tierPrices), [tierPrices]);
  const activeType = currentVolume > 0 ? resolveCloudTier(currentVolume).priceType : null;

  return (
    <div className="mb-6 rounded-3xl border border-[#e5e9ed] bg-[#F7FAF9] p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-base font-bold text-[#273655] sm:text-lg">Цена за 1 м³ в месяц</h3>
        <p className="text-sm text-[#6B6B6B]">Чем больше объём — тем дешевле куб</p>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.priceType}
            className={`flex flex-col items-center gap-1 rounded-2xl px-4 py-4 text-center transition-colors ${
              row.priceType === activeType
                ? "bg-white ring-2 ring-[#31876D]"
                : "bg-white shadow-sm"
            }`}
          >
            <dt className="text-xs uppercase tracking-wide text-[#6B6B6B]">{row.label}</dt>
            <dd className="text-xl font-bold text-[#31876D] sm:text-2xl">{row.priceLabel}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
