import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertCircle,
  Archive,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTheme } from '../../../shared/context/ThemeContext';
import { formatCalendarDate } from '../../../shared/lib/utils/date';

const ARCHIVE_OPTIONS = [
  { value: 'active', label: 'Активные' },
  { value: 'archived', label: 'Архив' },
  { value: 'all', label: 'Все' },
];
const ASSIGNMENT_OPTIONS = [
  { value: 'all', label: 'Все клиенты' },
  { value: 'mine', label: 'Мои' },
  { value: 'free', label: 'Свободные' },
];

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="manager-select-label">
      <span className="sr-only">{label}</span>
      <select
        className="manager-input"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ClientIdentity({ client }) {
  return (
    <div className="manager-client-identity">
      <span className="manager-avatar" aria-hidden="true">
        {(client.name || client.email || 'К').charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0">
        <div className="manager-client-name">{client.name || 'Имя не указано'}</div>
        <div className="manager-secondary">
          ID: {client.public_id ? `#${client.public_id}` : 'не указан'}
        </div>
      </div>
    </div>
  );
}

function ClientContacts({ client }) {
  return (
    <div className="manager-contacts">
      {client.email && <div>{client.email}</div>}
      <div className={client.email ? 'manager-secondary' : ''}>
        {client.phone || 'Телефон не указан'}
      </div>
    </div>
  );
}

function ClientActions({
  client,
  onProfile,
  onClaim,
  claimingId,
  onArchive,
  onRestore,
  restoringId,
}) {
  const archived = client._archiveStatus === 'archived';
  return (
    <div className="manager-row-actions">
      <button
        type="button"
        className="manager-btn manager-btn-soft"
        onClick={() => onProfile(client.id)}
      >
        Профиль
      </button>
      {!archived && !client.responsible_manager_id && (
        <button
          type="button"
          className="manager-btn manager-icon-btn manager-claim-btn"
          title="Закрепить за собой"
          data-tooltip="Закрепить за собой"
          aria-label={claimingId === client.id ? 'Закрепление…' : 'Закрепить'}
          disabled={claimingId === client.id}
          onClick={() => onClaim(client)}
        >
          {claimingId === client.id ? (
            <Loader2 className="animate-spin" size={16} aria-hidden="true" />
          ) : (
            <UserPlus size={16} aria-hidden="true" />
          )}
          <span className="manager-claim-label">
            {claimingId === client.id ? 'Закрепление…' : 'Закрепить'}
          </span>
        </button>
      )}
      {archived ? (
        <button
          type="button"
          className="manager-btn manager-btn-outline"
          onClick={() => onRestore(client)}
          disabled={restoringId === client.id}
        >
          <RotateCcw size={16} aria-hidden="true" />
          {restoringId === client.id ? 'Восстановление…' : 'Восстановить'}
        </button>
      ) : (
        <button
          type="button"
          className="manager-btn manager-icon-btn"
          data-tooltip="В архив"
          title="В архив"
          aria-label={`Перенести в архив: ${client.name || client.email || 'клиент'}`}
          onClick={() => onArchive(client)}
        >
          <Archive size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function ArchiveDialog({ modal, onClose, onConfirm }) {
  const { isDark } = useTheme();
  return (
    <Dialog.Root
      open={modal.isOpen}
      onOpenChange={(open) => {
        if (!open && !modal.isProcessing) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="manager-dialog-overlay" />
        <Dialog.Content
          className="manager-dialog"
          data-cabinet="manager"
          data-theme={isDark ? 'staff-dark' : undefined}
          onEscapeKeyDown={(event) => {
            if (modal.isProcessing) event.preventDefault();
          }}
        >
          <span className="manager-dialog-icon manager-dialog-icon-warning">
            <Archive size={24} aria-hidden="true" />
          </span>
          <Dialog.Title>Перенести в архив?</Dialog.Title>
          <Dialog.Description asChild>
            <div className="manager-dialog-description">
              <p>
                Клиент «{modal.user?.name || modal.user?.email || 'Без имени'}» будет перенесён в
                архив. История и завершённые заказы останутся доступны.
              </p>
              <p>Нельзя перенести клиента в архив, пока у него есть активные заказы.</p>
            </div>
          </Dialog.Description>
          {modal.error && (
            <p className="manager-inline-error" role="alert">
              {modal.error}
            </p>
          )}
          <div className="manager-dialog-actions">
            <button
              type="button"
              className="manager-btn manager-btn-outline"
              onClick={onClose}
              disabled={modal.isProcessing}
            >
              Отмена
            </button>
            <button
              type="button"
              className="manager-btn manager-btn-warning"
              onClick={onConfirm}
              disabled={modal.isProcessing}
            >
              {modal.isProcessing && (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              )}
              {modal.isProcessing ? 'Архивация…' : 'В архив'}
            </button>
          </div>
          <Dialog.Close
            className="manager-btn manager-icon-btn manager-dialog-close"
            disabled={modal.isProcessing}
            aria-label="Закрыть"
          >
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function ManagerClientsView({
  clients,
  count,
  loading,
  error,
  onRetry,
  search,
  onSearch,
  archiveStatus,
  onArchiveStatus,
  assignment,
  onAssignment,
  selectedRole,
  onRole,
  currentPage,
  totalPages,
  pageNumbers,
  onPage,
  itemsPerPage,
  onItemsPerPage,
  onProfile,
  onClaim,
  claimingId,
  onArchive,
  onRestore,
  restoringId,
  archiveModal,
  onCloseArchive,
  onConfirmArchive,
}) {
  const hasFilters = Boolean(
    search || selectedRole || archiveStatus !== 'active' || assignment !== 'all',
  );
  const resetFilters = () => {
    onSearch('');
    onRole('');
    onArchiveStatus('active');
    onAssignment('all');
  };
  const actions = { onProfile, onClaim, claimingId, onArchive, onRestore, restoringId };
  const first = count ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const last = Math.min(currentPage * itemsPerPage, count);
  const date = (value) =>
    value
      ? formatCalendarDate(value, { day: '2-digit', month: '2-digit', year: 'numeric' })
      : 'Не указана';

  return (
    <section className="manager-clients" aria-labelledby="manager-clients-title">
      <header className="manager-page-heading">
        <div className="flex items-center gap-3">
          <h1 id="manager-clients-title">Клиенты</h1>
          <span
            className="manager-count"
            aria-label={loading ? 'Загрузка количества клиентов' : `Найдено клиентов: ${count}`}
          >
            {loading ? '…' : error ? '—' : count}
          </span>
        </div>
        <p>Просматривайте и управляйте всеми клиентами системы</p>
      </header>

      <div
        className="manager-panel manager-filters"
        role="search"
        aria-label="Поиск и фильтры клиентов"
      >
        <label className="manager-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Поиск по имени, email или телефону</span>
          <input
            className="manager-input"
            type="search"
            placeholder="Поиск по имени, email или телефону…"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>
        <FilterSelect
          label="Статус клиента"
          value={archiveStatus}
          onChange={onArchiveStatus}
          options={ARCHIVE_OPTIONS}
        />
        <FilterSelect
          label="Закрепление клиентов"
          value={assignment}
          onChange={onAssignment}
          options={ASSIGNMENT_OPTIONS}
        />
        <FilterSelect
          label="Роль клиента"
          value={selectedRole}
          onChange={onRole}
          options={[
            { value: '', label: 'Все роли' },
            { value: 'USER', label: 'Клиент' },
          ]}
        />
        {hasFilters && (
          <button type="button" className="manager-reset" onClick={resetFilters}>
            <RotateCcw size={14} aria-hidden="true" />
            Сбросить фильтры
          </button>
        )}
      </div>

      <div className="manager-panel manager-clients-table" aria-busy={loading}>
        {loading ? (
          <div className="manager-state" role="status">
            <Loader2 size={28} className="animate-spin" aria-hidden="true" />
            <p>Загрузка клиентов…</p>
          </div>
        ) : error ? (
          <div className="manager-state" role="alert">
            <AlertCircle size={28} aria-hidden="true" />
            <h2>Не удалось загрузить клиентов</h2>
            <p>{error}</p>
            <button className="manager-btn manager-btn-outline" type="button" onClick={onRetry}>
              Повторить
            </button>
          </div>
        ) : count === 0 ? (
          <div className="manager-state" role="status">
            <Users size={32} aria-hidden="true" />
            <h2>{hasFilters ? 'Клиенты не найдены' : 'Пока нет клиентов'}</h2>
            <p>
              {hasFilters
                ? 'Попробуйте изменить запрос или сбросить фильтры.'
                : 'Здесь появятся доступные вам клиенты.'}
            </p>
            {hasFilters && (
              <button type="button" className="manager-btn manager-btn-soft" onClick={resetFilters}>
                Сбросить фильтры
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className="manager-desktop-table"
              role="region"
              aria-label="Список клиентов"
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Клиент</th>
                    <th scope="col">Контакты</th>
                    <th scope="col">Роль</th>
                    <th scope="col">Ответственный</th>
                    <th scope="col">Дата регистрации</th>
                    <th scope="col">
                      <span className="sr-only">Действия</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td>
                        <ClientIdentity client={client} />
                      </td>
                      <td>
                        <ClientContacts client={client} />
                      </td>
                      <td>
                        <span className="manager-badge">
                          {client.user_type === 'LEGAL' ? 'Компания' : 'Клиент'}
                        </span>
                        {client._archiveStatus === 'archived' && (
                          <span className="manager-badge manager-badge-neutral">Архив</span>
                        )}
                      </td>
                      <td className="manager-responsible">
                        {client.responsible_manager_id
                          ? client.responsible_manager_name ||
                            `Менеджер #${client.responsible_manager_id}`
                          : 'Свободен'}
                      </td>
                      <td className="manager-date">{date(client.registration_date)}</td>
                      <td>
                        <ClientActions client={client} {...actions} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="manager-mobile-clients">
              {clients.map((client) => (
                <article key={client.id} className="manager-client-card">
                  <ClientIdentity client={client} />
                  <span className="manager-badge">
                    {client.user_type === 'LEGAL' ? 'Компания' : 'Клиент'}
                    {client._archiveStatus === 'archived' ? ' · Архив' : ''}
                  </span>
                  <ClientContacts client={client} />
                  <dl>
                    <div>
                      <dt>Ответственный</dt>
                      <dd>
                        {client.responsible_manager_id
                          ? client.responsible_manager_name ||
                            `Менеджер #${client.responsible_manager_id}`
                          : 'Свободен'}
                      </dd>
                    </div>
                    <div>
                      <dt>Регистрация</dt>
                      <dd>{date(client.registration_date)}</dd>
                    </div>
                  </dl>
                  <ClientActions client={client} {...actions} />
                </article>
              ))}
            </div>
          </>
        )}
        {!loading && !error && (
          <footer className="manager-pagination">
            <div className="manager-page-summary">
              <label>
                Показать{' '}
                <select
                  aria-label="Записей на странице"
                  value={itemsPerPage}
                  onChange={(event) => onItemsPerPage(Number(event.target.value))}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>{' '}
                записей
              </label>
              <span role="status">
                {first}–{last} из {count}
              </span>
            </div>
            {totalPages > 1 && (
              <nav aria-label="Страницы клиентов">
                <button
                  type="button"
                  className="manager-btn manager-btn-outline"
                  onClick={() => onPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  <span>Назад</span>
                </button>
                {pageNumbers.map((page, index) =>
                  page === '...' ? (
                    <span key={`gap-${index}`} className="manager-page-gap">
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={page}
                      className={`manager-btn manager-page-number ${page === currentPage ? 'manager-btn-primary' : 'manager-btn-outline'}`}
                      aria-label={`Страница ${page}`}
                      aria-current={page === currentPage ? 'page' : undefined}
                      onClick={() => onPage(page)}
                    >
                      {page}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  className="manager-btn manager-btn-outline"
                  onClick={() => onPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  <span>Вперёд</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </footer>
        )}
      </div>
      <ArchiveDialog modal={archiveModal} onClose={onCloseArchive} onConfirm={onConfirmArchive} />
    </section>
  );
}
