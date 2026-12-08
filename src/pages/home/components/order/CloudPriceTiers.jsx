import React, { useMemo } from "react";

import { getCloudTierRows, resolveCloudTier } from "@/shared/config/cloudPricing.js";

/**
 * Тарифы облака — Figma: 5 карточек в ряд, активная с обводкой #31876D.
 */
export default function CloudPriceTiers({ tierPrices, currentVolume = 0 }) {
  const rows = useMemo(() => getCloudTierRows(tierPrices), [tierPrices]);
  const activeType = currentVolume > 0 ? resolveCloudTier(currentVolume).priceType : null;

  return (
    <div>
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-base font-bold text-[#202422] sm:text-lg">Цена за 1 м³ в месяц</h3>
        <p className="text-sm text-[#6B6B6B]">Чем больше объём — тем дешевле куб</p>
      </div>

      <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {rows.map((row) => {
          const active = row.priceType === activeType;
          return (
            <div
              key={row.priceType}
              className={`flex flex-col items-center justify-center rounded-2xl bg-white px-2.5 py-3.5 text-center ${
                active ? "ring-2 ring-[#31876D]" : "border border-[#E6EAE8]"
              }`}
            >
              <dt className="text-[10px] font-medium uppercase tracking-wide text-[#8A918E]">
                {row.label}
              </dt>
              <dd className="mt-1 text-base font-bold text-[#31876D] sm:text-lg">
                {row.priceLabel}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
