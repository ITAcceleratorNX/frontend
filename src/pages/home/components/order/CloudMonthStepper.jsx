import React, { useCallback } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { getMonthLabel } from "@/shared/lib/utils/monthLabel";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

/** Срок аренды −/+. layout: stack | inline */
export default function CloudMonthStepper({
  value,
  onChange,
  label,
  min = 1,
  max = 12,
  layout = "stack",
  className,
}) {
  const { locale, t } = useLocale();
  const resolvedLabel = label ?? t("booking.rentTerm");
  const months = Math.min(max, Math.max(min, parseInt(value, 10) || min));

  const setMonths = useCallback(
    (next) => onChange(String(Math.min(max, Math.max(min, next)))),
    [max, min, onChange],
  );

  const isInline = layout === "inline";
  const btnClass = isInline
    ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F4F3] text-[#202422] transition-colors hover:bg-[#E8EAE8] disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:w-9"
    : "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E3F0EB] text-[#1F5E4B] transition-colors hover:bg-[#CFE8DD] disabled:cursor-not-allowed disabled:opacity-40";

  const controls = (
    <div
      className={cn(
        "flex items-center border border-[#E6EAE8] bg-white",
        isInline
          ? "h-11 min-w-[200px] flex-1 rounded-full px-1.5 sm:max-w-[280px]"
          : "h-12 w-full rounded-2xl px-2",
      )}
    >
      <button
        type="button"
        aria-label={t("booking.monthLess")}
        disabled={months <= min}
        onClick={() => setMonths(months - 1)}
        className={btnClass}
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <p className="min-w-0 flex-1 text-center text-sm font-semibold text-[#202422] sm:text-base">
        {getMonthLabel(months, locale)}
      </p>
      <button
        type="button"
        aria-label={t("booking.monthMore")}
        disabled={months >= max}
        onClick={() => setMonths(months + 1)}
        className={btnClass}
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );

  if (layout === "inline") {
    return (
      <div className={cn("flex w-full items-center justify-between gap-3", className)}>
        <p className="shrink-0 text-sm text-[#6B6B6B]">{resolvedLabel}</p>
        {controls}
      </div>
    );
  }

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <p className="text-sm font-medium text-[#202422]">{resolvedLabel}</p>
      {controls}
    </div>
  );
}