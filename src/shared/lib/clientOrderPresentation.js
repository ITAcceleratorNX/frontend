import { CONTRACT_EXPIRY_STATUS, getOrderContractExpiry } from './orderContractExpiry.js';

const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export const formatClientMoney = (value) => {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—';
  return `${Number(value).toLocaleString('ru-RU')} ₸`;
};

export const formatPaymentPeriod = (payment) =>
  MONTHS[Number(payment.month) - 1] && payment.year
    ? `${MONTHS[Number(payment.month) - 1]} ${payment.year}`
    : 'Период не указан';

const periodIndex = (payment) => {
  const month = Number(payment.month),
    year = Number(payment.year);
  return Number.isInteger(month) && month >= 1 && month <= 12 && Number.isInteger(year) && year > 0
    ? year * 12 + month - 1
    : Number.POSITIVE_INFINITY;
};

export const sortClientPayments = (payments) =>
  [...payments].sort((a, b) => periodIndex(a) - periodIndex(b));

// Show a window near the current period, keeping older and undated entries
// available through «Показать все». Never derive payments from a current tariff.
export const getRelevantPayments = (payments, now = new Date(), limit = 4) => {
  const sorted = sortClientPayments(payments);
  const current = now.getFullYear() * 12 + now.getMonth();
  const next = sorted.findIndex((payment) => periodIndex(payment) >= current);
  const start = Math.max(
    0,
    Math.min(next === -1 ? sorted.length - limit : next - 1, sorted.length - limit),
  );
  return sorted.slice(start, start + limit);
};

export const getClientPaymentType = (order) =>
  order.payment_type || ((order.order_payment?.length ?? 0) > 1 ? 'MONTHLY' : 'FULL');

export const getSavedMonthlyPayment = (order, now = new Date()) => {
  if (getClientPaymentType(order) !== 'MONTHLY') return null;
  const schedule = sortClientPayments(order.order_payment || []).filter((payment) =>
    Number.isFinite(periodIndex(payment)),
  );
  const current = now.getFullYear() * 12 + now.getMonth();
  return schedule.find((payment) => periodIndex(payment) >= current) || schedule.at(-1) || null;
};

export const sortClientActiveOrders = (orders) => {
  const weight = {
    [CONTRACT_EXPIRY_STATUS.EXPIRED]: 0,
    [CONTRACT_EXPIRY_STATUS.ENDING_SOON]: 1,
    [CONTRACT_EXPIRY_STATUS.OK]: 2,
    [CONTRACT_EXPIRY_STATUS.NO_END_DATE]: 3,
  };
  return [...orders].sort((a, b) => {
    const ea = getOrderContractExpiry(a),
      eb = getOrderContractExpiry(b);
    return (
      (weight[ea.status] ?? 9) - (weight[eb.status] ?? 9) ||
      (ea.daysRemaining ?? Infinity) - (eb.daysRemaining ?? Infinity) ||
      Number(a.id) - Number(b.id)
    );
  });
};

export const getClientDaysLabel = (expiry) => {
  const days = expiry.daysRemaining;
  if (!Number.isFinite(days)) return 'Дата окончания не указана';
  if (days === 0) return 'Истекает сегодня';
  const n = Math.abs(days),
    mod = n % 100;
  const word =
    mod >= 11 && mod <= 14
      ? 'дней'
      : n % 10 === 1
        ? 'день'
        : n % 10 >= 2 && n % 10 <= 4
          ? 'дня'
          : 'дней';
  return days < 0 ? `Истёк ${n} ${word} назад` : `Осталось ${n} ${word}`;
};

export const clientPaymentStatus = (status) => {
  if (status === 'PAID') return { label: 'Оплачено', tone: 'success' };
  if (status === 'MANUAL') return { label: 'Ожидает оплаты', tone: 'warning' };
  if (status === 'UNPAID') return { label: 'Не оплачено', tone: 'danger' };
  if (status === 'CANCELED' || status === 'CANCELLED')
    return { label: 'Отменено', tone: 'neutral' };
  return { label: status || 'Нет данных', tone: 'neutral' };
};
