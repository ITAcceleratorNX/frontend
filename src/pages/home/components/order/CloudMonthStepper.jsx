import React, { useCallback } from "react";
import { Minus, Plus } from "lucide-react";
import { getMonthLabel } from "@/shared/lib/utils/monthLabel";

/** Срок аренды − / + (1–12). */
export default function CloudMonthStepper({
  value,
  onChange,
  label = "Срок аренды",
  min = 1,
  max = 12,
}) {
  const months = Math.min(max, Math.max(min, parseInt(value, 10) || min));

  const setMonths = useCallback(
    (next) => onChange(String(Math.min(max, Math.max(min, next)))),
    [max, min, onChange]
  );

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm font-medium text-[#202422]">{label}</p>
      <div className="flex h-12 items-center rounded-2xl border border-[#E6EAE8] bg-white px-2">
        <button
          type="button"
          aria-label="Меньше месяцев"
          disabled={months <= min}
          onClick={() => setMonths(months - 1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#202422] transition-colors hover:bg-[#F5F6F8] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <p className="min-w-0 flex-1 text-center text-sm font-semibold text-[#202422] sm:text-base">
          {getMonthLabel(months)}
        </p>
        <button
          type="button"
          aria-label="Больше месяцев"
          disabled={months >= max}
          onClick={() => setMonths(months + 1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#202422] transition-colors hover:bg-[#F5F6F8] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
