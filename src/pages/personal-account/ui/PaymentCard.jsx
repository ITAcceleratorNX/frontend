import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import { useDownloadPaymentReceipt, useCreateManualPayment } from '../../../shared/lib/hooks/use-payments';
import { showSuccessToast } from '../../../shared/lib/toast';
import StorageBadge from "../../../../src/pages/personal-account/ui/StorageBadge.jsx";
import PaymentDisabledModal from '../../../shared/components/PaymentDisabledModal';
import { usePaymentSettings } from '../../../shared/lib/hooks/use-payments';
import { formatCalendarDateLong, formatCalendarDate } from '../../../shared/lib/utils/date';
import {
  isCurrentPeriodPaidButOrderUnpaid,
  getCurrentBillingPeriod,
  areAllPeriodsPaid,
} from '../../../shared/lib/orderPaymentStatus';

const getStorageTypeText = (type) => {
  if (type === 'INDIVIDUAL') {
    return 'Индивидуальное';
  } else if (type === 'CLOUD') {
    return 'Облачное';
  } else if (type === 'CAMERA') {
    return 'Камера хранения';
  }
  return type;
};

const getVolumeUnit = (storageType) => {
  return storageType === 'INDIVIDUAL' ? 'м²' : 'м³';
};

const formatDate = (dateString) => {
  if (!dateString) return 'Не указана';
  const formatted = formatCalendarDateLong(dateString);
  return formatted ? `${formatted} г.` : 'Некорректная дата';
};

const formatPrice = (price) => {
  if (!price) return '0';
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return numPrice.toLocaleString('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

const getMonthName = (month) => {
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  return months[month - 1] || month;
};

const PaymentCard = ({ order, embeddedMobile = false, isHighlighted = false }) => {
  const [isPaymentsExpanded, setIsPaymentsExpanded] = useState(false);

  useEffect(() => {
    if (isHighlighted) setIsPaymentsExpanded(true);
  }, [isHighlighted]);
  const [isPaymentDisabledModalOpen, setIsPaymentDisabledModalOpen] = useState(false);
  const { data: paymentSettings } = usePaymentSettings();
  const isOnlinePaymentEnabled = paymentSettings?.online_payment_enabled;

  // Определяем текущий месяц и год
  const now = new Date();
  const currentMonth = now.getMonth() + 1; // месяцы в JS с 0, а в данных с 1
  const currentYear = now.getFullYear();

  // Платежи по возрастанию периода (дата платежа → месяц/год)
  const payments = [...(order.order_payment || [])].sort((a, b) => {
    if (a.billing_period_start && b.billing_period_start) {
      return String(a.billing_period_start).localeCompare(String(b.billing_period_start));
    }
    if (a.year !== b.year) return a.year - b.year;
    return a.month - b.month;
  });

  // Всегда видимый платёж: текущий биллинг-период, иначе ближайший неоплаченный,
  // иначе платёж текущего календарного месяца (график может начинаться в будущем).
  const currentPayment =
    getCurrentBillingPeriod(order, now) ||
    payments.find((payment) => payment.status === 'UNPAID' || payment.status === 'MANUAL') ||
    payments.find((payment) => payment.month === currentMonth && payment.year === currentYear);
  const otherPayments = payments.filter((payment) => payment.id !== currentPayment?.id);

  // Определяем фон карточки: зеленый градиент только когда закрыты все периоды заказа
  // (payment_status = PAID означает лишь отсутствие наступившей задолженности)
  const getCardBackground = () => {
    if (order?.payment_status !== 'PAID' || !areAllPeriodsPaid(order)) {
      return 'bg-[#999999]';
    }
    return 'bg-gradient-to-b from-[#00A991] to-[#004743]'; // Зеленый градиент для оплаченных
  };

  const cardBackground = getCardBackground();

  const createManualPaymentMutation = useCreateManualPayment();
  const downloadReceiptMutation = useDownloadPaymentReceipt();

  const handlePay = (payment) => {
    if (!isOnlinePaymentEnabled) {
      setIsPaymentDisabledModalOpen(true);
      return;
    }
    if (payment.payment_page_url) {
      window.open(payment.payment_page_url, '_blank');
      return;
    }
    createManualPaymentMutation.mutate(payment.id);
  };

  const handleDownloadReceipt = (paymentId) => {
    downloadReceiptMutation.mutate(paymentId);
  };

  // Компонент для рендеринга одного платежа
  const renderPayment = (payment) => (
    <div key={payment.id} className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-lg font-semibold mb-1">
          {getMonthName(payment.month)} {payment.year}
        </p>
        {payment.billing_period_start && (
          <p className="text-white/80 text-xs mb-1">
            {payment.status === 'PAID' ? 'Период с' : 'Дата оплаты:'}{' '}
            {formatCalendarDate(payment.billing_period_start)}
          </p>
        )}
        <p className="text-2xl font-bold">{formatPrice(payment.amount)} 〒</p>
      </div>
      <div className="flex flex-col items-end gap-2">
        {payment.status === 'PAID' ? (
          <>
            <button
              className="px-4 py-2 bg-white rounded-3xl text-xs font-medium text-gray-700"
            >
              Оплачено
            </button>
            <button
              onClick={() => handleDownloadReceipt(payment.id)}
              disabled={downloadReceiptMutation.isPending}
              className="text-white/90 text-xs font-medium hover:text-white transition-colors underline"
            >
              Скачать PDF - чек
            </button>
          </>
        ) : payment.status === 'MANUAL' ? (
          <>
            <button
              onClick={() => handlePay(payment)}
              disabled={createManualPaymentMutation.isLoading}
              className="px-4 py-2 bg-white rounded-3xl text-xs font-medium text-gray-700 hover:bg-white/90 transition-colors"
            >
              Оплатить
            </button>
          </>
        ) : payment.status === 'UNPAID' && (order.status === 'PROCESSING' || order.status === 'ACTIVE') ? (
          <>
            <button
              onClick={() => handlePay(payment)}
              disabled={createManualPaymentMutation.isLoading}
              className="px-4 py-2 bg-white rounded-3xl text-xs font-medium text-gray-700 hover:bg-white/90 transition-colors"
            >
              Оплатить
            </button>
          </>
        ) : null}
      </div>
    </div>
  );

  return (
    <div
      id={`payment-order-${order.id}`}
      className={`${cardBackground} rounded-3xl text-white relative overflow-hidden shadow-lg min-w-0 scroll-mt-24 transition-[box-shadow] duration-300 ${embeddedMobile ? 'p-3 min-[360px]:p-4' : 'p-6'} ${
        isHighlighted ? 'ring-4 ring-[#00A991] ring-offset-2 ring-offset-gray-50 z-[1]' : ''
      }`}
    >
      {order.status === 'ACTIVE' && order.payment_status !== 'PAID' && isCurrentPeriodPaidButOrderUnpaid(order) && (
        <div className={`flex flex-wrap items-center gap-1.5 min-[360px]:gap-2 ${embeddedMobile ? 'mb-3 min-[360px]:mb-4' : 'mb-6'}`}>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-xs font-medium text-gray-700">
            <CheckCircle className="w-3.5 h-3.5 text-gray-500" />
            Оплачен текущий период
          </span>
        </div>
      )}

      {/* Заголовок заказа */}
      <div className={`flex items-start justify-between gap-2 ${embeddedMobile ? 'mb-3 min-[360px]:mb-4' : 'mb-6'}`}>
        <div className="flex-1 min-w-0 overflow-hidden">
          <h3 className={`font-bold mb-2 truncate ${embeddedMobile ? 'text-base min-[360px]:text-lg' : 'text-2xl'}`}>Заказ №{order.id}</h3>
          <p className="text-xs text-white/90 mb-1">Создан: {formatDate(order.created_at)}</p>
          <p className="text-sm text-white/90 mb-1">Тип: {getStorageTypeText(order.storage?.storage_type || order.storage_type || 'INDIVIDUAL')}</p>
          <p className="text-sm text-white/90">Объем: {order.total_volume || order.volume} {getVolumeUnit(order.storage?.storage_type || order.storage_type || 'INDIVIDUAL')}</p>
        </div>
        
        {/* Белый квадрат с идентификатором бокса */}
        <StorageBadge order={order} embeddedMobile={embeddedMobile} />
      </div>

      {/* Платежи по месяцам */}
      <div className={embeddedMobile ? 'mb-3 min-[360px]:mb-4' : 'mb-6'}>
        <h4 className="text-[#D3D3D3] text-xs font-medium mb-4">
          {payments.length === 1 ? 'Платёж за период' : 'Платежи по месяцам'}
        </h4>
        <div className="space-y-4">
          {/* Текущий платеж - всегда видимый */}
          {currentPayment && renderPayment(currentPayment)}

          {/* Остальные платежи - в expand/collapse */}
          {otherPayments.length > 0 && (
            <>
              <div className="flex justify-end mt-2">
                <button
                    onClick={() => setIsPaymentsExpanded(!isPaymentsExpanded)}
                    className="text-[#D3D3D3] text-xs font-medium hover:text-[#D3D3D3]/80 transition-colors flex items-center gap-2"
                >
                  {isPaymentsExpanded ? (
                      <>
                        Все платежи
                        <ChevronUp className="w-3 h-3" />
                      </>
                  ) : (
                      <>
                        Все платежи
                        <ChevronDown className="w-3 h-3" />
                      </>
                  )}
                </button>
              </div>
              {isPaymentsExpanded && (
                <div className="space-y-4">
                  {otherPayments.map((payment) => renderPayment(payment))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <PaymentDisabledModal open={isPaymentDisabledModalOpen} onOpenChange={setIsPaymentDisabledModalOpen} />
    </div>
  );
};

export default PaymentCard;

