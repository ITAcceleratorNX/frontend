import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Dialog from '@radix-ui/react-dialog';
import { AlertCircle, ChevronDown, ChevronUp, Loader2, X } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { paymentsApi } from '../../../shared/api/paymentsApi';
import { ordersApi } from '../../../shared/api/ordersApi';
import { warehouseApi } from '../../../shared/api/warehouseApi';
import { useTheme } from '../../../shared/context/ThemeContext';
import { getOrderStatusText } from '../../../shared/lib/types/orders';
import { formatCalendarDate } from '../../../shared/lib/utils/date';
import {
  CONTRACT_EXPIRY_STATUS,
  getOrderContractExpiry,
} from '../../../shared/lib/orderContractExpiry';
import {
  clientPaymentStatus,
  formatClientMoney,
  formatPaymentPeriod,
  getClientDaysLabel,
  getClientPaymentType,
  getRelevantPayments,
  getSavedMonthlyPayment,
  sortClientActiveOrders,
  sortClientPayments,
} from '../../../shared/lib/clientOrderPresentation';
import OrderDetailView from './OrderDetailView';

const STORAGE_LABELS = {
  INDIVIDUAL: 'Индивидуальное',
  CLOUD: 'Облачное',
  CAMERA: 'Камера хранения',
};

function Status({ children, tone = 'neutral' }) {
  return <span className={`manager-badge manager-status-${tone}`}>{children}</span>;
}

function PaymentStatus({ status }) {
  const { label, tone } = clientPaymentStatus(status);
  return <Status tone={tone}>{label}</Status>;
}

function OrderCard({ order, warehouseName, onOpen }) {
  const expiry = getOrderContractExpiry(order);
  const monthlyPayment = getSavedMonthlyPayment(order);
  const expiryTone =
    expiry.status === CONTRACT_EXPIRY_STATUS.EXPIRED
      ? 'danger'
      : expiry.status === CONTRACT_EXPIRY_STATUS.ENDING_SOON
        ? 'warning'
        : expiry.status === CONTRACT_EXPIRY_STATUS.OK
          ? 'success'
          : 'neutral';
  const expiryLabel =
    expiry.status === CONTRACT_EXPIRY_STATUS.EXPIRED
      ? 'Договор истёк'
      : expiry.status === CONTRACT_EXPIRY_STATUS.ENDING_SOON
        ? 'Скоро заканчивается'
        : expiry.status === CONTRACT_EXPIRY_STATUS.OK
          ? order.contract_status === 'SIGNED'
            ? 'Договор действует'
            : 'Срок в порядке'
          : 'Дата окончания не указана';
  const paymentType = getClientPaymentType(order);
  const contractLabel =
    order.order_source === 'OFFLINE_IMPORT'
      ? 'Офлайн / без ЭДО'
      : order.contract_status === 'SIGNED'
        ? 'Подписан'
        : order.contract_status === 'UNSIGNED'
          ? 'Не подписан'
          : order.contract_status || 'Нет данных';

  return (
    <article className="manager-order-card" aria-label={`Заказ #${order.id}`}>
      <header>
        <div className="manager-order-badges">
          <strong>#{order.id}</strong>
          <Status tone={order.status === 'PROCESSING' ? 'warning' : 'neutral'}>
            {order.status === 'FINISHED' ? 'Завершён' : getOrderStatusText(order.status)}
          </Status>
          <Status tone={expiryTone}>{expiryLabel}</Status>
          {order.extension_status === 'PENDING' && (
            <Status tone="warning">Ожидает продления</Status>
          )}
        </div>
        <button
          type="button"
          className="manager-btn manager-order-open"
          onClick={() => onOpen(order.id)}
        >
          Открыть заказ
        </button>
      </header>
      <dl className="manager-order-fields">
        <div>
          <dt>Склад / бокс</dt>
          <dd>
            {[warehouseName, order.storage?.storage_type !== 'CAMERA' && order.storage?.name]
              .filter(Boolean)
              .join(' · ') || 'Не указан'}
          </dd>
        </div>
        <div>
          <dt>Тип хранения</dt>
          <dd>
            {STORAGE_LABELS[order.storage?.storage_type] ||
              order.storage?.storage_type ||
              'Не указан'}
          </dd>
        </div>
        <div>
          <dt>Ежемесячная оплата</dt>
          <dd>
            {formatClientMoney(monthlyPayment?.amount)}
            {monthlyPayment && (
              <span className="manager-secondary manager-payment-period">
                {formatPaymentPeriod(monthlyPayment)}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Тип оплаты</dt>
          <dd>
            {paymentType === 'MONTHLY'
              ? 'Ежемесячная'
              : paymentType === 'FULL'
                ? 'Полная'
                : paymentType}
          </dd>
        </div>
        <div>
          <dt>Дата окончания договора</dt>
          <dd>
            {expiry.endDate ? formatCalendarDate(expiry.endDate) || 'Не указана' : 'Не указана'}
          </dd>
        </div>
        <div>
          <dt>До окончания</dt>
          <dd className={`manager-days-${expiryTone}`}>{getClientDaysLabel(expiry)}</dd>
        </div>
        <div>
          <dt>Оплата заказа</dt>
          <dd>
            <PaymentStatus status={order.payment_status} />
          </dd>
        </div>
        <div>
          <dt>Договор</dt>
          <dd>
            <Status tone={order.contract_status === 'SIGNED' ? 'success' : 'neutral'}>
              {contractLabel}
            </Status>
          </dd>
        </div>
      </dl>
    </article>
  );
}

function MonthlyPayments({ orders, onOpen }) {
  const [showAll, setShowAll] = useState(false);
  const payments = useMemo(
    () =>
      sortClientPayments(
        orders.flatMap((order) =>
          (order.order_payment || []).map((payment, index) => ({
            ...payment,
            orderId: order.id,
            box: order.storage?.name,
            key: `${order.id}-${payment.id ?? index}`,
          })),
        ),
      ),
    [orders],
  );
  const visible = showAll ? payments : getRelevantPayments(payments);

  if (!payments.length)
    return (
      <div className="manager-state" role="status">
        <p>Нет сохранённого графика оплат</p>
      </div>
    );

  return (
    <div className="manager-monthly-payments">
      <div
        className="manager-payments-scroll"
        role="region"
        aria-label="Оплаты по месяцам"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Период</th>
              <th scope="col">Заказ</th>
              <th scope="col">Сумма</th>
              <th scope="col">Статус</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((payment) => (
              <tr key={payment.key}>
                <td>{formatPaymentPeriod(payment)}</td>
                <td>
                  <button
                    type="button"
                    className="manager-payment-order-link"
                    onClick={() => onOpen(payment.orderId)}
                  >
                    #{payment.orderId}
                    {payment.box ? ` · бокс ${payment.box}` : ''}
                  </button>
                </td>
                <td>{formatClientMoney(payment.amount)}</td>
                <td>
                  <PaymentStatus status={payment.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {payments.length > 4 && (
        <button
          type="button"
          className="manager-reset manager-payments-expand"
          onClick={() => setShowAll((previous) => !previous)}
          aria-expanded={showAll}
        >
          {showAll ? (
            <ChevronUp size={15} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} aria-hidden="true" />
          )}
          {showAll ? 'Свернуть' : `Показать все (${payments.length})`}
        </button>
      )}
    </div>
  );
}

export default function ManagerClientOrders({ userId }) {
  const { isDark } = useTheme();
  const queryClient = useQueryClient();
  const [openedId, setOpenedId] = useState(null);
  const ordersKey = ['manager-client-orders', userId];
  const {
    data: orders = [],
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ordersKey,
    queryFn: async () => {
      const data = await paymentsApi.getPaymentsByUserId(userId);
      if (!Array.isArray(data)) throw new Error('Некорректный ответ списка заказов');
      return data;
    },
    enabled: !!userId,
    retry: false,
  });
  const { data: warehouses = [] } = useQuery({
    queryKey: ['manager-client-warehouses'],
    queryFn: () => warehouseApi.getAllWarehouses(),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const {
    data: fullOrder,
    isLoading: detailLoading,
    error: detailError,
    refetch: retryDetail,
  } = useQuery({
    queryKey: ['manager-client-order-detail', userId, openedId],
    queryFn: () => ordersApi.getOrderById(openedId),
    enabled: openedId != null,
    retry: false,
    staleTime: 0,
  });
  const activeOrders = useMemo(
    () => sortClientActiveOrders(orders.filter((order) => order.status === 'ACTIVE')),
    [orders],
  );
  const history = useMemo(() => orders.filter((order) => order.status !== 'ACTIVE'), [orders]);
  const warehouseName = (order) =>
    order.storage?.warehouse?.name ||
    (Array.isArray(warehouses)
      ? warehouses.find((warehouse) => String(warehouse.id) === String(order.storage?.warehouse_id))
          ?.name
      : '') ||
    '';
  const cards = (items) =>
    items.map((order) => (
      <OrderCard
        key={order.id}
        order={order}
        warehouseName={warehouseName(order)}
        onOpen={setOpenedId}
      />
    ));
  const detailSummary = orders.find((order) => order.id === openedId);
  const detail = fullOrder
    ? {
        ...fullOrder,
        order_payment: fullOrder.order_payment ?? detailSummary?.order_payment,
        payment_type:
          fullOrder.payment_type ??
          (detailSummary ? getClientPaymentType(detailSummary) : undefined),
      }
    : null;

  return (
    <section className="manager-client-order-section" aria-label="Заказы и оплаты клиента">
      <div className="manager-panel manager-client-order-panel">
        <Tabs defaultValue="orders">
          <TabsList className="manager-profile-tabs" aria-label="Заказы и оплаты клиента">
            <TabsTrigger value="orders">Активные заказы</TabsTrigger>
            <TabsTrigger value="payments">Оплаты по месяцам</TabsTrigger>
          </TabsList>
          {isLoading ? (
            <div className="manager-state" role="status">
              <Loader2 className="animate-spin" aria-hidden="true" />
              <p>Загрузка заказов…</p>
            </div>
          ) : error ? (
            <div className="manager-state" role="alert">
              <AlertCircle aria-hidden="true" />
              <p>Не удалось загрузить заказы и оплаты</p>
              <button
                type="button"
                className="manager-btn manager-btn-outline"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                Повторить загрузку заказов
              </button>
            </div>
          ) : (
            <>
              <TabsContent value="orders" className="manager-profile-tab-content">
                {activeOrders.length ? (
                  cards(activeOrders)
                ) : (
                  <div className="manager-state" role="status">
                    <p>Активных заказов нет</p>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="payments" className="manager-profile-tab-content">
                <MonthlyPayments orders={orders} onOpen={setOpenedId} />
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
      {!isLoading && !error && (
        <details className="manager-panel manager-order-history">
          <summary>Другие заказы и история ({history.length})</summary>
          <div>
            {history.length ? (
              cards(history)
            ) : (
              <p className="manager-secondary">Других заказов нет</p>
            )}
          </div>
        </details>
      )}
      <Dialog.Root
        open={openedId != null}
        onOpenChange={(open) => {
          if (!open) setOpenedId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="manager-dialog-overlay" />
          <Dialog.Content
            className="manager-dialog manager-order-dialog"
            data-cabinet="manager"
            data-theme={isDark ? 'staff-dark' : undefined}
          >
            <Dialog.Title>Заказ #{openedId}</Dialog.Title>
            <Dialog.Description className="manager-secondary">
              Договор, документы, услуги и оплаты заказа
            </Dialog.Description>
            <Dialog.Close
              className="manager-btn manager-icon-btn manager-dialog-close"
              aria-label="Закрыть заказ"
            >
              <X size={18} aria-hidden="true" />
            </Dialog.Close>
            {detailLoading ? (
              <div className="manager-state" role="status">
                <Loader2 className="animate-spin" aria-hidden="true" />
                <p>Загрузка заказа…</p>
              </div>
            ) : detailError || !detail ? (
              <div className="manager-state" role="alert">
                <p>Не удалось открыть заказ. Проверьте доступ и повторите попытку.</p>
                <button
                  type="button"
                  className="manager-btn manager-btn-outline"
                  onClick={() => retryDetail()}
                >
                  Повторить загрузку заказа
                </button>
              </div>
            ) : (
              <OrderDetailView
                order={detail}
                  savedScheduleOnly
                onUpdate={
                  detail.status === 'ACTIVE'
                    ? () => {
                        queryClient.invalidateQueries({ queryKey: ordersKey });
                        queryClient.invalidateQueries({
                          queryKey: ['manager-client-order-detail', userId, openedId],
                        });
                      }
                    : undefined
                }
              />
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
