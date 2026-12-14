export const BOX_STATUS_LABELS = { VACANT: 'Свободно', OCCUPIED: 'Занято', PENDING: 'В брони' };
export const BOX_STATUS_COLORS = { VACANT: '#9ed5c4', OCCUPIED: '#008675', PENDING: '#f5c451' };
export function countWarehouseBoxes(storages = []) {
  const counts = {};
  for (const storage of storages) {
    const status = storage.status || 'UNKNOWN';
    counts[status] = (counts[status] || 0) + 1;
  }
  const total = storages.length;
  return {
    counts,
    total,
    freePercent: total ? Math.round(((counts.VACANT || 0) / total) * 100) : 0,
  };
}
export function groupManagerNotifications(notifications) {
  const groups = new Map();
  [...notifications]
    .sort((a, b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0))
    .forEach((notification) => {
      const date = new Date(notification.created_at);
      const key =
        notification.created_at && Number.isFinite(date.getTime())
          ? date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
          : 'Дата не указана';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(notification);
    });
  return [...groups];
}
export function presentManagerNotification(notification) {
  let meta = notification.metadata || notification.meta || notification.data || {};
  if (typeof meta === 'string') {
    try {
      meta = JSON.parse(meta);
    } catch {
      meta = {};
    }
  }
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) meta = {};
  const technical = /CONTRACT_EVENT/.test(
    `${notification.title || ''} ${notification.message || ''}`,
  );
  const end = notification.contract_end_date || meta.contract_end_date;
  const endDate =
    end && Number.isFinite(new Date(end).getTime())
      ? new Date(end).toLocaleDateString('ru-RU')
      : null;
  const daysValue = notification.contract_days_remaining ?? meta.contract_days_remaining;
  const days = typeof daysValue === 'number' && Number.isFinite(daysValue) ? daysValue : null;
  return {
    title: technical ? 'Напоминание о договоре' : notification.title || 'Уведомление',
    message: technical
      ? `Проверьте срок действия договора${notification.order_id ? ` по заказу #${notification.order_id}` : ''}.`
      : notification.message || '',
    endDate,
    days,
  };
}
