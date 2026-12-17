import React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const ACCENT = "#31876D";

export default function LockerStepper({
  value,
  onChange,
  min = 1,
  max = 14,
  label,
  labelIcon: LabelIcon,
  className,
  layout = "stacked",
}) {
  const { t } = useLocale();
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  // Figma: подпись слева, круглый степпер справа
  if (layout === "inline") {
    return (
      <div className={cn("flex w-full items-center justify-between gap-3", className)}>
        {label && <span className="text-sm text-[#5C625F]">{label}</span>}
        <div className="flex h-11 w-[182px] shrink-0 items-center justify-between rounded-full border border-[#E3E8E5] bg-white px-1.5">
          <button
            type="button"
            onClick={dec}
            disabled={value <= min}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E3F0EB] text-[#1F5E4B] transition-colors hover:!translate-y-0 hover:bg-[#D3E8DF] hover:!shadow-none disabled:pointer-events-none disabled:opacity-40"
            aria-label={t("booking.dim.less")}
          >
            <Minus className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <span className="min-w-[2ch] text-center text-base font-semibold tabular-nums text-[#202422]">
            {value}
          </span>
          <button
            type="button"
            onClick={inc}
            disabled={value >= max}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E3F0EB] text-[#1F5E4B] transition-colors hover:!translate-y-0 hover:bg-[#D3E8DF] hover:!shadow-none disabled:pointer-events-none disabled:opacity-40"
            aria-label={t("booking.dim.more")}
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <span className={cn("mb-2 flex h-5 items-center gap-2 text-sm", LabelIcon ? "font-medium text-[#202422]" : "text-[#5C625F]")}>
          {LabelIcon && (
            <LabelIcon className="h-4 w-4 shrink-0" strokeWidth={2} style={{ color: ACCENT }} aria-hidden />
          )}
          {label}
        </span>
      )}
      <div
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2 rounded-2xl border border-[#E6EAE8] bg-white px-2 py-0 shadow-sm"
        )}
      >
        <button
          type="button"
          onClick={dec}
          disabled={value <= min}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all",
            "border border-gray-200/80 bg-[#F5F7F6] shadow-sm hover:bg-[#EBEFED]",
            "disabled:pointer-events-none disabled:opacity-35"
          )}
          style={{ color: ACCENT }}
          aria-label={t("booking.dim.less")}
        >
          <Minus className="h-4 w-4" strokeWidth={2.5} />
        </button>
        <span className="min-w-[2ch] text-center text-base font-semibold tabular-nums text-[#202422]">
          {value}
        </span>
        <button
          type="button"
          onClick={inc}
          disabled={value >= max}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all",
            "border border-gray-200/80 bg-[#F5F7F6] shadow-sm hover:bg-[#EBEFED]",
            "disabled:pointer-events-none disabled:opacity-35"
          )}
          style={{ color: ACCENT }}
          aria-label={t("booking.dim.more")}
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
