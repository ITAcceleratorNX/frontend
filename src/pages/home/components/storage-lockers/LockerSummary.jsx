import React from "react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

function formatEndDate(iso, locale) {
  if (!iso) return "—";
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!p) return "—";
  const d = new Date(Number(p[1]), Number(p[2]) - 1, Number(p[3]));
  if (Number.isNaN(d.getTime())) return "—";
  const dateLocale = locale === "kk" ? "kk-KZ" : "ru-RU";
  const s = d.toLocaleDateString(dateLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (locale === "ru" && !/\sг\.?$/.test(s)) return `${s} г.`;
  return s;
}

export default function LockerSummary({
  endDateISO,
  totalPrice,
  priceLine,
  isPriceLoading = false,
}) {
  const { locale, t } = useLocale();
  const endLabel = formatEndDate(endDateISO, locale);

  return (
    <div className="rounded-[20px] border-2 border-dashed border-[#D9DEDB] bg-transparent p-4 sm:p-5">
      <h3 className="mb-3 text-lg font-bold text-[#202422]">{t("booking.summary")}</h3>

      {isPriceLoading ? (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="animate-spin h-4 w-4 border-2 border-t-[#273655] border-b-[#273655] rounded-full" />
          {t("booking.calculating")}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-3 border-b border-[#E3E8E5] pb-3 text-sm">
            <span className="text-[#5C625F]">{t("booking.pay")}</span>
            <span className="font-bold tabular-nums text-[#202422]">
              {totalPrice != null && Number.isFinite(Number(totalPrice))
                ? `${Number(totalPrice).toLocaleString("ru-RU")} ₸`
                : "—"}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-[#202422]">{t("booking.locker.end").replace(/:\s*$/, "")}</span>
            <span className="text-right text-sm font-bold text-[#202422] sm:text-base">{endLabel}</span>
          </div>
          {priceLine && <p className="text-xs text-[#5C625F]">{priceLine}</p>}
        </div>
      )}
    </div>
  );
}