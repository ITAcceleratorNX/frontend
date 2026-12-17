import React, { useMemo } from "react";

import { getCloudTierRows, resolveCloudTier } from "@/shared/config/cloudPricing.js";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

/**
 * Тарифы облака — Figma: 5 карточек в ряд, активная с обводкой #31876D.
 */
export default function CloudPriceTiers({ tierPrices, currentVolume = 0 }) {
  const { t, c } = useLocale();
  const rows = useMemo(() => getCloudTierRows(tierPrices), [tierPrices]);
  const tierCopy = useMemo(() => c("cloudPriceTiers") ?? [], [c]);
  const activeType = currentVolume > 0 ? resolveCloudTier(currentVolume).priceType : null;

  return (
    <div className="rounded-[24px] bg-[#F5F7F6] p-4 sm:rounded-none sm:bg-transparent sm:p-0">
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-base font-bold text-[#202422] sm:text-lg">{t("booking.cloud.tierTitle")}</h3>
        <p className="text-sm text-[#6B6B6B]">{t("booking.cloud.tierLead")}</p>
      </div>

      <dl className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:grid-cols-5">
        {rows.map((row, index) => {
          const active = row.priceType === activeType;
          const copyRow = tierCopy[index];
          return (
            <div
              key={row.priceType}
              className={`flex flex-col items-center justify-center rounded-2xl bg-white px-1.5 py-3 text-center sm:px-2.5 sm:py-3.5 ${
                active ? "ring-2 ring-[#31876D]" : "border border-[#E6EAE8]"
              }`}
            >
              <dt className="text-[10px] font-medium uppercase tracking-wide text-[#8A918E]">
                {copyRow?.volume ?? row.label}
              </dt>
              <dd className="mt-1 whitespace-nowrap text-[15px] font-bold text-[#31876D] sm:text-lg">
                {row.priceLabel}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}