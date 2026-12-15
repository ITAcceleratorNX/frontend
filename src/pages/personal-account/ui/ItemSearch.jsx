import React, { useState, useRef } from 'react';
import { useAuth } from '../../../shared/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getUserProfilePath } from '../../../shared/lib/utils/staffRoutes';
import ManagerOrderPreview from './ManagerOrderPreview';
import { Search, Package, MapPin, User, Phone, Truck, Clock, Edit } from 'lucide-react';
import { showSuccessToast, showErrorToast } from '../../../shared/lib/toast';
import { ordersApi } from '../../../shared/api/ordersApi';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import EditLocationModal from './EditLocationModal';

const MANAGER_SEARCH_GROUPS = [
  ['Вещь и заказ', [
    ['itemId', 'ID вещи', 'Например: 26328001'],
    ['boxNumber', 'Номер бокса', 'Например: 59'],
    ['orderId', 'ID заказа', 'Номер заявки, например: 371'],
  ]],
  ['Клиент', [
    ['clientName', 'Имя или фамилия', 'Например: Сапаров'],
    ['phone', 'Телефон', '+7 (___) ___-__-__'],
    ['email', 'Email', 'Почта клиента'],
    ['iin', 'ИИН', '12 цифр'],
  ]],
];

const pluralItems = (count) => {
  const n = Math.abs(Number(count)) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return 'вещей';
  if (last === 1) return 'вещь';
  if (last >= 2 && last <= 4) return 'вещи';
  return 'вещей';
};

const ItemSearch = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isManager = user?.role === 'MANAGER';
  const [openedOrderId, setOpenedOrderId] = useState(null);
  const [searchError, setSearchError] = useState('');
  const searchSequence = useRef(0);
  const [filters, setFilters] = useState({
    itemId: '',
    clientName: '',
    boxNumber: '',
    orderId: '',
    phone: '',
    email: '',
    iin: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchMeta, setSearchMeta] = useState(null);
  const [searchPage, setSearchPage] = useState(1);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const getCargoMarkText = (mark) => {
    const cargoMap = { NO: 'Обычный', HEAVY: 'Тяжёлый', FRAGILE: 'Хрупкий' };
    return cargoMap[mark] || mark;
  };

  const getMovingStatusText = (status, direction) => {
    if (status === 'PENDING') return direction === 'TO_CLIENT' ? 'В ожидании (со склада)' : 'В ожидании (от клиента)';
    if (status === 'IN_PROGRESS') return direction === 'TO_CLIENT' ? 'В пути к клиенту' : 'В пути к складу';
    if (status === 'DELIVERED') return direction === 'TO_CLIENT' ? 'Доставлено клиенту' : 'Доставлено на склад';
    const statusMap = { COURIER_ASSIGNED: 'Курьер назначен', COURIER_IN_TRANSIT: 'Курьер в пути', COURIER_AT_CLIENT: 'Курьер у клиента', FINISHED: 'Завершено', CANCELLED: 'Отменено' };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      PENDING: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      IN_PROGRESS: 'text-purple-600 bg-purple-50 border-purple-200',
      DELIVERED: 'text-green-600 bg-green-50 border-green-200',
      COURIER_ASSIGNED: 'text-blue-600 bg-blue-50 border-blue-200',
      COURIER_IN_TRANSIT: 'text-purple-600 bg-purple-50 border-purple-200',
      COURIER_AT_CLIENT: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    };
    return colorMap[status] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const hasActiveFilters = Object.values(filters).some(v => v != null && String(v).trim() !== '');

  const handleSearchItems = async (page = 1) => {
    const request = ++searchSequence.current;
    setSearchError('');
    setSearchPerformed(true);
    setIsLoading(true);
    try {
      const result = await ordersApi.searchItems(filters, page, 20);
      if (request !== searchSequence.current) return;
      setSearchResults(result.data || []);
      setSearchMeta(result.meta || null);
      setSearchPage(page);
      if ((result.data || []).length > 0) showSuccessToast('Найдены вещи');
      else if (hasActiveFilters) showErrorToast('Вещи не найдены');
    } catch (error) {
      if (request !== searchSequence.current) return;
      setSearchError('Не удалось выполнить поиск вещей. Повторите попытку.');
      console.error('Ошибка при поиске вещей:', error);
      showErrorToast('Не удалось выполнить поиск вещей');
      setSearchResults([]);
      setSearchMeta(null);
    } finally {
      if (request === searchSequence.current) setIsLoading(false);
    }
  };

  const handleResetFilters = () => {
    searchSequence.current += 1;
    setIsLoading(false);
    setSearchError('');
    setFilters({
      itemId: '',
      clientName: '',
      boxNumber: '',
      orderId: '',
      phone: '',
      email: '',
      iin: '',
    });
    setSearchResults([]);
    setSearchMeta(null);
    setSearchPage(1);
    setSearchPerformed(false);
  };

  const handleEditLocation = (item) => {
    setSelectedItem(item);
    setIsLocationModalOpen(true);
  };

  const handleLocationUpdated = (updatedItem) => {
    setSearchResults(prev => prev.map(r =>
      r.item?.id === updatedItem?.id ? { ...r, item: { ...r.item, location: updatedItem.physical_location } } : r
    ));
  };

  const renderItemCard = (data) => {
    const d = data;
    const item = d.item || {};
    return (
      <Card key={item.id || d.order_id + '-' + item.public_id} className="p-4 sm:p-6 shadow-sm border border-gray-100 rounded-xl hover:border-[#00A991]/30 transition-colors">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-[#00A991] border-b border-gray-200 pb-2">Информация о вещи</h3>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div><p className="text-xs sm:text-sm text-gray-500">ID вещи</p><p className="font-semibold">{item.public_id}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div><p className="text-xs sm:text-sm text-gray-500">Название</p><p className="font-semibold">{item.name}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div><p className="text-xs sm:text-sm text-gray-500">Объём</p><p className="font-semibold">{item.volume} м³</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div><p className="text-xs sm:text-sm text-gray-500">Тип груза</p><p className="font-semibold">{getCargoMarkText(item.cargo_mark)}</p></div>
            </div>
            {d.status != null && (
              <div className="pt-2">
                <p className="text-xs sm:text-sm text-gray-500 mb-2">Статус доставки</p>
                <div className={`inline-flex items-center px-3 py-2 rounded-full border text-xs sm:text-sm font-medium ${getStatusColor(d.status)}`}>
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  {getMovingStatusText(d.status, d.direction)}
                </div>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-[#00A991] border-b border-gray-200 pb-2">Доставка и заказ</h3>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-gray-500">Склад</p>
                <p className="font-semibold text-sm sm:text-base">{d.warehouseAddress || '—'}</p>
                {d.storageName && <p className="text-xs sm:text-sm text-gray-600">Бокс: {d.storageName}</p>}
                {d.storage_type === 'CLOUD' && (
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <p className="text-xs sm:text-sm text-gray-600">Расположение: {item.location || 'Пока не определен'}</p>
                    <Button aria-label="Изменить расположение вещи" title="Изменить расположение вещи" variant="ghost" size="sm" onClick={() => handleEditLocation(item)} className="h-6 w-6 p-0 text-gray-500 hover:text-[#00A991]">
                      <Edit className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div><p className="text-xs sm:text-sm text-gray-500">Клиент</p>{isManager && (d.user_id || d.userId) ? <button type="button" className="manager-payment-order-link" onClick={() => navigate(getUserProfilePath(d.user_id || d.userId, user.role))}>{d.userName || 'Открыть профиль'}</button> : <p className="font-semibold">{d.userName || '—'}</p>}</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#00A991]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-[#00A991]" />
              </div>
              <div><p className="text-xs sm:text-sm text-gray-500">Телефон</p><p className="font-semibold">{d.userPhone || '—'}</p></div>
            </div>
            <div className="bg-[#00A991]/5 border border-[#00A991]/20 rounded-lg p-3 sm:p-4 mt-3">
              <p className="text-xs sm:text-sm text-gray-600 mb-1">Принадлежит заказу</p>
              {isManager && d.order_id ? <button type="button" className="manager-payment-order-link" onClick={() => setOpenedOrderId(d.order_id)}>Заказ #{d.order_id}</button> : <p className="font-semibold text-[#00A991]">Заказ #{d.order_id}</p>}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className={isManager ? 'manager-workspace manager-item-search w-full min-w-0' : 'manager-workspace manager-item-search w-full max-w-6xl mx-auto p-4 sm:p-6 min-w-0'}>
      {isManager ? (
        <header className="manager-page-heading">
          <h1>Поиск вещей</h1>
        </header>
      ) : (
        <h2 className="text-lg sm:text-xl font-bold text-[#00A991] mb-4">Поиск вещей</h2>
      )}

      {/* Фильтры поиска вещей */}
      <div className={isManager ? 'manager-panel manager-item-search-form' : 'bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6 mb-6'}>
        <p className={isManager ? 'manager-item-search-hint' : 'text-sm text-gray-600 mb-4'}>
          {isManager ? 'Заполните одно или несколько полей' : 'Используйте один или несколько параметров для поиска вещей'}
        </p>
        {isManager ? <form onSubmit={(event) => { event.preventDefault(); handleSearchItems(1); }}>
          <div className="manager-search-groups">{MANAGER_SEARCH_GROUPS.map(([title, fields]) => (
            <fieldset key={title}>
              <legend>{title}</legend>
              <div className={fields.length === 3 ? 'manager-search-row manager-search-row-3' : 'manager-search-row'}>
                {fields.map(([key, label, placeholder]) => (
                  <label key={key} className="manager-field">
                    <span>{label}</span>
                    <input
                      className="manager-input"
                      value={filters[key]}
                      placeholder={placeholder}
                      onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}
                      type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                      inputMode={key === 'iin' || key === 'itemId' || key === 'orderId' ? 'numeric' : undefined}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}</div>
          <div className="manager-form-actions manager-item-search-actions">
            {hasActiveFilters && <button type="button" className="manager-btn manager-btn-outline" onClick={handleResetFilters}>Сбросить</button>}
            <button type="submit" className="manager-btn manager-btn-primary" disabled={isLoading}>{isLoading ? 'Поиск…' : 'Найти вещи'}</button>
          </div>
        </form> : <><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">ID вещи</label>
            <input
              type="text"
              placeholder="ID вещи..."
              value={filters.itemId}
              onChange={(e) => setFilters(f => ({ ...f, itemId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Имя или фамилия клиента</label>
            <input
              type="text"
              placeholder="Поиск по имени..."
              value={filters.clientName}
              onChange={(e) => setFilters(f => ({ ...f, clientName: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Номер бокса</label>
            <input
              type="text"
              placeholder="Номер бокса..."
              value={filters.boxNumber}
              onChange={(e) => setFilters(f => ({ ...f, boxNumber: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">ID заказа (номер заявки)</label>
            <input
              type="text"
              placeholder="ID заказа..."
              value={filters.orderId}
              onChange={(e) => setFilters(f => ({ ...f, orderId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Телефон</label>
            <input
              type="text"
              placeholder="Номер телефона..."
              value={filters.phone}
              onChange={(e) => setFilters(f => ({ ...f, phone: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="text"
              placeholder="Почта..."
              value={filters.email}
              onChange={(e) => setFilters(f => ({ ...f, email: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">ИИН</label>
            <input
              type="text"
              placeholder="ИИН..."
              value={filters.iin}
              onChange={(e) => setFilters(f => ({ ...f, iin: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A991] focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => handleSearchItems(1)}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#00A991] hover:bg-[#008c75] rounded-lg transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <span className="flex items-center gap-2"><span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> Поиск...</span>
            ) : (
              <><Search className="w-4 h-4 mr-2" /> Найти вещи</>
            )}
          </button>
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-[#00A991] bg-[#00A991]/10 hover:bg-[#00A991]/20 rounded-lg transition-colors"
            >
              Сбросить фильтры
            </button>
          )}
        </div></>}
      </div>

      {searchError && <div role="alert" className="manager-panel p-4 mb-4"><p>{searchError}</p><button type="button" className="manager-btn manager-btn-outline mt-2" onClick={() => handleSearchItems(searchPage)}>Повторить поиск</button></div>}
      {isManager && <ManagerOrderPreview orderId={openedOrderId} onClose={() => setOpenedOrderId(null)} />}
      {/* Результаты поиска вещей по фильтрам */}
      {isManager && searchResults.length > 0 && (
        <section className="manager-panel manager-item-results" aria-label="Результаты поиска вещей">
          <header>
            <h2>Найдено: {searchMeta?.total ?? searchResults.length} {pluralItems(searchMeta?.total ?? searchResults.length)}</h2>
          </header>
          <div className="manager-item-results-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">ID вещи</th>
                  <th scope="col">Название</th>
                  <th scope="col">Объём</th>
                  <th scope="col">Тип груза</th>
                  <th scope="col">Склад и бокс</th>
                  <th scope="col">Клиент</th>
                  <th scope="col">Заказ</th>
                </tr>
              </thead>
              <tbody>
                {searchResults.map((d) => {
                  const item = d.item || {};
                  const clientId = d.user_id || d.userId;
                  return (
                    <tr key={item.id || `${d.order_id}-${item.public_id}`}>
                      <td className="manager-item-id">{item.public_id || '—'}</td>
                      <td>
                        {item.name || '—'}
                        {d.status != null && (
                          <span className="manager-secondary manager-item-delivery">{getMovingStatusText(d.status, d.direction)}</span>
                        )}
                      </td>
                      <td className="manager-nowrap">{item.volume != null ? `${item.volume} м³` : '—'}</td>
                      <td><span className="manager-badge manager-badge-neutral">{getCargoMarkText(item.cargo_mark)}</span></td>
                      <td>
                        {d.warehouseAddress || '—'}
                        {d.storageName && <span className="manager-secondary">Бокс {d.storageName}</span>}
                        {d.storage_type === 'CLOUD' && (
                          <span className="manager-secondary manager-item-location">
                            {item.location || 'Расположение не определено'}
                            <button type="button" className="manager-link-icon" aria-label="Изменить расположение вещи" title="Изменить расположение вещи" onClick={() => handleEditLocation(item)}>
                              <Edit size={12} aria-hidden="true" />
                            </button>
                          </span>
                        )}
                      </td>
                      <td>
                        {clientId ? (
                          <button type="button" className="manager-payment-order-link" onClick={() => navigate(getUserProfilePath(clientId, user.role))}>{d.userName || 'Открыть профиль'}</button>
                        ) : (d.userName || '—')}
                        {d.userPhone && <span className="manager-secondary">{d.userPhone}</span>}
                      </td>
                      <td>
                        {d.order_id ? (
                          <button type="button" className="manager-item-order" onClick={() => setOpenedOrderId(d.order_id)}>Заказ #{d.order_id}</button>
                        ) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <footer className="manager-pagination">
            <span className="manager-page-summary">
              {searchMeta?.totalPages > 1 ? `Страница ${searchPage} из ${searchMeta.totalPages}` : `1–${searchResults.length} из ${searchMeta?.total ?? searchResults.length}`}
            </span>
            {searchMeta && searchMeta.totalPages > 1 && (
              <nav aria-label="Страницы результатов">
                <button type="button" className="manager-btn manager-btn-outline" onClick={() => handleSearchItems(searchPage - 1)} disabled={searchPage <= 1}>Назад</button>
                <button type="button" className="manager-btn manager-btn-outline" onClick={() => handleSearchItems(searchPage + 1)} disabled={searchPage >= searchMeta.totalPages}>Вперёд</button>
              </nav>
            )}
          </footer>
        </section>
      )}
      {!isManager && searchResults.length > 0 && (
        <div className="mb-8">
          <p className="text-sm text-gray-600 mb-3">
            Найдено: <span className="font-semibold text-[#00A991]">{searchMeta?.total ?? searchResults.length}</span> вещей
          </p>
          <div className="space-y-4">
            {searchResults.map(renderItemCard)}
          </div>
          {searchMeta && searchMeta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 pt-4 border-t border-gray-100">
              <button
                onClick={() => handleSearchItems(searchPage - 1)}
                disabled={searchPage <= 1}
                className="px-3 py-2 text-sm font-medium text-[#00A991] bg-[#00A991]/10 rounded-lg hover:bg-[#00A991]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Назад
              </button>
              <span className="text-sm text-gray-600 px-2">{searchPage} / {searchMeta.totalPages}</span>
              <button
                onClick={() => handleSearchItems(searchPage + 1)}
                disabled={searchPage >= searchMeta.totalPages}
                className="px-3 py-2 text-sm font-medium text-[#00A991] bg-[#00A991]/10 rounded-lg hover:bg-[#00A991]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Вперед
              </button>
            </div>
          )}
        </div>
      )}

      {!isLoading && !searchError && searchPerformed && searchResults.length === 0 && (
        <div className="text-center py-8 bg-white rounded-xl border border-gray-200 text-gray-500 text-sm sm:text-base mb-8">
          Вещи не найдены. Измените параметры поиска или сбросьте фильтры.
        </div>
      )}

      <EditLocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        item={selectedItem}
        onLocationUpdated={handleLocationUpdated}
      />
    </div>
  );
};

export default ItemSearch;
