import React, { useCallback } from "react";
import { Minus, Plus } from "lucide-react";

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

function DimensionStepper({ label, value, onChange }) {
  const numeric = Number(value) || DIM_MIN;
  const atMin = numeric <= DIM_MIN + 1e-9;
  const atMax = numeric >= DIM_MAX - 1e-9;

  return (
    <div className="min-w-0 flex-1">
      <p className="mb-2 text-sm font-medium text-[#202422]">{label}</p>
      <div className="flex h-12 items-center rounded-2xl border border-[#E6EAE8] bg-white px-1.5">
        <button
          type="button"
          aria-label={`${label}: меньше`}
          disabled={atMin}
          onClick={() => onChange(clampDim(numeric - DIM_STEP))}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#202422] transition-colors hover:bg-[#F5F6F8] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <div className="flex min-w-0 flex-1 items-baseline justify-center gap-1 px-1">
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
            className="w-12 border-0 bg-transparent p-0 text-center text-base font-semibold text-[#202422] outline-none [appearance:textfield] sm:w-14 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            aria-label={label}
          />
          <span className="text-sm text-[#6B6B6B]">м</span>
        </div>
        <button
          type="button"
          aria-label={`${label}: больше`}
          disabled={atMax}
          onClick={() => onChange(clampDim(numeric + DIM_STEP))}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#202422] transition-colors hover:bg-[#F5F6F8] disabled:cursor-not-allowed disabled:opacity-35"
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
  const setDim = useCallback(
    (key, next) => {
      setCloudDimensions((prev) => ({ ...prev, [key]: next }));
    },
    [setCloudDimensions]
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
              label="Ширина"
              value={cloudDimensions.width}
              onChange={(v) => setDim("width", v)}
            />
            <span
              className="hidden pb-3 text-lg font-medium text-[#9AA19E] sm:inline"
              aria-hidden
            >
              ×
            </span>
            <DimensionStepper
              label="Высота"
              value={cloudDimensions.height}
              onChange={(v) => setDim("height", v)}
            />
            <span
              className="hidden pb-3 text-lg font-medium text-[#9AA19E] sm:inline"
              aria-hidden
            >
              ×
            </span>
            <DimensionStepper
              label="Длина"
              value={cloudDimensions.length}
              onChange={(v) => setDim("length", v)}
            />
          </div>

          <div className="flex items-end gap-2 sm:pl-1">
            <span className="hidden pb-3 text-lg font-medium text-[#9AA19E] sm:inline" aria-hidden>
              =
            </span>
            <div className="min-w-[7.5rem] flex-1 sm:flex-none">
              <p className="mb-2 text-sm font-medium text-[#202422]">Рассчитанный объём</p>
              <div className="flex h-12 items-center justify-center rounded-2xl bg-[#31876D] px-4">
                <span className="text-base font-semibold text-white">
                  {volumeLabel} м³
                </span>
              </div>
            </div>
          </div>
        </div>

        {displayVolume > 0 && displayVolume < 1 && (
          <p className="text-sm font-medium text-[#31876D]">Минимальный объём — 1 м³</p>
        )}
      </div>
    );
  }

  if (selectedTariff) {
    return (
      <div className="rounded-2xl border border-[#00A991]/20 bg-[#E0F2FE] p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-[#273655]">Тариф:</span>
          <span className="text-base font-semibold text-[#31876D]">{selectedTariff.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#273655]">Фиксированный объем:</span>
          <span className="text-lg font-bold text-[#31876D]">
            {selectedTariff.baseVolume ?? selectedTariff.maxVolume ?? cloudVolumeDirect} м³
          </span>
        </div>
      </div>
    );
  }

  return (
    <p className="text-sm text-[#6B6B6B]">
      Выберите тариф или режим &quot;Свои габариты&quot; для начала расчета
    </p>
  );
}
