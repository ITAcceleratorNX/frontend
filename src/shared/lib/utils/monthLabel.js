import { DEFAULT_LOCALE, translate } from '@/shared/i18n/dictionary.js';

/**
 * Склонение слова «месяц» / «ай» для количества месяцев.
 * @param {number|string} months
 * @param {import('@/shared/i18n/dictionary.js').LocaleCode} [locale]
 */
export function getMonthWord(months, locale = DEFAULT_LOCALE) {
  const num = parseInt(months, 10);
  if (locale === 'kk') return translate(locale, 'month.unit1');
  if (num === 1) return translate(locale, 'month.unit1');
  if (num >= 2 && num <= 4) return translate(locale, 'month.unit2');
  return translate(locale, 'month.unit5');
}

/**
 * @param {number|string} months
 * @param {import('@/shared/i18n/dictionary.js').LocaleCode} [locale]
 */
export const getMonthLabel = (months, locale = DEFAULT_LOCALE) => {
  const num = parseInt(months, 10);
  return `${num} ${getMonthWord(num, locale)}`;
};

/**
 * Название календарного месяца (1–12).
 * @param {number} month 1-based
 * @param {import('@/shared/i18n/dictionary.js').LocaleCode} [locale]
 */
export function getMonthName(month, locale = DEFAULT_LOCALE) {
  return translate(locale, `month.${month}`, String(month));
};

/**
 * Подпись периода «За N месяцев».
 */
export function getPeriodLabel(monthsNumber, locale = DEFAULT_LOCALE) {
  const n = monthsNumber > 0 ? monthsNumber : 0;
  if (n <= 0) return translate(locale, 'booking.forTerm');
  const forPrefix = translate(locale, 'booking.forPeriod');
  const label = getMonthLabel(n, locale);
  return forPrefix ? `${forPrefix} ${label}` : label;
}
