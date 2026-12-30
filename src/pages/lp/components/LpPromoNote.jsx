import React from 'react';
import { BadgePercent } from 'lucide-react';
import { FIRST_MONTH_PROMO_ENABLED } from '@/shared/promo/firstMonthPromo.js';

const LP_PROMO_TEXT = 'Скидка 50% на первый месяц при договоре от 2 месяцев';

export default function LpPromoNote({ variant = 'form', className = '' }) {
  if (!FIRST_MONTH_PROMO_ENABLED) return null;

  const tone =
    variant === 'hero'
      ? 'border-white/25 bg-white/15 text-white backdrop-blur'
      : 'border-[#31876D]/25 bg-[#E3F0EB] text-[#1F5E4B]';

  return (
    <p
      className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-semibold leading-snug sm:px-4 sm:py-2.5 sm:text-sm ${tone} ${className}`}
    >
      <BadgePercent size={18} className="shrink-0" aria-hidden />
      <span>{LP_PROMO_TEXT}</span>
    </p>
  );
}
