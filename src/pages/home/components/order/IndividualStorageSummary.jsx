import React from 'react';
import { Tag, Check, X } from 'lucide-react';
import { getMonthLabel, getPeriodLabel } from '@/shared/lib/utils/monthLabel';
import { useLocale } from '@/shared/context/LocaleContext.jsx';
import { formatMessage } from '@/shared/i18n/formatMessage.js';

function formatMoney(value) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  return Math.round(Number(value)).toLocaleString('ru-RU');
}

export default function IndividualStorageSummary({
  previewStorage,
  bookingInfo,
  isLoadingBookingInfo,
  costSummary,
  finalIndividualTotal,
  promoSuccess,
  promoDiscount,
  promoDiscountPercent,
  promoCode,
  promoError,
  promoCodeInput,
  isValidatingPromo,
  showPromoInput,
  isPriceCalculating,
  monthsNumber,
  fullPaymentDiscountInfo,
  guideMessage = null,
  onGuideClick,
  setShowPromoInput,
  setPromoCodeInput,
  setPromoError,
  handleApplyPromoCode,
  handleRemovePromoCode,
}) {
  const { locale, t } = useLocale();
  const showSimpleGuide = Boolean(guideMessage && onGuideClick && !previewStorage);

  if (showSimpleGuide) {
    return (
      <button
        type="button"
        onClick={onGuideClick}
        className="border-2 border-dashed border-gray-300 rounded-3xl bg-transparent p-4 sm:p-6 w-full text-left hover:bg-[#F0F4F2]/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAF9]"
      >
        <h3 className="text-lg font-bold text-[#202422] mb-2">{t('booking.summary')}</h3>
        <p className="text-sm text-[#5C625F] leading-relaxed">{guideMessage}</p>
      </button>
    );
  }

  if (!previewStorage) {
    return (
      <div className="border-2 border-dashed border-gray-300 rounded-3xl bg-transparent p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#202422] mb-2">{t('booking.summary')}</h3>
        <p className="text-sm text-gray-500">
          {guideMessage || t('booking.individual.emptyHint')}
        </p>
      </div>
    );
  }

  const isOccupied = previewStorage.status === 'OCCUPIED' || previewStorage.status === 'PENDING';
  const occupiedGuideClickable = Boolean(guideMessage && onGuideClick && isOccupied);

  const monthlyPrice =
    costSummary?.baseMonthly != null
      ? costSummary.baseMonthly
      : monthsNumber > 0 && finalIndividualTotal != null
        ? Math.round(finalIndividualTotal / monthsNumber)
        : null;
  const periodLabel = getPeriodLabel(monthsNumber, locale);
  const discountNote =
    fullPaymentDiscountInfo?.discountPercent > 0 && monthsNumber > 0
      ? formatMessage(t('booking.discountPayFull'), {
          months: getMonthLabel(monthsNumber, locale),
          percent: fullPaymentDiscountInfo.discountPercent,
        })
      : null;

  const dateLocale = locale === 'kk' ? 'kk-KZ' : 'ru-RU';

  return (
    <div
      className={`rounded-3xl border-2 border-dashed border-gray-300 bg-transparent p-4 sm:p-5 ${
        occupiedGuideClickable
          ? 'cursor-pointer hover:bg-[#F0F4F2]/40 transition-colors focus-within:ring-2 focus-within:ring-[#31876D] focus-within:ring-offset-2 focus-within:ring-offset-[#F7FAF9]'
          : ''
      }`}
      role={occupiedGuideClickable ? 'button' : undefined}
      tabIndex={occupiedGuideClickable ? 0 : undefined}
      onClick={occupiedGuideClickable ? () => onGuideClick() : undefined}
      onKeyDown={
        occupiedGuideClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onGuideClick();
              }
            }
          : undefined
      }
    >
      <h3 className="mb-4 text-lg font-bold text-[#202422]">{t('booking.summary')}</h3>

      {occupiedGuideClickable && guideMessage ? (
        <p className="mb-4 text-sm font-medium leading-relaxed text-[#273655]">{guideMessage}</p>
      ) : null}

      {isOccupied && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#273655]">{t('booking.boxBusy')}</span>
            <span className="text-xl font-bold text-[#273655]">{previewStorage.name}</span>
          </div>
          {isLoadingBookingInfo ? (
            <p className="text-sm text-[#6B6B6B]">{t('booking.loadingBooking')}</p>
          ) : bookingInfo ? (
            <p className="text-sm text-[#6B6B6B]">
              {t('booking.bookedFrom')}{' '}
              <span className="font-medium text-[#273655]">
                {new Date(bookingInfo.start_date).toLocaleDateString(dateLocale)}
              </span>{' '}
              {t('booking.bookedTo')}{' '}
              <span className="font-medium text-[#273655]">
                {new Date(bookingInfo.end_date).toLocaleDateString(dateLocale)}
              </span>
            </p>
          ) : (
            <p className="text-sm text-[#6B6B6B]">{t('booking.boxBusy')}</p>
          )}
        </div>
      )}

      {!isOccupied &&
        (isPriceCalculating ? (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#273655] border-t-transparent" />
            {t('booking.calculating')}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[#6B6B6B]">{t('booking.monthlyCost')}</span>
              <span className="font-bold tabular-nums text-[#202422]">{formatMoney(monthlyPrice)} ₸</span>
            </div>

            <div className="border-t border-gray-200" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-[#202422]">{periodLabel}</span>
              <span className="text-xl font-bold tabular-nums text-[#202422] sm:text-2xl">
                {formatMoney(finalIndividualTotal)} ₸
              </span>
            </div>

            {discountNote ? <p className="text-sm font-medium text-[#31876D]">{discountNote}</p> : null}

            {promoSuccess && promoDiscount > 0 ? (
              <div className="flex justify-between text-sm font-medium text-green-600">
                <span className="flex items-center gap-1">
                  <Tag className="h-4 w-4" />
                  {formatMessage(t('booking.promo.discountLabel'), { percent: promoDiscountPercent })}
                </span>
                <span>−{formatMoney(promoDiscount)} ₸</span>
              </div>
            ) : null}

            <div className="pt-1">
              {!showPromoInput && !promoSuccess ? (
                <button
                  type="button"
                  onClick={() => setShowPromoInput(true)}
                  className="text-sm font-medium text-[#31876D] underline hover:text-[#276b57]"
                >
                  {t('booking.promo')}
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-[#273655]">{t('booking.promo')}</label>
                    {!promoSuccess && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowPromoInput(false);
                          setPromoCodeInput('');
                          setPromoError('');
                        }}
                        className="text-xs text-gray-500 underline hover:text-gray-700"
                      >
                        {t('booking.promo.hide')}
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={promoCodeInput}
                        onChange={(e) => {
                          setPromoCodeInput(e.target.value.toUpperCase());
                          setPromoError('');
                        }}
                        placeholder={t('booking.promo.placeholder')}
                        disabled={promoSuccess || isValidatingPromo}
                        className={`w-full rounded-lg border py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#31876D]/30 ${
                          promoSuccess
                            ? 'border-green-500 bg-green-50'
                            : promoError
                              ? 'border-red-500 bg-red-50'
                              : 'border-gray-300'
                        } disabled:bg-gray-100`}
                      />
                      {promoSuccess && (
                        <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
                      )}
                    </div>

                    {promoSuccess ? (
                      <button
                        type="button"
                        onClick={handleRemovePromoCode}
                        className="rounded-lg bg-red-100 px-3 py-2 text-red-600 hover:bg-red-200"
                        aria-label={t('booking.promo.removeAria')}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyPromoCode}
                        disabled={isValidatingPromo || !promoCodeInput.trim()}
                        className="rounded-lg bg-[#31876D] px-4 py-2 text-white hover:bg-[#276b57] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isValidatingPromo ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          t('booking.promo.apply')
                        )}
                      </button>
                    )}
                  </div>

                  {promoError && <p className="text-xs text-red-600">{promoError}</p>}
                  {promoSuccess && (
                    <p className="text-xs text-green-600">
                      {formatMessage(t('booking.promo.applied'), {
                        code: promoCode,
                        percent: promoDiscountPercent,
                      })}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
    </div>
  );
}