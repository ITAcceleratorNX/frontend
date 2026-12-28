import React, { useMemo, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ImageOff, X } from "lucide-react";
import { getStorageM2ForBoxVisual } from "@/shared/lib/boxRange/getStorageM2ForBoxVisual.js";
import { getBoxRangeTemplate } from "@/shared/lib/boxRange/getBoxRangeTemplate.js";
import {
  BOX_RANGE_TEMPLATES,
  getBoxRangeImageUrl,
  isMegaTowersWarehouse,
} from "@/shared/lib/boxRange/boxRangeTemplates.js";
import { useLocale } from "@/shared/context/LocaleContext.jsx";
import { formatMessage } from "@/shared/i18n/formatMessage.js";

function formatM2(v) {
  const n = Math.round(Number(v) * 100) / 100;
  if (Number.isNaN(n)) return "";
  if (Number.isInteger(n)) return String(n);
  return String(n).replace(".", ",");
}

function boxNumberLabel(storage, t) {
  const raw = storage?.name || storage?.display_name || "";
  const fromName = String(raw).match(/\d+/);
  if (fromName) return formatMessage(t("booking.box.label"), { n: fromName[0] });
  if (storage?.id != null) return formatMessage(t("booking.box.label"), { n: storage.id });
  return raw || t("booking.box.fallback");
}

export default function SelectedBoxCard({ storage, selectedWarehouse }) {
  const { t } = useLocale();
  const sizeM2 = useMemo(() => getStorageM2ForBoxVisual(storage), [storage]);
  const displaySize = sizeM2 != null ? formatM2(sizeM2) : "—";
  const templateKey = sizeM2 != null ? getBoxRangeTemplate(sizeM2) : "range_2";
  const itemsText = BOX_RANGE_TEMPLATES[templateKey]?.items ?? "";
  const isMega = isMegaTowersWarehouse(selectedWarehouse);
  const imageSrc = getBoxRangeImageUrl(templateKey, isMega);

  const [imageFailed, setImageFailed] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const imageAlt = formatMessage(t("booking.box.fillAlt"), { size: displaySize });

  const tier =
    storage?.tier ?? storage?.map_tier ?? storage?.floor ?? null;
  const tierLabel = tier != null ? `${t("map.tier")} ${tier}` : null;

  return (
    <div className="mb-5 max-w-full overflow-hidden rounded-2xl border border-[#E6EAE8] bg-white p-3 sm:mb-6 sm:p-4">
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="relative h-[104px] w-[104px] shrink-0 overflow-hidden rounded-xl bg-white sm:h-[120px] sm:w-[120px] lg:h-[128px] lg:w-[128px]">
          {!imageFailed && imageSrc ? (
            <DialogPrimitive.Root open={isZoomOpen} onOpenChange={setIsZoomOpen}>
              <DialogPrimitive.Trigger
                aria-label={t("booking.box.zoom")}
                className="block h-full w-full cursor-zoom-in rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#31876D]"
              >
                <img
                  key={`${storage?.id}-${imageSrc}`}
                  src={imageSrc}
                  alt={imageAlt}
                  className={`block h-full w-full object-center ${isPortrait ? "object-cover" : "object-contain"}`}
                  onLoad={(event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    setIsPortrait(naturalHeight > naturalWidth);
                  }}
                  onError={() => setImageFailed(true)}
                  loading="lazy"
                  decoding="async"
                />
              </DialogPrimitive.Trigger>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-[10090] bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                  aria-describedby={undefined}
                  onClick={(event) => {
                    if (event.target === event.currentTarget) setIsZoomOpen(false);
                  }}
                  className="fixed inset-0 z-[10091] flex items-center justify-center bg-white outline-none sm:bg-transparent sm:p-10"
                >
                  <DialogPrimitive.Title className="sr-only">{imageAlt}</DialogPrimitive.Title>
                  <img
                    src={imageSrc}
                    alt={imageAlt}
                    className={`max-h-full max-w-full sm:rounded-2xl ${
                      isPortrait
                        ? "aspect-square w-[min(100%,100dvh)] object-cover sm:w-[min(100%,calc(100dvh-80px))]"
                        : "object-contain"
                    }`}
                  />
                  <DialogPrimitive.Close
                    aria-label={t("common.close")}
                    className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#202422] shadow-lg hover:bg-[#F1F3F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D]"
                  >
                    <X className="h-5 w-5" aria-hidden />
                  </DialogPrimitive.Close>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] text-[#6B6B6B]">
              <ImageOff className="h-5 w-5 opacity-50" strokeWidth={1.5} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-base font-bold leading-snug text-[#202422] sm:text-lg">
            {boxNumberLabel(storage, t)}
            <span className="font-bold text-[#202422]"> · {displaySize} м²</span>
          </p>
          {tierLabel ? <p className="text-sm text-[#6B6B6B]">{tierLabel}</p> : null}
          {itemsText ? (
            <p className="text-xs leading-relaxed text-[#8A8F8C] sm:text-sm">{itemsText}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}