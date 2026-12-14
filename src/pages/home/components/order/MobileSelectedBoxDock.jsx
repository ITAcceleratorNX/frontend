import React from 'react';
import SelectedBoxCard from './SelectedBoxCard.jsx';
import CloudMonthStepper from './CloudMonthStepper.jsx';
import { getMonthLabel } from '@/shared/lib/utils/monthLabel';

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
}) {
  if (!storage || storage.status !== 'VACANT') return null;

  const monthsNumber = Math.max(1, parseInt(individualMonths, 10) || 1);
  const periodLabel = `За ${getMonthLabel(monthsNumber)}`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[120] border-t border-[#e5e9ed] bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.12)] backdrop-blur lg:hidden">
      <div className="mx-auto max-w-lg space-y-2 [&_.mb-5]:mb-2 [&_.sm\\:mb-6]:mb-2">
        <SelectedBoxCard storage={storage} selectedWarehouse={selectedWarehouse} />
        <CloudMonthStepper
          layout="inline"
          label="Срок аренды"
          value={individualMonths}
          onChange={setIndividualMonths}
        />
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[#6B6B6B]">{periodLabel}</p>
            <p className="text-xl font-bold text-[#202422]">{formatMoney(finalIndividualTotal)}</p>
          </div>
          <button
            type="button"
            onClick={onBook}
            disabled={isSubmittingOrder || !bookingReady}
            className={`min-w-[160px] rounded-3xl px-5 py-3 text-sm font-semibold text-white transition-opacity ${
              bookingReady
                ? 'bg-[#31876D] hover:opacity-90'
                : 'cursor-not-allowed bg-[#31876D]/40'
            }`}
          >
            {isSubmittingOrder ? 'Создание…' : 'Забронировать бокс'}
          </button>
        </div>
      </div>
    </div>
  );
}
