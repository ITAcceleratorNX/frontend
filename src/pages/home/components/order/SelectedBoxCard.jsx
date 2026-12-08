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

/** Карточка выбранного бокса в сайдбаре «Настройте хранение». */
export default function SelectedBoxCard({ storage, selectedWarehouse }) {
  const sizeM2 = useMemo(() => getStorageM2ForBoxVisual(storage), [storage]);
  const displaySize = sizeM2 != null ? formatM2(sizeM2) : "—";
  const templateKey = sizeM2 != null ? getBoxRangeTemplate(sizeM2) : "range_2";
  const itemsText = BOX_RANGE_TEMPLATES[templateKey]?.items ?? "";
  const isMega = isMegaTowersWarehouse(selectedWarehouse);
  const imageSrc = getBoxRangeImageUrl(templateKey, isMega);

  const [imageFailed, setImageFailed] = useState(false);

  const boxLabel =
    storage?.name ||
    storage?.display_name ||
    (storage?.id != null ? `Бокс № ${storage.id}` : "Бокс");

  const tier =
    storage?.tier ??
    storage?.map_tier ??
    storage?.floor ??
    null;
  const tierLabel = tier != null ? `Ярус ${tier}` : null;

  return (
    <div className="mb-6 max-w-full overflow-hidden rounded-2xl border border-[#E6EAE8] bg-white p-3 sm:p-4">
      <div className="relative mx-auto flex h-[140px] w-full max-w-[240px] items-center justify-center overflow-hidden rounded-xl bg-[#EEF1EF] sm:h-[160px]">
        {!imageFailed && imageSrc ? (
          <img
            key={`${storage?.id}-${imageSrc}`}
            src={imageSrc}
            alt={`Пример заполнения бокса ${displaySize} м²`}
            className="block h-full max-h-full w-full max-w-full object-contain object-center"
            onError={() => setImageFailed(true)}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-xs text-[#6B6B6B]">
            <ImageOff className="h-6 w-6 opacity-50" strokeWidth={1.5} />
            <span>Изображение скоро появится</span>
          </div>
        )}
      </div>

      <div className="mt-3 space-y-1.5">
        <p className="text-base font-bold text-[#202422] sm:text-lg">
          {boxLabel}
          <span className="font-semibold text-[#5C625F]">
            {" "}
            • {displaySize} м²
          </span>
        </p>
        {tierLabel ? (
          <p className="text-sm font-medium text-[#31876D]">{tierLabel}</p>
        ) : null}
        {itemsText ? (
          <p className="text-sm leading-relaxed text-[#5C625F]">{itemsText}</p>
        ) : null}
      </div>
    </div>
  );
}
