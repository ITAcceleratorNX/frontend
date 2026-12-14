import assert from 'node:assert/strict';
import {
  clientPaymentStatus, formatClientMoney, getRelevantPayments,
  getSavedMonthlyPayment, sortClientActiveOrders,
} from '../src/shared/lib/clientOrderPresentation.js';

const now = new Date(2026, 11, 14);
const schedule = [
  { id: 1, year: 2026, month: 11, amount: '24000', status: 'PAID' },
  { id: 2, year: 2026, month: 12, amount: '8000', status: 'MANUAL' },
  { id: 3, year: 2027, month: 1, amount: '12000', status: 'UNPAID' },
  { id: 4, year: 2027, month: 2, amount: '33333.50', status: 'UNPAID' },
  { id: 5, year: 2027, month: 3, amount: '0', status: 'CANCELED' },
];
const original = structuredClone(schedule);
assert.equal(getSavedMonthlyPayment({ payment_type: 'MONTHLY', order_payment: schedule, total_price: 999999 }, now).amount, '8000');
assert.equal(getSavedMonthlyPayment({ payment_type: 'MONTHLY', order_payment: [], total_price: 120000, start_date: '2026-01-01', end_date: '2027-01-01' }, now), null);
assert.equal(getSavedMonthlyPayment({ payment_type: 'FULL', order_payment: schedule }, now), null);
assert.deepEqual(getRelevantPayments([...schedule].reverse(), now).map((payment) => payment.id), [1, 2, 3, 4]);
assert.deepEqual(getRelevantPayments(schedule, new Date(2030, 0, 1)).map((payment) => payment.id), [2, 3, 4, 5]);
assert.deepEqual(schedule, original, 'Display helpers must not modify saved payments');
assert.equal(formatClientMoney(null), '—');
assert.equal(formatClientMoney('bad'), '—');
assert.equal(formatClientMoney(0), '0 ₸');
assert.match(formatClientMoney('33333.50'), /33\s333,5 ₸/);
assert.equal(clientPaymentStatus('MANUAL').label, 'Ожидает оплаты');
assert.equal(clientPaymentStatus('CANCELED').label, 'Отменено');
assert.equal(clientPaymentStatus(null).label, 'Нет данных');
const orders = [
  { id: 1, contract_expiry_status: 'OK', contract_days_remaining: 100 },
  { id: 2, contract_expiry_status: 'ENDING_SOON', contract_days_remaining: 3 },
  { id: 3, contract_expiry_status: 'EXPIRED', contract_days_remaining: -2 },
  { id: 4, contract_expiry_status: 'NO_END_DATE' },
];
assert.deepEqual(sortClientActiveOrders(orders).map((order) => order.id), [3, 2, 1, 4]);
assert.deepEqual(orders.map((order) => order.id), [1, 2, 3, 4]);
console.log('PASS client profile: saved individual amounts, no tariff fallback, relevant periods, history, statuses and expiry priority');
