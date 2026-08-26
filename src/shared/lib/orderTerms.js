/**
 * Ручные условия заказа (блок «Условия заказа / оплаты» при оформлении клиента менеджером).
 * Чистые функции: срок → график, общая стоимость → суммы по месяцам, день оплаты → даты платежей.
 * Зеркалят правила бэкенда (`manualOrderSchedule.js` + `ManualOrderTerms.dto.js`).
 */

export const MONTH_LABELS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

export const MAX_TERM_MONTHS = 60;
export const MAX_CAMERA_DAYS = 14;

/** «Сентябрь 2026» */
export const formatPeriodLabel = (month, year) => `${MONTH_LABELS[month - 1] ?? month} ${year}`;

/** Число, введённое менеджером («10 000», «10000,50») → number или NaN. */
export const parseAmountInput = (value) => {
  if (value === null || value === undefined) return NaN;
  const normalized = String(value).replace(/\s/g, '').replace(',', '.');
  if (normalized === '') return NaN;
  return Number(normalized);
};

/** Сумма графика с округлением до копеек. */
export const sumRows = (rows) =>
  Number(
    (rows || [])
      .reduce((sum, row) => {
        const amount = parseAmountInput(row.amount);
        return sum + (Number.isFinite(amount) ? amount : 0);
      }, 0)
      .toFixed(2)
  );

/**
 * Делит общую стоимость на равные доли в целых тенге; остаток округления — в последний месяц.
 * 120 000 / 12 → 10 000 × 12; 100 000 / 3 → 33 333, 33 333, 33 334.
 */
export const splitTotalEvenly = (total, months) => {
  const count = Math.max(1, Math.trunc(months));
  const amount = Number(total);
  if (!Number.isFinite(amount) || amount <= 0) {
    return new Array(count).fill(0);
  }
  const per = Math.floor(amount / count);
  const parts = new Array(count).fill(per);
  const remainder = Number((amount - per * count).toFixed(2));
  parts[count - 1] = Number((per + remainder).toFixed(2));
  return parts;
};

/** Период на N месяцев вперёд от (month, year). */
export const shiftPeriod = (month, year, offset) => {
  const index = year * 12 + (month - 1) + offset;
  return { month: (index % 12) + 1, year: Math.floor(index / 12) };
};

/** Порядковый номер месяца — для сравнения периодов. */
export const periodIndex = (month, year) => year * 12 + (month - 1);

/**
 * График: `months` строк подряд от первого месяца оплаты, суммы — равные доли общей стоимости.
 */
export const buildScheduleRows = ({ months, total, firstMonth, firstYear }) => {
  const amounts = splitTotalEvenly(total, months);
  return amounts.map((amount, i) => {
    const period = shiftPeriod(firstMonth, firstYear, i);
    return { month: period.month, year: period.year, amount: String(amount) };
  });
};

/** Сдвигает периоды графика к новому первому месяцу, сохраняя суммы. */
export const rebaseSchedulePeriods = (rows, firstMonth, firstYear) =>
  (rows || []).map((row, i) => {
    const period = shiftPeriod(firstMonth, firstYear, i);
    return { ...row, month: period.month, year: period.year };
  });

/**
 * Дата платежа за период: день оплаты в этом месяце.
 * Если в месяце меньше дней — последний день месяца (31 февраля → 28/29).
 */
export const resolvePaymentDate = (year, month, day) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(Math.max(Math.trunc(Number(day)) || 1, 1), daysInMonth);
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
};

/** «15.09.2026» */
export const formatPaymentDate = (year, month, day) => {
  const ymd = resolvePaymentDate(year, month, day);
  const [y, m, d] = ymd.split('-');
  return `${d}.${m}.${y}`;
};

/** Первый день месяца в прошлом относительно текущего календарного месяца. */
export const isPeriodInPast = (month, year, now = new Date()) =>
  periodIndex(month, year) < periodIndex(now.getMonth() + 1, now.getFullYear());

/** Дата платежа уже прошла (период сразу станет «к оплате»). */
export const isPaymentDateInPast = (year, month, day, now = new Date()) => {
  const ymd = resolvePaymentDate(year, month, day);
  const todayYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  return ymd < todayYmd;
};

/**
 * Проверяет условия перед отправкой на бэкенд.
 * @returns {string|null} текст ошибки или null
 */
export const validateOrderTerms = ({ rows, term, isCamera, now = new Date() }) => {
  const count = Math.trunc(Number(term));
  if (!Number.isFinite(count) || count < 1) {
    return isCamera ? 'Укажите срок хранения в сутках' : 'Укажите срок аренды в месяцах';
  }
  if (isCamera && count > MAX_CAMERA_DAYS) {
    return `Максимальный срок камеры хранения — ${MAX_CAMERA_DAYS} суток`;
  }
  if (!isCamera && count > MAX_TERM_MONTHS) {
    return `Максимальный срок аренды — ${MAX_TERM_MONTHS} мес.`;
  }
  if (!rows || rows.length === 0) {
    return 'График платежей пуст';
  }
  if (!isCamera && rows.length !== count) {
    return `График должен содержать ${count} мес.`;
  }
  for (const row of rows) {
    const amount = parseAmountInput(row.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return `Укажите корректную сумму за ${formatPeriodLabel(row.month, row.year)}`;
    }
  }
  if (!isCamera && isPeriodInPast(rows[0].month, rows[0].year, now)) {
    return 'Первый месяц оплаты не может быть в прошлом';
  }
  if (sumRows(rows) <= 0) {
    return 'Общая стоимость должна быть больше нуля';
  }
  return null;
};

/** Строки графика для API: числовые суммы без форматирования. */
export const toApiScheduleRows = (rows) =>
  rows.map((row) => ({
    month: Number(row.month),
    year: Number(row.year),
    amount: parseAmountInput(row.amount),
  }));
