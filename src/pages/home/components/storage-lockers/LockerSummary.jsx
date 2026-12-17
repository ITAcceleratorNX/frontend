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
      <h3 className="text-lg font-bold text-[#373737] mb-4">{t("booking.summary")}</h3>

      {isPriceLoading ? (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="animate-spin h-4 w-4 border-2 border-t-[#273655] border-b-[#273655] rounded-full" />
          {t("booking.calculating")}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="text-lg font-bold text-[#273655] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="shrink-0">{t("booking.pay")}:</span>
              <span className="inline-flex items-center gap-1 shrink-0">
                {totalPrice != null && Number.isFinite(Number(totalPrice)) ? (
                  <>
                    <span className="text-2xl tabular-nums">
                      {Number(totalPrice).toLocaleString("ru-RU")}
                    </span>
                    <span className="text-2xl leading-none">₸</span>
                  </>
                ) : (
                  <span className="text-2xl">—</span>
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-sm text-[#5C625F] sm:flex-row sm:items-center sm:justify-between sm:gap-4 pt-1 border-t border-gray-200">
            <span>
              <span className="font-medium text-[#273655]">{t("booking.locker.end")}</span> {endLabel}
            </span>
            {priceLine && (
              <span className="font-medium text-[#273655] sm:text-right">{priceLine}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}