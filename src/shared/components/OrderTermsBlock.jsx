import React, { useMemo } from 'react';
import { Info } from 'lucide-react';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { FormSelect } from '@/shared/ui/FormSelect.jsx';
import {
  MONTH_LABELS,
  formatPaymentDate,
  formatPeriodLabel,
  isPaymentDateInPast,
  isPeriodInPast,
  parseAmountInput,
  sumRows,
} from '../lib/orderTerms';

const formatMoney = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
};

const MONTH_OPTIONS = MONTH_LABELS.map((label, i) => ({ value: String(i + 1), label }));

const yearOptions = (currentYear) =>
  Array.from({ length: 6 }, (_, i) => ({
    value: String(currentYear + i),
    label: String(currentYear + i),
  }));

const DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1}-е число`,
}));

/**
 * Блок «Условия заказа / оплаты» в окне оформления клиента.
 * Полностью управляемый: значения приходят из `value`, изменения — через `onChange`.
 *
 * @param {object} props
 * @param {{term: string|number, totalInput: string, firstMonth: number, firstYear: number, paymentDay: number, rows: Array}} props.value
 * @param {(patch: object) => void} props.onChange - точечные изменения полей
 * @param {(index: number, amount: string) => void} props.onRowAmountChange
 * @param {boolean} props.isCamera - камера хранения: срок в сутках, один платёж
 * @param {boolean} props.isPriceLoading - идёт пересчёт автостоимости
 * @param {object|null} props.booking - краткая сводка брони со страницы
 */
const OrderTermsBlock = ({
  value,
  onChange,
  onRowAmountChange,
  isCamera = false,
  isPriceLoading = false,
  booking = null,
}) => {
  const { term, totalInput, firstMonth, firstYear, paymentDay, rows } = value;

  const scheduleTotal = useMemo(() => sumRows(rows), [rows]);
  const currentYear = new Date().getFullYear();

  const firstPeriodInPast = !isCamera && rows.length > 0 && isPeriodInPast(rows[0].month, rows[0].year);
  const firstDateInPast =
    !isCamera &&
    rows.length > 0 &&
    !firstPeriodInPast &&
    isPaymentDateInPast(rows[0].year, rows[0].month, paymentDay);

  return (
    <div className="space-y-4 border-t border-gray-100 pt-4">
      <div className="flex items-center gap-2">
        <h3 className="text-base font-semibold text-[#202422]">Условия заказа / оплаты</h3>
        {isPriceLoading && (
          <span className="w-4 h-4 border-2 border-t-transparent border-[#31876D] rounded-full animate-spin" />
        )}
      </div>

      {booking && (
        <div className="rounded-2xl border border-[#31876D]/25 bg-[#31876D]/5 p-4 text-sm space-y-1 text-[#273655]">
          <p className="font-semibold text-[#202422]">Выбранный бокс</p>
          <div className="grid gap-1 sm:grid-cols-2">
            <div>
              <span className="text-gray-500">Склад: </span>
              {booking.warehouseName || '—'}
            </div>
            <div>
              <span className="text-gray-500">{isCamera ? 'Объём: ' : 'Бокс: '}</span>
              {isCamera ? `${booking.volume} м³` : booking.storageLabel || '—'}
            </div>
            {booking.warehouseAddress ? (
              <div className="sm:col-span-2">
                <span className="text-gray-500">Адрес: </span>
                {booking.warehouseAddress}
              </div>
            ) : null}
            <div className="sm:col-span-2">
              <span className="text-gray-500">Дата начала аренды: </span>
              {booking.startDateLabel || '—'}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            {isCamera ? 'Срок хранения (суток) *' : 'Срок аренды (мес.) *'}
          </Label>
          <Input
            type="number"
            min={1}
            max={isCamera ? 14 : 60}
            value={term}
            onChange={(e) => onChange({ term: e.target.value })}
            className="h-12 rounded-2xl border border-gray-200"
          />
          <p className="mt-1.5 text-xs text-gray-500">
            По умолчанию — срок из расчёта на странице. При изменении срока график и стоимость
            пересчитываются.
          </p>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">Общая стоимость (₸) *</Label>
          <Input
            value={totalInput}
            inputMode="decimal"
            onChange={(e) => onChange({ totalInput: e.target.value, totalTouched: true })}
            className="h-12 rounded-2xl border border-gray-200"
            placeholder="Напр. 120000"
          />
          <p className="mt-1.5 text-xs text-gray-500">
            {isCamera
              ? 'Один платёж за весь период хранения.'
              : 'При изменении суммы месяцы пересчитываются равными долями.'}
          </p>
        </div>

        {!isCamera && (
          <>
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">Первый месяц оплаты *</Label>
              <div className="flex gap-2">
                <FormSelect
                  value={String(firstMonth)}
                  onChange={(v) => onChange({ firstMonth: Number(v) })}
                  options={MONTH_OPTIONS}
                  triggerClassName="h-12 flex-1 rounded-2xl border border-gray-200 bg-white px-4 text-[#202422]"
                  contentClassName="rounded-2xl border border-gray-200"
                  itemClassName="rounded-xl"
                />
                <FormSelect
                  value={String(firstYear)}
                  onChange={(v) => onChange({ firstYear: Number(v) })}
                  options={yearOptions(currentYear)}
                  triggerClassName="h-12 w-28 rounded-2xl border border-gray-200 bg-white px-4 text-[#202422]"
                  contentClassName="rounded-2xl border border-gray-200"
                  itemClassName="rounded-xl"
                />
              </div>
              <p className="mt-1.5 text-xs text-gray-500">
                С какого месяца клиент видит график. Прошлые периоды не переносятся.
              </p>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">День оплаты *</Label>
              <FormSelect
                value={String(paymentDay)}
                onChange={(v) => onChange({ paymentDay: Number(v) })}
                options={DAY_OPTIONS}
                triggerClassName="h-12 w-full rounded-2xl border border-gray-200 bg-white px-4 text-[#202422]"
                contentClassName="rounded-2xl border border-gray-200 max-h-64"
                itemClassName="rounded-xl"
              />
              <p className="mt-1.5 text-xs text-gray-500">
                Одно число на весь заказ. В коротких месяцах — последний день месяца.
              </p>
            </div>
          </>
        )}
      </div>

      {firstPeriodInPast && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Первый месяц оплаты в прошлом. Выберите текущий или будущий месяц — прошлые периоды не переносим.
        </div>
      )}
      {firstDateInPast && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 flex gap-2">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Дата первого платежа ({formatPaymentDate(rows[0].year, rows[0].month, paymentDay)}) уже прошла —
            этот период сразу будет к оплате.
          </span>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
          <Label className="text-sm font-medium text-gray-700">
            {isCamera ? 'Платёж за период' : 'Платёж по месяцам'}
          </Label>
          <span className="text-sm text-[#202422]">
            Итого по графику: <span className="font-semibold">{formatMoney(scheduleTotal)} ₸</span>
          </span>
        </div>

        <div className="space-y-2 max-h-[min(420px,44vh)] overflow-y-auto pr-1">
          {rows.map((row, idx) => {
            const amount = parseAmountInput(row.amount);
            const invalid = !Number.isFinite(amount) || amount <= 0;
            return (
              <div
                key={`${row.year}-${row.month}-${idx}`}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-2xl bg-gray-50 border border-gray-100"
              >
                <div className="sm:col-span-4 text-sm font-medium text-[#202422]">
                  {formatPeriodLabel(row.month, row.year)}
                </div>
                <div className="sm:col-span-4 text-sm text-gray-600">
                  {isCamera
                    ? booking?.startDateLabel
                      ? `Оплата до ${booking.startDateLabel}`
                      : 'Оплата в дату начала'
                    : `Дата оплаты: ${formatPaymentDate(row.year, row.month, paymentDay)}`}
                </div>
                <div className="sm:col-span-4">
                  <Input
                    value={row.amount}
                    inputMode="decimal"
                    onChange={(e) => onRowAmountChange(idx, e.target.value)}
                    className={`h-10 rounded-xl text-sm ${
                      invalid ? 'border-red-300 bg-red-50' : 'border-gray-200'
                    }`}
                    placeholder="0"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Сумму любого месяца можно изменить вручную — общая стоимость пересчитается по графику.
          Все периоды создаются со статусом «К оплате»: клиент оплатит их в личном кабинете.
        </p>
      </div>
    </div>
  );
};

export default OrderTermsBlock;
