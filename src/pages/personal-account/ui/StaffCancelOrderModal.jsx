import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { FormSelect } from '@/shared/ui/FormSelect.jsx';
import { AlertTriangle } from 'lucide-react';

export const STAFF_CANCEL_REASON_OPTIONS = [
  { value: 'ordered_by_mistake', label: 'Оформлено по ошибке' },
  { value: 'no_longer_needed', label: 'Клиенту больше не нужно хранение' },
  { value: 'too_expensive', label: 'Слишком дорого для клиента' },
  { value: 'moving_to_new_location', label: 'Клиент переезжает' },
  { value: 'using_other_storage', label: 'Клиент пользуется другим хранением' },
  { value: 'service_quality_issues', label: 'Замечания по качеству услуги' },
  { value: 'not_satisfied_with_terms', label: 'Не устроили условия' },
  { value: 'rarely_use', label: 'Редко пользуется, бокс пустует' },
  { value: 'other', label: 'Другая причина (укажите ниже)' },
];

/**
 * Расторжение заказа менеджером/админом: причина, комментарий и освобождение бокса.
 * Будущие (ещё не начавшиеся) периоды графика при этом отменяются,
 * уже наступивший неоплаченный период остаётся долгом клиента.
 */
const StaffCancelOrderModal = ({ isOpen, order, onClose, onConfirm, isLoading = false }) => {
  const [reason, setReason] = useState('ordered_by_mistake');
  const [comment, setComment] = useState('');
  const [releaseStorage, setReleaseStorage] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('ordered_by_mistake');
      setComment('');
      setReleaseStorage(true);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !order) return null;

  const handleConfirm = () => {
    if (reason === 'other' && !comment.trim()) {
      setError('Для причины «Другая причина» укажите комментарий');
      return;
    }
    setError('');
    onConfirm({
      orderId: order.id,
      cancelReason: reason,
      cancelComment: comment.trim() || undefined,
      releaseStorage,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogContent className="sm:max-w-[520px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-[#202422]">Расторжение заказа</DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Заказ #{order.id}
            {order.user?.name ? ` · ${order.user.name}` : ''}
            {order.storage?.name ? ` · бокс ${order.storage.name}` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">Причина *</Label>
            <FormSelect
              value={reason}
              onChange={setReason}
              options={STAFF_CANCEL_REASON_OPTIONS}
              triggerClassName="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-[#202422]"
              contentClassName="rounded-2xl border border-gray-200"
              itemClassName="rounded-xl"
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">
              Комментарий {reason === 'other' ? '*' : '(необязательно)'}
            </Label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-gray-200 p-3 text-sm text-[#202422] focus:outline-none focus:ring-2 focus:ring-[#31876D]/30"
              placeholder="Что произошло: ошибка оформления, договорённость с клиентом и т. д."
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={releaseStorage}
              onChange={(e) => setReleaseStorage(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#31876D]"
            />
            <span className="text-sm text-[#202422]">
              Освободить бокс сразу
              <span className="block text-xs text-gray-500 mt-0.5">
                Снимите галочку, если в боксе ещё лежат вещи клиента — освободить можно позже кнопкой
                «Разблокировать бокс».
              </span>
            </span>
          </label>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Будущие периоды графика будут отменены. Уже наступивший неоплаченный период останется
              задолженностью клиента. Действие необратимо.
            </span>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 h-11 rounded-xl"
          >
            Отмена
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            variant="destructive"
            className="flex-1 h-11 rounded-xl"
          >
            {isLoading ? 'Расторжение...' : 'Расторгнуть заказ'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StaffCancelOrderModal;
