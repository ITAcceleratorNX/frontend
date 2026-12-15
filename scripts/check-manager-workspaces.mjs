import assert from 'node:assert/strict';
import {
  countWarehouseBoxes,
  formatNotificationDay,
  groupManagerNotifications,
  presentManagerNotification,
} from '../src/shared/lib/managerWorkspacePresentation.js';

const boxes = [
  { status: 'VACANT' },
  { status: 'PENDING' },
  { status: 'OCCUPIED' },
  { status: 'SERVICE' },
  {},
];
assert.deepEqual(countWarehouseBoxes(boxes), {
  counts: { VACANT: 1, PENDING: 1, OCCUPIED: 1, SERVICE: 1, UNKNOWN: 1 },
  total: 5,
  freePercent: 20,
});
assert.equal(countWarehouseBoxes([]).freePercent, 0);
const notifications = [
  { id: 1, created_at: '2026-12-12T05:00:00Z' },
  { id: 2 },
  { id: 3, created_at: '2026-12-14T05:00:00Z' },
];
const before = structuredClone(notifications);
const groups = groupManagerNotifications(notifications);
assert.equal(groups[0][1][0].id, 3);
assert.equal(groups.at(-1)[0], 'Дата не указана');
const fixedNow = new Date(2026, 11, 10, 12);
assert.equal(formatNotificationDay(new Date(2026, 11, 10, 9), fixedNow), 'Сегодня');
assert.equal(formatNotificationDay(new Date(2026, 11, 9, 13), fixedNow), 'Вчера, 9 декабря');
assert.equal(formatNotificationDay(new Date(2026, 11, 1), fixedNow), '1 декабря');
assert.match(formatNotificationDay(new Date(2025, 11, 1), fixedNow), /2025/);
assert.deepEqual(notifications, before);
const raw = presentManagerNotification({
  title: 'CONTRACT_EVENT',
  message: 'expires 2026-12-31, 8 days',
  order_id: 17,
});
assert.equal(raw.title, 'Напоминание о договоре');
assert.match(raw.message, /#17/);
assert.equal(raw.endDate, null);
assert.equal(raw.days, null);
assert.match(
  presentManagerNotification({ title: 'CONTRACT_EVENT', message: 'x', related_order_id: 42 }).message,
  /по заказу #42\./,
);
assert.match(
  presentManagerNotification({ title: 'CONTRACT_EVENT', message: 'x', metadata: { order_id: 9 } }).message,
  /#9\./,
);
assert.equal(
  presentManagerNotification({ title: 'CONTRACT_EVENT', message: 'x' }).message,
  'Проверьте срок действия договора.',
);
assert.equal(presentManagerNotification({ metadata: '{broken' }).days, null);
assert.equal(presentManagerNotification({ metadata: '{"contract_days_remaining":-3}' }).days, -3);
assert.equal(presentManagerNotification({ contract_days_remaining: '8' }).days, null);
assert.equal(
  presentManagerNotification({ title: 'Оплата', message: 'Спасибо' }).message,
  'Спасибо',
);
console.log(
  'PASS warehouse counts use actual statuses; notification groups preserve data and use explicit contract metadata',
);
