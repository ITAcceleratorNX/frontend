import React from 'react'
import { Tag, Check, X } from 'lucide-react';
import { getMonthLabel } from '@/shared/lib/utils/monthLabel';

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
    const showSimpleGuide = Boolean(guideMessage && onGuideClick && !previewStorage);

    if (showSimpleGuide) {
        return (
            <button
                type="button"
                onClick={onGuideClick}
                className="border-2 border-dashed border-gray-300 rounded-3xl bg-transparent p-4 sm:p-6 w-full text-left hover:bg-[#F0F4F2]/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAF9]"
            >
                <h3 className="text-lg font-bold text-[#202422] mb-2">Итог</h3>
                <p className="text-sm text-[#5C625F] leading-relaxed">{guideMessage}</p>
            </button>
        );
    }

    if (!previewStorage) {
        return (
            <div className="border-2 border-dashed border-gray-300 rounded-3xl bg-transparent p-4 sm:p-6">
                <h3 className="text-lg font-bold text-[#202422] mb-2">Итог</h3>
                <p className="text-sm text-gray-500">
                    {guideMessage ||
                        "Введите площадь (м²) над схемой и нажмите «Найти», затем выберите бокс — так вы увидите предварительную цену."}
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
    const periodLabel = monthsNumber > 0 ? `За ${getMonthLabel(monthsNumber)}` : 'За срок';
    const discountNote =
        fullPaymentDiscountInfo?.discountPercent > 0 && monthsNumber > 0
            ? `Оплатите ${getMonthLabel(monthsNumber)} сразу — скидка ${fullPaymentDiscountInfo.discountPercent}%`
            : null;

    return (
        <div
            className={`rounded-3xl border-2 border-dashed border-gray-300 bg-transparent p-4 sm:p-5 ${
                occupiedGuideClickable
                    ? "cursor-pointer hover:bg-[#F0F4F2]/40 transition-colors focus-within:ring-2 focus-within:ring-[#31876D] focus-within:ring-offset-2 focus-within:ring-offset-[#F7FAF9]"
                    : ""
            }`}
            role={occupiedGuideClickable ? "button" : undefined}
            tabIndex={occupiedGuideClickable ? 0 : undefined}
            onClick={occupiedGuideClickable ? () => onGuideClick() : undefined}
            onKeyDown={
                occupiedGuideClickable
                    ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onGuideClick();
                          }
                      }
                    : undefined
            }
        >
            <h3 className="mb-4 text-lg font-bold text-[#202422]">Итог</h3>

            {occupiedGuideClickable && guideMessage ? (
                <p className="mb-4 text-sm font-medium leading-relaxed text-[#273655]">{guideMessage}</p>
            ) : null}

            {isOccupied && (
                <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#273655]">Бокс занят</span>
                        <span className="text-xl font-bold text-[#273655]">{previewStorage.name}</span>
                    </div>
                    {isLoadingBookingInfo ? (
                        <p className="text-sm text-[#6B6B6B]">Загрузка информации о бронировании...</p>
                    ) : bookingInfo ? (
                        <p className="text-sm text-[#6B6B6B]">
                            Бокс забронирован с{' '}
                            <span className="font-medium text-[#273655]">
                                {new Date(bookingInfo.start_date).toLocaleDateString('ru-RU')}
                            </span>
                            {' '}по{' '}
                            <span className="font-medium text-[#273655]">
                                {new Date(bookingInfo.end_date).toLocaleDateString('ru-RU')}
                            </span>
                        </p>
                    ) : (
                        <p className="text-sm text-[#6B6B6B]">Бокс занят</p>
                    )}
                </div>
            )}

            {!isOccupied && (
                isPriceCalculating ? (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#273655] border-t-transparent" />
                        Расчёт...
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="text-[#6B6B6B]">Стоимость в месяц</span>
                            <span className="font-bold tabular-nums text-[#202422]">
                                {formatMoney(monthlyPrice)} ₸
                            </span>
                        </div>

                        <div className="border-t border-gray-200" />

                        <div className="flex items-center justify-between gap-3">
                            <span className="font-bold text-[#202422]">{periodLabel}</span>
                            <span className="text-xl font-bold tabular-nums text-[#202422] sm:text-2xl">
                                {formatMoney(finalIndividualTotal)} ₸
                            </span>
                        </div>

                        {discountNote ? (
                            <p className="text-sm font-medium text-[#31876D]">{discountNote}</p>
                        ) : null}

                        {promoSuccess && promoDiscount > 0 ? (
                            <div className="flex justify-between text-sm font-medium text-green-600">
                                <span className="flex items-center gap-1">
                                    <Tag className="h-4 w-4" />
                                    Скидка ({promoDiscountPercent}%):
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
                                    Промокод
                                </button>
                            ) : (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium text-[#273655]">Промокод</label>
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
                                                Скрыть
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
                                                placeholder="Введите промокод"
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
                                                aria-label="Удалить промокод"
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
                                                    'Применить'
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    {promoError && <p className="text-xs text-red-600">{promoError}</p>}
                                    {promoSuccess && (
                                        <p className="text-xs text-green-600">
                                            Промокод <strong>{promoCode}</strong> применён! Скидка {promoDiscountPercent}%
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )
            )}
        </div>
    );
}
