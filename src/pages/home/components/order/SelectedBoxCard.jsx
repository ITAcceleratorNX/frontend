import React, { useMemo, useState } from "react";
import { ImageOff } from "lucide-react";
import { getStorageM2ForBoxVisual } from "@/shared/lib/boxRange/getStorageM2ForBoxVisual.js";
import { getBoxRangeTemplate } from "@/shared/lib/boxRange/getBoxRangeTemplate.js";
import {
  BOX_RANGE_TEMPLATES,
  getBoxRangeImageUrl,
  isMegaTowersWarehouse,
} from "@/shared/lib/boxRange/boxRangeTemplates.js";

function formatM2(v) {
  const n = Math.round(Number(v) * 100) / 100;
  if (Number.isNaN(n)) return "";
  if (Number.isInteger(n)) return String(n);
  return String(n).replace(".", ",");
}

function boxNumberLabel(storage) {
  const raw = storage?.name || storage?.display_name || "";
  const fromName = String(raw).match(/\d+/);
  if (fromName) return `Бокс № ${fromName[0]}`;
  if (storage?.id != null) return `Бокс № ${storage.id}`;
  return raw || "Бокс";
}

export default function SelectedBoxCard({ storage, selectedWarehouse }) {
  const sizeM2 = useMemo(() => getStorageM2ForBoxVisual(storage), [storage]);
  const displaySize = sizeM2 != null ? formatM2(sizeM2) : "—";
  const templateKey = sizeM2 != null ? getBoxRangeTemplate(sizeM2) : "range_2";
  const itemsText = BOX_RANGE_TEMPLATES[templateKey]?.items ?? "";
  const isMega = isMegaTowersWarehouse(selectedWarehouse);
  const imageSrc = getBoxRangeImageUrl(templateKey, isMega);

  const [imageFailed, setImageFailed] = useState(false);

  const tier =
    storage?.tier ??
    storage?.map_tier ??
    storage?.floor ??
    null;
  const tierLabel = tier != null ? `Ярус ${tier}` : null;

  return (
    <div className="mb-5 max-w-full overflow-hidden rounded-2xl border border-[#E6EAE8] bg-white p-3 sm:mb-6 sm:p-4">
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-[#EEF1EF] sm:h-[104px] sm:w-[104px]">
          {!imageFailed && imageSrc ? (
            <img
              key={`${storage?.id}-${imageSrc}`}
              src={imageSrc}
              alt={`Пример заполнения бокса ${displaySize} м²`}
              className="block h-full w-full object-contain object-center"
              onError={() => setImageFailed(true)}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] text-[#6B6B6B]">
              <ImageOff className="h-5 w-5 opacity-50" strokeWidth={1.5} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-base font-bold leading-snug text-[#202422] sm:text-lg">
            {boxNumberLabel(storage)}
            <span className="font-bold text-[#202422]"> · {displaySize} м²</span>
          </p>
          {tierLabel ? (
            <p className="text-sm text-[#6B6B6B]">{tierLabel}</p>
          ) : null}
          {itemsText ? (
            <p className="text-xs leading-relaxed text-[#8A8F8C] sm:text-sm">
              {itemsText}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
