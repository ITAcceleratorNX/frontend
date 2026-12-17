import React, { useCallback } from "react";
import { Minus, Plus } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const DIM_MIN = 0.1;
const DIM_MAX = 10;
const DIM_STEP = 0.1;

function roundDim(value) {
  return Math.round(value * 10) / 10;
}

function clampDim(value) {
  if (!Number.isFinite(value)) return DIM_MIN;
  return Math.min(DIM_MAX, Math.max(DIM_MIN, roundDim(value)));
}

function DimensionStepper({ label, value, onChange, lessLabel, moreLabel }) {
  const numeric = Number(value) || DIM_MIN;
  const atMin = numeric <= DIM_MIN + 1e-9;
  const atMax = numeric >= DIM_MAX - 1e-9;

  return (
    <div className="min-w-0 flex-1">
      <p className="mb-2 text-sm font-medium text-[#202422]">{label}</p>
      <div className="flex h-12 items-center gap-0.5 rounded-2xl border border-[#E6EAE8] bg-white px-2">
        <button
          type="button"
          aria-label={`${label}: ${lessLabel}`}
          disabled={atMin}
          onClick={() => onChange(clampDim(numeric - DIM_STEP))}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E3F0EB] text-[#1F5E4B] transition-colors hover:bg-[#CFE8DD] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1 px-1 sm:justify-center">
          <input
            type="number"
            inputMode="decimal"
            min={DIM_MIN}
            max={DIM_MAX}
            step={DIM_STEP}
            value={numeric}
            onChange={(e) => {
              const raw = parseFloat(String(e.target.value).replace(",", "."));
              if (!Number.isFinite(raw)) return;
              onChange(clampDim(raw));
            }}
            onBlur={(e) => {
              const raw = parseFloat(String(e.target.value).replace(",", "."));
              onChange(clampDim(raw));
            }}
            className="w-10 max-w-[40%] border-0 bg-transparent p-0 text-right sm:text-center text-base font-semibold text-[#202422] outline-none [appearance:textfield] sm:w-12 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            aria-label={label}
          />
          <span className="shrink-0 select-none text-sm text-[#6B6B6B]" aria-hidden>
            м
          </span>
        </div>
        <button
          type="button"
          aria-label={`${label}: ${moreLabel}`}
          disabled={atMax}
          onClick={() => onChange(clampDim(numeric + DIM_STEP))}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E3F0EB] text-[#1F5E4B] transition-colors hover:bg-[#CFE8DD] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/**
 * Габариты Figma: [-] W [+] × [-] H [+] × [-] L [+] = [объём].
 */
export default function CloudDimensions({
  selectedTariff,
  cloudDimensions,
  setCloudDimensions,
  cloudVolumeDirect,
  rawVolume = 0,
}) {
  const { t } = useLocale();
  const lessLabel = t("booking.dim.less");
  const moreLabel = t("booking.dim.more");

  const setDim = useCallback(
    (key, next) => {
      setCloudDimensions((prev) => ({ ...prev, [key]: next }));
    },
    [setCloudDimensions],
  );

  if (selectedTariff?.isCustom) {
    const displayVolume = Math.max(0, Number(rawVolume) || 0);
    const volumeLabel = displayVolume.toLocaleString("ru-RU", {
      minimumFractionDigits: displayVolume % 1 === 0 ? 0 : 1,
      maximumFractionDigits: 2,
    });

    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
            <DimensionStepper
              label={t("booking.width")}
              value={cloudDimensions.width}
              onChange={(v) => setDim("width", v)}
              lessLabel={lessLabel}
              moreLabel={moreLabel}
            />
            <span
              className="hidden pb-3 text-lg font-medium text-[#9AA19E] sm:inline"
              aria-hidden
            >
              ×
            </span>
            <DimensionStepper
              label={t("booking.height")}
              value={cloudDimensions.height}
              onChange={(v) => setDim("height", v)}
              lessLabel={lessLabel}
              moreLabel={moreLabel}
            />
            <span
              className="hidden pb-3 text-lg font-medium text-[#9AA19E] sm:inline"
              aria-hidden
            >
              ×
            </span>
            <DimensionStepper
              label={t("booking.length")}
              value={cloudDimensions.length}
              onChange={(v) => setDim("length", v)}
              lessLabel={lessLabel}
              moreLabel={moreLabel}
            />
          </div>

          <div className="flex items-end gap-2 sm:pl-1">
            <span className="hidden pb-3 text-lg font-medium text-[#9AA19E] sm:inline" aria-hidden>
              =
            </span>
            <div className="flex min-w-[7.5rem] flex-1 items-center justify-between gap-3 sm:block sm:flex-none">
              <p className="text-sm font-medium text-[#5C625F] sm:mb-2 sm:text-[#202422]">
                {t("booking.cloud.calculatedVolume")}
              </p>
              <div className="flex h-12 items-center justify-center rounded-2xl bg-[#31876D] px-4">
                <span className="text-base font-semibold text-white">{volumeLabel} м³</span>
              </div>
            </div>
          </div>
        </div>

        {displayVolume > 0 && displayVolume < 1 && (
          <p className="text-sm font-medium text-[#31876D]">{t("booking.minVolume")}</p>
        )}
      </div>
    );
  }

  if (selectedTariff) {
    return (
      <div className="rounded-2xl border border-[#00A991]/20 bg-[#E0F2FE] p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-[#273655]">{t("booking.cloud.tariff")}</span>
          <span className="text-base font-semibold text-[#31876D]">{selectedTariff.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#273655]">{t("booking.cloud.fixedVolume")}</span>
          <span className="text-lg font-bold text-[#31876D]">
            {selectedTariff.baseVolume ?? selectedTariff.maxVolume ?? cloudVolumeDirect} м³
          </span>
        </div>
      </div>
    );
  }

  return <p className="text-sm text-[#6B6B6B]">{t("booking.cloud.selectTariffHint")}</p>;
}