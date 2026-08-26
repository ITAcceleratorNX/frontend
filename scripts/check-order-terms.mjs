/**
 * Проверка правил блока «Условия заказа / оплаты» (ручные условия заказа при оформлении клиента).
 * Во фронтенде нет тест-раннера, поэтому правила проверяются запускаемым скриптом:
 *   npm run check:order-terms
 * Серверные правила покрыты jest-тестами бэкенда (manualOrderSchedule/ManualOrderTerms).
 */
import * as M from '../src/shared/lib/orderTerms.js';

let failed = 0;
const eq = (actual, expected, msg) => {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) { console.error(`❌ ${msg}\n   ожидалось ${e}\n   получено  ${a}`); failed++; }
  else console.log('  ✓', msg);
};

console.log('ТЗ, п.7: срок 12 мес., общая стоимость 120 000 ₸');
const rows = M.buildScheduleRows({ months: 12, total: 120000, firstMonth: 9, firstYear: 2026 });
eq(rows.length, 12, '12 строк графика');
eq(rows.map(r => Number(r.amount)), new Array(12).fill(10000), 'по 10 000 ₸ в месяц');
eq(rows[0], { month: 9, year: 2026, amount: '10000' }, 'первый месяц — сентябрь 2026');
eq(rows[11], { month: 8, year: 2027, amount: '10000' }, 'последний месяц — август 2027');
eq(M.sumRows(rows), 120000, 'сумма графика = 120 000 ₸');

console.log('\nОстаток округления уходит в последний месяц');
const odd = M.buildScheduleRows({ months: 3, total: 100000, firstMonth: 1, firstYear: 2027 });
eq(odd.map(r => Number(r.amount)), [33333, 33333, 33334], '100 000 / 3 = 33 333 + 33 333 + 33 334');
eq(M.sumRows(odd), 100000, 'сумма сходится до тенге');

console.log('\nРучная правка месяца (ТЗ: октябрь 8 000, ноябрь 12 000)');
const manual = [...rows];
manual[1] = { ...manual[1], amount: '8000' };
manual[2] = { ...manual[2], amount: '12000' };
eq(M.sumRows(manual), 120000, 'перераспределение внутри графика не меняет итог (−2000 +2000)');
const raised = [...manual];
raised[3] = { ...raised[3], amount: '15000' };
eq(M.sumRows(raised), 125000, 'увеличение месяца поднимает общий итог до 125 000 ₸');

console.log('\nДень оплаты 15-го числа');
eq(M.formatPaymentDate(2026, 9, 15), '15.09.2026', 'сентябрь — 15.09.2026');
eq(M.resolvePaymentDate(2026, 2, 31), '2026-02-28', '31-е в феврале → 28.02');
eq(M.resolvePaymentDate(2028, 2, 31), '2028-02-29', '31-е в феврале високосного года → 29.02');
eq(M.resolvePaymentDate(2026, 4, 31), '2026-04-30', '31-е в апреле → 30.04');

console.log('\nСмена первого месяца оплаты сохраняет суммы');
const rebased = M.rebaseSchedulePeriods(manual, 11, 2026);
eq(rebased.map(r => `${r.month}.${r.year}`).slice(0, 3), ['11.2026', '12.2026', '1.2027'], 'периоды сдвинулись на ноябрь 2026');
eq(rebased.map(r => r.amount), manual.map(r => r.amount), 'суммы не изменились');

console.log('\nВалидация перед отправкой');
eq(M.validateOrderTerms({ rows, term: 12, isCamera: false, now: new Date('2026-08-26') }), null, 'корректные условия проходят');
eq(M.validateOrderTerms({ rows, term: 11, isCamera: false, now: new Date('2026-08-26') }), 'График должен содержать 11 мес.', 'срок и число строк должны совпадать');
eq(
  M.validateOrderTerms({ rows: M.buildScheduleRows({ months: 2, total: 1000, firstMonth: 1, firstYear: 2020 }), term: 2, isCamera: false, now: new Date('2026-08-26') }),
  'Первый месяц оплаты не может быть в прошлом',
  'прошлый месяц отклоняется'
);
const zeroRow = [{ month: 9, year: 2026, amount: '0' }];
eq(M.validateOrderTerms({ rows: zeroRow, term: 1, isCamera: false, now: new Date('2026-08-26') }), 'Укажите корректную сумму за Сентябрь 2026', 'нулевая сумма отклоняется');
eq(M.validateOrderTerms({ rows: [{ month: 9, year: 2026, amount: '21000' }], term: 15, isCamera: true, now: new Date('2026-08-26') }), 'Максимальный срок камеры хранения — 14 суток', 'камера: максимум 14 суток');

console.log('\nВвод суммы с пробелами и запятой');
eq(M.parseAmountInput('10 000,50'), 10000.5, '«10 000,50» → 10000.5');
eq(M.toApiScheduleRows([{ month: '9', year: '2026', amount: '10 000' }]), [{ month: 9, year: 2026, amount: 10000 }], 'строки для API — числа');

console.log(failed ? `\n❌ Провалов: ${failed}` : '\n✅ Все проверки фронтовых правил пройдены');
process.exit(failed ? 1 : 0);
