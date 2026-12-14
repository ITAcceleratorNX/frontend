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

function NotificationComposer({ users = [], onSend, sending }) {
  const [title, setTitle] = useState(''),
    [message, setMessage] = useState('');
  const [all, setAll] = useState(true),
    [selected, setSelected] = useState([]),
    [query, setQuery] = useState('');
  const [type, setType] = useState('general'),
    [email, setEmail] = useState(false),
    [sms, setSms] = useState(false);
  const [error, setError] = useState(''),
    [sent, setSent] = useState(false);
  const visible = users.filter((user) =>
    `${user.name || ''} ${user.email || ''} ${user.phone || ''}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const recipients = all
    ? users.map((user) => user.id)
    : selected.filter((id) => users.some((user) => user.id === id));
  const valid = title.trim() && message.trim() && recipients.length > 0;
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
      setAll(true);
      setEmail(false);
      setSms(false);
      setSent(true);
    } catch {
      setError('Не удалось отправить уведомление. Текст сохранён, повторите попытку.');
    }
  };
  return (
    <form
      className="manager-panel manager-notification-compose"
      onSubmit={submit}
      aria-label="Создание уведомления"
    >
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
      <label>
        Заголовок уведомления
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </label>
      <div className="mb-4">
        <label htmlFor="manager-notification-message">Текст уведомления</label>
        <textarea
          id="manager-notification-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={5}
          required
        />
      </div>
      <label>
        Тип уведомления
        <select value={type} onChange={(event) => setType(event.target.value)}>
          <option value="general">Общее уведомление</option>
          <option value="payment">Уведомление о платеже</option>
          <option value="contract">Уведомление о договоре</option>
        </select>
      </label>
      <label className="manager-checkbox-label">
        <input type="checkbox" checked={all} onChange={(event) => setAll(event.target.checked)} />
        Всем доступным получателям ({users.length})
      </label>
      {!all && (
        <>
          <label>
            Поиск получателей
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Имя, email или телефон"
            />
          </label>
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
                  {user.name || user.email || `Клиент #${user.id}`}
                </label>
              ))
            ) : (
              <p>Получатели не найдены</p>
            )}
          </div>
        </>
      )}
      <div className="flex flex-wrap gap-4">
        <label className="manager-checkbox-label">
          <input
            type="checkbox"
            checked={email}
            onChange={(event) => setEmail(event.target.checked)}
          />
          Через Email
        </label>
        <label className="manager-checkbox-label">
          <input type="checkbox" checked={sms} onChange={(event) => setSms(event.target.checked)} />
          Через SMS
        </label>
      </div>
      <button
        type="submit"
        className="manager-btn manager-btn-primary"
        disabled={!valid || sending}
      >
        {sending ? 'Отправка…' : 'Отправить уведомление'}
      </button>
    </form>
  );
}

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
        <div className="flex items-center gap-3">
          <h1>Уведомления</h1>
          <span className="manager-count">{total}</span>
        </div>
        <p>Создание уведомлений и история событий</p>
      </header>
      <Tabs defaultValue="history">
        <TabsList aria-label="Раздел уведомлений">
          <TabsTrigger value="create">Создать уведомление</TabsTrigger>
          <TabsTrigger value="history">История уведомлений ({total})</TabsTrigger>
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
            <div className="manager-panel manager-notification-list p-5">
              {groups.map(([date, items]) => (
                <section key={date}>
                  <h2>{date}</h2>
                  {items.map((notification, index) => {
                    const item = presentManagerNotification(notification),
                      created = notification.created_at && new Date(notification.created_at);
                    return (
                      <article key={notification.notification_id ?? notification.id ?? index}>
                        <header>
                          <strong>{item.title}</strong>
                          <time>
                            {created && Number.isFinite(created.getTime())
                              ? created.toLocaleTimeString('ru-RU', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </time>
                        </header>
                        <p>{item.message}</p>
                        {item.endDate && (
                          <p className="manager-secondary">Договор до {item.endDate}</p>
                        )}
                        {item.days !== null && (
                          <span
                            className={`manager-badge manager-status-${item.days < 0 ? 'danger' : 'warning'}`}
                          >
                            {item.days < 0
                              ? `Истёк: ${Math.abs(item.days)} дн. назад`
                              : `Осталось: ${item.days} дн.`}
                          </span>
                        )}
                        <button
                          type="button"
                          className="manager-reset mt-3"
                          onClick={() => open(notification)}
                        >
                          Открыть
                        </button>
                      </article>
                    );
                  })}
                </section>
              ))}
            </div>
          )}
          {(searching ? search.hasNextPage : data.hasNextPage) && (
            <button
              type="button"
              className="manager-btn manager-btn-outline"
              disabled={searching ? search.isFetchingNextPage : data.isFetchingNextPage}
              onClick={() => (searching ? search.fetchNextPage() : data.fetchNextPage())}
            >
              Показать ещё
            </button>
          )}
        </TabsContent>
      </Tabs>
      <ManagerOrderPreview orderId={openedOrder} onClose={() => setOpenedOrder(null)} />
    </section>
  );
}
