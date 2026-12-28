import React from 'react';
import SelectedBoxCard from './SelectedBoxCard.jsx';
import CloudMonthStepper from './CloudMonthStepper.jsx';
import { X } from 'lucide-react';
import { getMonthLabel, getPeriodLabel } from '@/shared/lib/utils/monthLabel';
import { useLocale } from '@/shared/context/LocaleContext.jsx';
import { formatMessage } from '@/shared/i18n/formatMessage.js';

function formatMoney(value) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  return `${Math.round(Number(value)).toLocaleString('ru-RU')} ₸`;
}

/**
 * Mobile bottom panel for selected box (Figma: Схема склада · Mobile — бокс выбран).
 */
export default function MobileSelectedBoxDock({
  storage,
  selectedWarehouse,
  individualMonths,
  setIndividualMonths,
  finalIndividualTotal,
  isSubmittingOrder,
  bookingReady,
  onBook,
  monthlyPrice = null,
  discountPercent = 0,
  onClose,
}) {
  const { locale, t } = useLocale();

  if (!storage || storage.status !== 'VACANT') return null;

  const monthsNumber = Math.max(1, parseInt(individualMonths, 10) || 1);
  const periodLabel = getPeriodLabel(monthsNumber, locale);

  const discountNote =
    discountPercent > 0
      ? formatMessage(t('booking.discountPayFull'), {
          months: getMonthLabel(monthsNumber, locale),
          percent: discountPercent,
        })
      : null;

  // Figma «Схема склада · Mobile — бокс выбран»: нижняя шторка с ручкой и крестиком
  return (
    <div className="fixed inset-x-0 bottom-0 z-[120] rounded-t-[24px] bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_40px_rgba(0,0,0,0.14)] lg:hidden">
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#D9DEDB]" aria-hidden />
      <div className="relative mx-auto max-w-lg space-y-3 [&_.mb-5]:mb-0 [&_.sm\\:mb-6]:mb-0 [&>div:first-of-type>div]:border-0 [&>div:first-of-type>div]:p-0 [&>div:first-of-type>div]:pr-10">
        <div>
          <SelectedBoxCard storage={storage} selectedWarehouse={selectedWarehouse} />
          {monthlyPrice != null ? (
            <p className="mt-1 pl-[116px] sm:pl-[136px] text-sm font-bold text-[#31876D]">
              {formatMoney(monthlyPrice)} {t('formats.unit.month')}
            </p>
          ) : null}
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F3F2] text-[#202422] hover:!translate-y-0 hover:!shadow-none"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
        <CloudMonthStepper
          layout="inline"
          label={t('booking.rentTerm')}
          value={individualMonths}
          onChange={setIndividualMonths}
        />
        <div className="border-t border-[#E3E8E5] pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-[#202422]">{periodLabel}</p>
            <p className="text-2xl font-bold tabular-nums text-[#202422]">{formatMoney(finalIndividualTotal)}</p>
          </div>
          {discountNote ? <p className="mt-1 text-xs text-[#31876D]">{discountNote}</p> : null}
        </div>
        <button
          type="button"
          onClick={onBook}
          disabled={isSubmittingOrder || !bookingReady}
          className={`h-12 w-full rounded-full px-5 text-base font-semibold text-white transition-colors ${
            bookingReady ? 'bg-[#31876D] hover:bg-[#2a7260]' : 'cursor-not-allowed bg-[#31876D]/40'
          }`}
        >
          {isSubmittingOrder ? t('booking.creating') : t('booking.bookBox')}
        </button>
      </div>
    </div>
  );
}