import React from "react";
import { User } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";
import { FormSelect } from "@/shared/ui/FormSelect.jsx";
import VolumePills from "./VolumePills";
import LockerStepper from "./LockerStepper";
import LockerDatePicker from "./LockerDatePicker";
import LockerSummary from "./LockerSummary";

export default function RightLockerForm({
  locations = [],
  warehouseId = null,
  onWarehouseChange,
  volumeM3,
  onVolumeChange,
  startDate,
  onStartDateChange,
  startDateError,
  minDateISO,
  days,
  onDaysChange,
  daysError,
  endDateISO,
  totalPrice,
  priceLine,
  onBook,
  onCallback,
  canSubmit,
  isSubmitting = false,
  isPriceLoading = false,
  priceError = "",
  isAdminOrManager = false,
  selectedClientUser = null,
  onOpenClientSelector,
}) {
  const { t } = useLocale();

  return (
    <div className="flex min-h-[450px] flex-col rounded-[24px] bg-[#F5F7F6] p-6">
      <h2 className="font-soyuz-grotesk mb-6 text-2xl font-bold leading-tight text-[#202422] sm:text-[32px]">
        {t("booking.locker.setup")}
      </h2>

      <div className="flex flex-1 flex-col gap-6">
        <div>
          <label className="mb-2 block text-sm text-[#5C625F]">
            {t("booking.locker.location")}
          </label>
          {locations.length === 0 ? (
            <p className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#5C625F]">
              {t("booking.locker.loadingWarehouses")}
            </p>
          ) : (
            <FormSelect
              value={warehouseId != null ? String(warehouseId) : ''}
              onChange={(v) => onWarehouseChange?.(Number(v))}
              options={locations.map((l) => ({ value: String(l.id), label: l.label }))}
              placeholder={t("booking.chooseWarehouse")}
              triggerClassName="h-[52px] w-full rounded-full border border-[#E3E8E5] bg-white text-left text-base font-medium text-[#202422] shadow-sm focus:ring-2 focus:ring-[#31876D] focus:ring-offset-0"
            />
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm text-[#5C625F]">
            {t("booking.locker.area")}
          </label>
          <VolumePills value={volumeM3} onChange={onVolumeChange} />
        </div>

        <div className="grid grid-cols-1 items-end gap-5">
          <div className="flex w-full flex-col">
            <label
              htmlFor="locker-start-date"
              className="mb-2 block text-sm text-[#5C625F]"
            >
              {t("booking.locker.startDate")}
            </label>
            <LockerDatePicker
              id="locker-start-date"
              value={startDate}
              onChange={onStartDateChange}
              error={startDateError}
              minDateISO={minDateISO}
            />
          </div>
          <div className="flex w-full flex-col">
            <LockerStepper
              label={t("booking.locker.termDays")}
              layout="inline"
              value={days}
              onChange={onDaysChange}
              min={1}
              max={14}
            />
            {daysError && (
              <p className="mt-1.5 text-xs text-red-600">{daysError}</p>
            )}
          </div>
        </div>

        <LockerSummary
          endDateISO={endDateISO}
          totalPrice={totalPrice}
          priceLine={priceLine}
          isPriceLoading={isPriceLoading}
        />

        {priceError ? (
          <p className="text-sm text-red-600" role="alert">
            {priceError}
          </p>
        ) : null}

        {isAdminOrManager && (
          <div className="rounded-2xl border border-gray-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#202422] font-semibold">
                <User className="w-5 h-5 shrink-0" />
                <span>{t("booking.client")}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenClientSelector?.()}
                className="px-4 py-2 text-sm font-medium text-[#31876D] border border-[#31876D] rounded-lg hover:bg-[#31876D] hover:text-white transition-colors"
              >
                {selectedClientUser ? t("booking.change") : t("booking.selectClient")}
              </button>
            </div>
            {selectedClientUser && (
              <div className="bg-[#31876D]/10 rounded-lg p-3">
                <div className="text-sm font-medium text-[#202422]">
                  {selectedClientUser.name || t("booking.noName")}
                </div>
                <div className="text-xs text-gray-600">{selectedClientUser.email}</div>
                {selectedClientUser.phone && (
                  <div className="text-xs text-gray-500">
                    {t("booking.phoneLabel")} {selectedClientUser.phone}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-auto space-y-3 pt-2">
          <button
            type="button"
            onClick={onBook}
            disabled={!canSubmit || isSubmitting || isPriceLoading}
            className="h-12 w-full rounded-full bg-[#31876D] px-6 text-base font-semibold text-white transition-colors hover:bg-[#2a7260] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? t("booking.cloud.creatingOrder") : t("booking.bookBox")}
          </button>
          <button
            type="button"
            onClick={onCallback}
            className="h-12 w-full rounded-full border border-[#D9DEDB] bg-transparent px-6 text-base font-semibold text-[#5C625F] transition-colors hover:bg-white"
          >
            {t("booking.locker.callback")}
          </button>
        </div>
      </div>
    </div>
  );
}
