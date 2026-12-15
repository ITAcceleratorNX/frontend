import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../../components/ui/tabs';
import { NotificationSearch } from '../../../../components/ui/NotificationSearch';
import { useNotifications } from '../../../../shared/lib/hooks/use-notifications';
import { notificationApi } from '../../../../shared/api/notificationApi';
import {
  groupManagerNotifications,
  presentManagerNotification,
} from '../../../../shared/lib/managerWorkspacePresentation';
import { getNotificationTarget } from './NotificationCard';
import ManagerOrderPreview from '../ManagerOrderPreview';
import { Bell, CreditCard, FileText } from 'lucide-react';

const pluralDays = (count) => {
  const n = Math.abs(count) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return 'дней';
  if (last === 1) return 'день';
  if (last >= 2 && last <= 4) return 'дня';
  return 'дней';
};

const pluralUsers = (count) => {
  const n = Math.abs(count) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return 'пользователей';
  if (last === 1) return 'пользователь';
  if (last >= 2 && last <= 4) return 'пользователя';
  return 'пользователей';
};

function NotificationComposer({ users = [], onSend, sending }) {
  const [title, setTitle] = useState(''),
    [message, setMessage] = useState('');
  // null — получатели ещё не выбраны (кнопка отправки неактивна, Figma 186:2130)
  const [mode, setMode] = useState(null),
    [selected, setSelected] = useState([]),
    [query, setQuery] = useState('');
  const [type, setType] = useState('general'),
    [email, setEmail] = useState(false),
    [sms, setSms] = useState(false);
  const [error, setError] = useState(''),
    [sent, setSent] = useState(false);
  const all = mode === 'all';
  const visible = users.filter((user) =>
    `${user.name || ''} ${user.email || ''} ${user.phone || ''}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const recipients = all
    ? users.map((user) => user.id)
    : mode === 'select'
      ? selected.filter((id) => users.some((user) => user.id === id))
      : [];
  const valid = title.trim() && message.trim() && recipients.length > 0;
  const hint = !recipients.length
    ? mode === 'select'
      ? 'Отметьте хотя бы одного получателя'
      : 'Выберите получателей'
    : !title.trim() || !message.trim()
      ? 'Заполните заголовок и текст'
      : `Получателей: ${recipients.length}`;
  const submit = async (event) => {
    event.preventDefault();
    if (!valid || sending) return;
    setError('');
    setSent(false);
    try {
      await onSend({
        title: title.trim(),
        message: message.trim(),
        user_ids: recipients,
        isToAll: all,
        notification_type: type,
        is_email: email,
        is_sms: sms,
      });
      setTitle('');
      setMessage('');
      setSelected([]);
      setMode(null);
      setEmail(false);
      setSms(false);
      setSent(true);
    } catch {
      setError('Не удалось отправить уведомление. Текст сохранён, повторите попытку.');
    }
  };
  return (
    <form className="manager-notification-compose" onSubmit={submit} aria-label="Создание уведомления">
      <div className="manager-panel manager-notification-compose-main">
        {sent && (
          <p role="status" className="manager-badge manager-status-success mb-4">
            Уведомление успешно отправлено
          </p>
        )}
        {error && (
          <p role="alert" className="manager-inline-error">
            {error}
          </p>
        )}
        <label className="manager-field">
          <span>Заголовок уведомления *</span>
          <input
            type="text"
            className="manager-input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Например: Важное обновление системы"
            required
          />
        </label>
        <label className="manager-field">
          <span>Текст уведомления *</span>
          <textarea
            className="manager-input"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Введите подробное описание уведомления…"
            rows={7}
            required
          />
        </label>
        <div className="manager-notification-options">
          <label className="manager-field">
            <span>Тип уведомления</span>
            <select className="manager-input" value={type} onChange={(event) => setType(event.target.value)}>
              <option value="general">Общее уведомление</option>
              <option value="payment">Уведомление о платеже</option>
              <option value="contract">Уведомление о договоре</option>
            </select>
          </label>
          <fieldset className="manager-notification-channels">
            <legend>Дополнительно отправить</legend>
            <label className="manager-checkbox-label">
              <input type="checkbox" checked={email} onChange={(event) => setEmail(event.target.checked)} />
              Email
            </label>
            <label className="manager-checkbox-label">
              <input type="checkbox" checked={sms} onChange={(event) => setSms(event.target.checked)} />
              SMS
            </label>
          </fieldset>
        </div>
      </div>
      <aside className="manager-panel manager-notification-recipients" aria-labelledby="manager-recipients-title">
        <h2 id="manager-recipients-title">Получатели</h2>
        <div role="radiogroup" aria-labelledby="manager-recipients-title" className="manager-radio-cards">
          <label className={`manager-radio-card${mode === 'select' ? ' is-active' : ''}`}>
            <input type="radio" name="recipients" checked={mode === 'select'} onChange={() => setMode('select')} />
            <span>
              <strong>Выбрать получателей</strong>
              <small>Поиск по имени, email или телефону</small>
            </span>
          </label>
          {mode === 'select' && (
            <div className="manager-recipient-picker">
              <input
                type="search"
                className="manager-input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Имя, email или телефон"
                aria-label="Поиск получателей"
              />
              <div className="manager-recipient-list">
                {visible.length ? (
                  visible.map((user) => (
                    <label key={user.id} className="manager-checkbox-label">
                      <input
                        type="checkbox"
                        checked={selected.includes(user.id)}
                        onChange={() =>
                          setSelected((previous) =>
                            previous.includes(user.id)
                              ? previous.filter((id) => id !== user.id)
                              : [...previous, user.id],
                          )
                        }
                      />
                      <span>
                        {user.name || user.email || `Клиент #${user.id}`}
                        {user.name && (user.email || user.phone) && (
                          <small className="manager-secondary">{user.email || user.phone}</small>
                        )}
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="manager-secondary">Получатели не найдены</p>
                )}
              </div>
            </div>
          )}
          <label className={`manager-radio-card${all ? ' is-active' : ''}`}>
            <input type="radio" name="recipients" checked={all} onChange={() => setMode('all')} />
            <span>
              <strong>Отправить всем</strong>
              <small>
                {users.length} {pluralUsers(users.length)}
              </small>
            </span>
          </label>
        </div>
        <button type="submit" className="manager-btn manager-btn-primary w-full" disabled={!valid || sending}>
          {sending ? 'Отправка…' : 'Отправить уведомление'}
        </button>
        <p className="manager-secondary manager-notification-hint" aria-live="polite">
          {hint}
        </p>
      </aside>
    </form>
  );
}

const NOTIFICATION_ICONS = { contract: FileText, payment: CreditCard };

export default function ManagerNotifications() {
  const navigate = useNavigate(),
    queryClient = useQueryClient(),
    data = useNotifications();
  const [searchParams, setSearchParams] = useState(null),
    [openedOrder, setOpenedOrder] = useState(null);
  const search = useInfiniteQuery({
    queryKey: ['manager-notification-search', searchParams],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      notificationApi.searchNotifications({ ...searchParams, page: pageParam, limit: 10 }),
    getNextPageParam: (page, _pages, pageParam) =>
      page.hasMore || Number(page.page) < Number(page.totalPages)
        ? Number(page.page ?? pageParam) + 1
        : undefined,
    enabled: searchParams !== null,
    retry: false,
  });
  const send = useMutation({
    mutationFn: (payload) => notificationApi.sendNotification(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
  const searching = searchParams !== null;
  const notifications = useMemo(
    () =>
      searching
        ? search.data?.pages?.flatMap((page) => page.notifications || []) || []
        : data.notifications || [],
    [searching, search.data, data.notifications],
  );
  const total = searching
    ? (search.data?.pages?.[0]?.total ?? 0)
    : (data.total ?? notifications.length);
  const error = searching ? search.error : data.error,
    loading = searching ? search.isLoading : data.isLoading;
  const groups = useMemo(() => groupManagerNotifications(notifications), [notifications]);
  const open = (notification) => {
    const id = notification.notification_id ?? notification.id;
    if (!notification.is_read && id != null) data.markAsRead(id);
    const target = getNotificationTarget(notification);
    if (target.orderId) {
      setOpenedOrder(target.orderId);
      return;
    }
    const mapping = { orders: 'orders', payments: 'payments', delivery: 'moving' };
    navigate('/personal-account', {
      state: mapping[target.activeSection]
        ? { activeSection: 'clientsAndOrders', clientsAndOrdersTab: mapping[target.activeSection] }
        : { activeSection: target.activeSection },
    });
  };
  return (
    <section className="manager-workspace manager-notifications space-y-5">
      <header className="manager-page-heading">
        <h1>Уведомления</h1>
        <p>Управление уведомлениями и коммуникацией с пользователями</p>
      </header>
      <Tabs defaultValue="create">
        <TabsList aria-label="Раздел уведомлений" className="manager-pill-tabs">
          <TabsTrigger value="create">Создать уведомление</TabsTrigger>
          <TabsTrigger value="history">История уведомлений · {total}</TabsTrigger>
        </TabsList>
        <TabsContent value="create">
          <NotificationComposer
            users={data.users || []}
            onSend={send.mutateAsync}
            sending={send.isPending}
          />
        </TabsContent>
        <TabsContent value="history" className="space-y-4">
          <NotificationSearch
            onSearch={(params) => {
              const clean = Object.fromEntries(
                Object.entries(params).filter(([, value]) => value !== '' && value !== 'all'),
              );
              setSearchParams(Object.keys(clean).length ? clean : null);
            }}
            onClear={() => setSearchParams(null)}
            isLoading={search.isFetching}
            variant="manager"
          />
          {loading ? (
            <div className="manager-panel manager-state" role="status">
              Загрузка уведомлений…
            </div>
          ) : error ? (
            <div className="manager-panel manager-state" role="alert">
              <p>Не удалось загрузить уведомления</p>
              <button
                type="button"
                className="manager-btn manager-btn-outline"
                onClick={() =>
                  searching
                    ? search.refetch()
                    : queryClient.invalidateQueries({ queryKey: ['notifications'] })
                }
              >
                Повторить
              </button>
            </div>
          ) : !notifications.length ? (
            <div className="manager-panel manager-state" role="status">
              Уведомлений не найдено
            </div>
          ) : (
            <div className="manager-panel manager-notification-list">
              {groups.map(([date, items]) => (
                <section key={date} aria-label={date}>
                  <h2>{date}</h2>
                  <ul>
                    {items.map((notification, index) => {
                      const item = presentManagerNotification(notification),
                        created = notification.created_at && new Date(notification.created_at);
                      const isContract =
                        notification.notification_type === 'contract' ||
                        item.days !== null ||
                        /CONTRACT_EVENT/.test(notification.title || '');
                      const kind = isContract ? 'contract' : notification.notification_type;
                      const Icon = NOTIFICATION_ICONS[kind] || Bell;
                      const urgent = item.days !== null && item.days <= 7;
                      return (
                        <li key={notification.notification_id ?? notification.id ?? index}>
                          <button
                            type="button"
                            className={`manager-notification-item${notification.is_read === false ? ' is-unread' : ''}`}
                            onClick={() => open(notification)}
                          >
                            <span className={`manager-notification-icon${urgent ? ' is-warning' : ''}`} aria-hidden="true">
                              <Icon size={16} />
                            </span>
                            <span className="manager-notification-body">
                              <span className="manager-notification-title">
                                <strong>{item.title}</strong>
                                {item.days !== null && (
                                  <span className={`manager-badge ${item.days < 0 ? 'manager-status-danger' : urgent ? 'manager-status-warning' : 'manager-badge-neutral'}`}>
                                    {item.days < 0
                                      ? `Истёк ${Math.abs(item.days)} ${pluralDays(item.days)} назад`
                                      : item.days === 0
                                        ? 'Истекает сегодня'
                                        : `Осталось ${item.days} ${pluralDays(item.days)}`}
                                  </span>
                                )}
                              </span>
                              <span className="manager-notification-text">
                                {item.message}
                                {item.endDate && ` Договор до ${item.endDate}.`}
                              </span>
                            </span>
                            <time dateTime={notification.created_at || undefined}>
                              {created && Number.isFinite(created.getTime())
                                ? created.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
                                : ''}
                            </time>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
              {(searching ? search.hasNextPage : data.hasNextPage) && (
                <footer className="manager-notification-more">
                  <button
                    type="button"
                    className="manager-btn manager-btn-accent-outline"
                    disabled={searching ? search.isFetchingNextPage : data.isFetchingNextPage}
                    onClick={() => (searching ? search.fetchNextPage() : data.fetchNextPage())}
                  >
                    {(searching ? search.isFetchingNextPage : data.isFetchingNextPage) ? 'Загрузка…' : 'Показать ещё'}
                  </button>
                </footer>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
      <ManagerOrderPreview orderId={openedOrder} onClose={() => setOpenedOrder(null)} />
    </section>
  );
}
