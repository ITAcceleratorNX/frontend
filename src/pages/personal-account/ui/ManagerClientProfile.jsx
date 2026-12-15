import { ArrowLeft, Loader2, Pencil } from 'lucide-react';
import Sidebar from './Sidebar';
import MobileSidebar from './MobileSidebar';
import StaffThemeWrapper from './StaffThemeWrapper';
import ResponsibleManagerSelect from './ResponsibleManagerSelect';
import ManagerClientOrders from './ManagerClientOrders';
import { Switch } from '../../../components/ui/switch';
import { formatCalendarDate } from '../../../shared/lib/utils/date';

function ProfileDetail({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || <span className="manager-missing">Не указано</span>}</dd>
    </div>
  );
}

export default function ManagerClientProfile({
  client,
  currentUser,
  isMobile,
  loading,
  error,
  onRetry,
  onBack,
  onNavigate,
  editing,
  onEdit,
  profileForm,
  onClaim,
  onTransfer,
  updatingManager,
  onOrderLimit,
  updatingOrderLimit,
}) {
  const allowedClient = client?.role === 'USER' ? client : null;
  const legal = allowedClient?.user_type === 'LEGAL';
  const own =
    allowedClient?.responsible_manager_id != null &&
    String(allowedClient.responsible_manager_id) === String(currentUser.id);
  const formatDate = (value) => (value ? formatCalendarDate(value) || 'Не указано' : null);

  return (
    <StaffThemeWrapper user={currentUser} className="min-h-screen flex flex-col">
      <div className="flex flex-1 min-w-0">
        {!isMobile && <Sidebar activeNav="clientsAndOrders" setActiveNav={onNavigate} />}
        <main className="flex-1 min-w-0 overflow-x-hidden bg-gray-50">
          {isMobile && (
            <div className="manager-mobile-header">
              <span className="text-[#004743] font-bold">EXTRA SPACE</span>
              <MobileSidebar activeNav="clientsAndOrders" setActiveNav={onNavigate} />
            </div>
          )}
          <button
            type="button"
            onClick={onBack}
            className="manager-btn manager-btn-outline manager-profile-back"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Назад к списку
          </button>
          {loading ? (
            <div className="manager-state" role="status">
              <Loader2 className="animate-spin" aria-hidden="true" />
              <p>Загрузка профиля…</p>
            </div>
          ) : !allowedClient ? (
            <div className="manager-panel manager-state" role="alert">
              <h1>{client ? 'Нет доступа к этому профилю' : 'Не удалось открыть профиль'}</h1>
              <p>{error || 'Клиент не найден или у вас нет доступа.'}</p>
              {!client && (
                <button type="button" className="manager-btn manager-btn-outline" onClick={onRetry}>
                  Повторить
                </button>
              )}
            </div>
          ) : (
            <div className="manager-client-layout">
              <aside className="manager-panel manager-profile-card" aria-label="Профиль клиента">
                <header className="manager-profile-identity">
                  <span className="manager-avatar" aria-hidden="true">
                    {(client.name || client.email || 'К').charAt(0).toUpperCase()}
                  </span>
                  <h1>{client.name || 'Имя не указано'}</h1>
                  <p className="manager-secondary">
                    ID: {client.public_id ? `#${client.public_id}` : 'не указан'}
                  </p>
                  <span className="manager-badge">{legal ? 'Компания' : 'Клиент'}</span>
                </header>
                <section className="manager-profile-section">
                  <div className="manager-profile-section-heading">
                    <h2>Данные профиля</h2>
                    <span className="manager-badge manager-badge-neutral">
                      {legal ? 'Юр. лицо' : 'Физ. лицо'}
                    </span>
                    {!editing && (
                      <button
                        type="button"
                        className="manager-btn manager-icon-btn"
                        title="Редактировать профиль"
                        aria-label="Редактировать профиль"
                        data-tooltip="Редактировать профиль"
                        onClick={onEdit}
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {editing ? (
                    profileForm
                  ) : (
                    <dl className="manager-profile-details">
                      <ProfileDetail label="Email" value={client.email} />
                      <ProfileDetail label="Телефон" value={client.phone} />
                      {legal ? (
                        <>
                          <ProfileDetail label="Наименование" value={client.company_name} />
                          <ProfileDetail label="БИН/ИИН" value={client.bin_iin} />
                          <ProfileDetail label="БИК" value={client.bik} />
                          <ProfileDetail label="ИИК" value={client.iik} />
                          <ProfileDetail
                            label="Юр. адрес"
                            value={
                              client.legal_address &&
                              [
                                client.legal_address.region,
                                client.legal_address.city,
                                client.legal_address.street,
                                client.legal_address.house,
                                client.legal_address.building,
                                client.legal_address.office,
                                client.legal_address.postal_code,
                              ]
                                .filter(Boolean)
                                .join(', ')
                            }
                          />
                        </>
                      ) : (
                        <>
                          <ProfileDetail label="ИИН" value={client.iin} />
                          <ProfileDetail label="Дата рождения" value={formatDate(client.bday)} />
                          <ProfileDetail label="Адрес" value={client.address} />
                        </>
                      )}
                      <ProfileDetail
                        label="Дата регистрации"
                        value={formatDate(client.registration_date)}
                      />
                    </dl>
                  )}
                </section>
                <section className="manager-profile-section manager-profile-assignment">
                  <h2>Ответственный менеджер</h2>
                  <div className="manager-profile-assignment-row">
                    <p>
                      {client.responsible_manager_name ||
                        (client.responsible_manager_id
                          ? `Менеджер #${client.responsible_manager_id}`
                          : 'Свободен')}
                    </p>
                    {!client.responsible_manager_id && (
                      <button
                        type="button"
                        className="manager-reset"
                        onClick={onClaim}
                        disabled={updatingManager}
                      >
                        {updatingManager ? 'Закрепление…' : 'Закрепить за собой'}
                      </button>
                    )}
                  </div>
                  {own && (
                    <ResponsibleManagerSelect
                      value=""
                      onChange={onTransfer}
                      excludeUserId={currentUser.id}
                      allowEmpty={false}
                      disabled={updatingManager}
                      label="Передать другому менеджеру"
                      placeholder="Выберите менеджера"
                    />
                  )}
                </section>
                <section className="manager-profile-section">
                  <div className="manager-profile-limit">
                    <label htmlFor="manager-client-order-limit">
                      Разрешить аренду более 2 боксов
                    </label>
                    <Switch
                      id="manager-client-order-limit"
                      checked={Boolean(client.can_exceed_order_limit)}
                      onCheckedChange={onOrderLimit}
                      disabled={updatingOrderLimit}
                    />
                  </div>
                  <p className="manager-secondary">
                    При включении клиент сможет заказывать более 2 активных боксов одновременно
                  </p>
                  <p className="manager-secondary">
                    {updatingOrderLimit
                      ? 'Сохранение…'
                      : client.can_exceed_order_limit
                        ? 'Клиент может заказывать более 2 боксов'
                        : 'Клиент ограничен 2 активными боксами'}
                  </p>
                </section>
              </aside>
              <ManagerClientOrders key={client.id} userId={client.id} />
            </div>
          )}
        </main>
      </div>
    </StaffThemeWrapper>
  );
}
