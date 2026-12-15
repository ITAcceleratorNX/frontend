import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../../components/ui/dialog';
import { ordersApi } from '../../../shared/api/ordersApi';
import OrderDetailView from './OrderDetailView';

export default function ManagerOrderPreview({ orderId, onClose }) {
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['manager-order-preview', orderId],
    queryFn: () => ordersApi.getOrderById(orderId),
    enabled: orderId != null,
    retry: false,
  });
  return (
    <Dialog
      open={orderId != null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="manager-workspace max-w-5xl max-h-[90dvh] overflow-y-auto w-[calc(100vw-24px)] rounded-xl">
        <DialogHeader>
          <DialogTitle>Заказ #{orderId}</DialogTitle>
          <DialogDescription>Документы, договор, услуги и оплаты</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <p role="status">Загрузка заказа…</p>
        ) : error || !data ? (
          <div role="alert">
            <p>Не удалось открыть заказ. Проверьте доступ и повторите попытку.</p>
            <button
              type="button"
              className="manager-btn manager-btn-outline"
              onClick={() => refetch()}
            >
              Повторить
            </button>
          </div>
        ) : (
          <OrderDetailView
            order={data}
            savedScheduleOnly
            onUpdate={
              data.status === 'ACTIVE'
                ? () =>
                    queryClient.invalidateQueries({ queryKey: ['manager-order-preview', orderId] })
                : undefined
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
