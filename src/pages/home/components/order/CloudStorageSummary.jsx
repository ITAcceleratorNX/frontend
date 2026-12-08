import React from "react";
import { Tag, Check, X } from "lucide-react";

function formatMoney(value) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  return Number(value).toLocaleString("ru-RU");
}

function formatVolume(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("ru-RU", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 2,
  });
}

function monthWord(n) {
  if (n === 1) return "месяц";
  if (n >= 2 && n <= 4) return "месяца";
  return "месяцев";
}

/**
 * Сайдбар «ИТОГ» как в Figma: dashed teal border, CTA + ссылка на звонок.
 */
export default function CloudStorageSummary({
  selectedTariff,
  cloudDimensions,
  cloudVolume,
  cloudPricePreview,
  finalCloudTotal,
  cloudMonthsNumber,
  showCloudPromoInput,
  cloudPromoSuccess,
  cloudPromoDiscount,
  cloudPromoDiscountPercent,
  cloudPromoCode,
  cloudPromoCodeInput,
  cloudPromoError,
  isValidatingCloudPromo,
  setShowCloudPromoInput,
  setCloudPromoCodeInput,
  setCloudPromoError,
  handleApplyCloudPromoCode,
  handleRemoveCloudPromoCode,
  onBook,
  onCallback,
  bookDisabled = false,
  isSubmitting = false,
}) {
  const months = cloudMonthsNumber || 1;
  const billedVolume = cloudVolume > 0 && cloudVolume < 1 ? 1 : cloudVolume;

  return (
    <aside className="flex h-full min-h-full flex-col rounded-[24px] border-2 border-dashed border-[#31876D]/45 bg-[#F3F8F6] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold uppercase tracking-wide text-[#202422]">ИТОГ</h3>
        <span className="text-xl font-bold text-[#31876D]">{formatVolume(billedVolume)} м³</span>
      </div>

      <div className="space-y-3 text-sm text-[#5C625F] sm:text-[15px]">
        {selectedTariff?.isCustom ? (
          <div className="flex justify-between gap-3">
            <span>Габариты:</span>
            <span className="text-right font-medium text-[#202422]">
              {formatVolume(cloudDimensions.width)} × {formatVolume(cloudDimensions.height)} ×{" "}
              {formatVolume(cloudDimensions.length)} м
            </span>
          </div>
        ) : selectedTariff ? (
          <div className="flex justify-between gap-3">
            <span>Тариф:</span>
            <span className="text-right font-medium text-[#202422]">{selectedTariff.name}</span>
          </div>
        ) : null}

        <div className="flex justify-between gap-3">
          <span>За месяц</span>
          <span className="font-medium text-[#202422]">
            {formatMoney(cloudPricePreview?.monthly)} ₸
          </span>
        </div>
      </div>

      <div className="my-5 border-t border-[#31876D]/20" />

      <div className="mb-4 flex items-end justify-between gap-3">
        <span className="text-base font-bold text-[#202422]">
          За {months} {monthWord(months)}
        </span>
        <span className="text-right">
          {cloudPromoSuccess && cloudPromoDiscount > 0 && (
            <span className="mr-2 text-sm text-gray-400 line-through">
              {formatMoney(cloudPricePreview?.total)} ₸
            </span>
          )}
          <span className="text-2xl font-bold text-[#202422]">
            {formatMoney(finalCloudTotal)} ₸
          </span>
        </span>
      </div>

      <div className="mb-5">
        {!showCloudPromoInput && !cloudPromoSuccess && (
          <button
            type="button"
            onClick={() => setShowCloudPromoInput(true)}
            className="text-sm font-semibold text-[#31876D] underline underline-offset-2"
          >
            Промокод
          </button>
        )}
        {(showCloudPromoInput || cloudPromoSuccess) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-[#273655]">Промокод</label>
              {!cloudPromoSuccess && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCloudPromoInput(false);
                    setCloudPromoCodeInput("");
                    setCloudPromoError("");
                  }}
                  className="text-xs text-gray-500 underline"
                >
                  Скрыть
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={cloudPromoCodeInput}
                  onChange={(e) => {
                    setCloudPromoCodeInput(e.target.value.toUpperCase());
                    setCloudPromoError("");
                  }}
                  placeholder="Введите промокод"
                  disabled={cloudPromoSuccess || isValidatingCloudPromo}
                  className={`w-full rounded-xl border py-2 pl-9 pr-3 text-sm focus:outline-none ${
                    cloudPromoSuccess
                      ? "border-green-500 bg-green-50"
                      : cloudPromoError
                        ? "border-red-500 bg-red-50"
                        : "border-gray-300 bg-white"
                  } disabled:bg-gray-100`}
                />
                {cloudPromoSuccess && (
                  <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
                )}
              </div>
              {cloudPromoSuccess ? (
                <button
                  type="button"
                  onClick={handleRemoveCloudPromoCode}
                  className="rounded-xl bg-red-100 px-3 py-2 text-red-600 hover:bg-red-200"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyCloudPromoCode}
                  disabled={isValidatingCloudPromo || !cloudPromoCodeInput.trim()}
                  className="rounded-xl bg-[#31876D] px-3 py-2 text-white disabled:opacity-50"
                >
                  {isValidatingCloudPromo ? "…" : <Check className="h-4 w-4" />}
                </button>
              )}
            </div>
            {cloudPromoError && <p className="text-xs text-red-600">{cloudPromoError}</p>}
            {cloudPromoSuccess && (
              <p className="text-xs text-green-600">
                Промокод <strong>{cloudPromoCode}</strong> применён! Скидка {cloudPromoDiscountPercent}%
              </p>
            )}
            {cloudPromoSuccess && cloudPromoDiscount > 0 && (
              <p className="text-sm text-green-600">−{formatMoney(cloudPromoDiscount)} ₸</p>
            )}
          </div>
        )}
      </div>

      <div className="mt-auto space-y-3 pt-2">
        <button
          type="button"
          onClick={onBook}
          disabled={bookDisabled || isSubmitting}
          className="w-full rounded-2xl bg-[#31876D] px-6 py-3.5 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "СОЗДАНИЕ ЗАКАЗА..." : "Оформить хранение"}
        </button>
        <button
          type="button"
          onClick={onCallback}
          className="w-full text-center text-sm font-semibold text-[#31876D] underline-offset-2 hover:underline"
        >
          Заказать обратный звонок
        </button>
      </div>
    </aside>
  );
}
