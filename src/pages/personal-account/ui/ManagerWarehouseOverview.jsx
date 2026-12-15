import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import WarehouseSVGMap from '../../../components/WarehouseSVGMap';
import { ordersApi } from '../../../shared/api/ordersApi';
import {
  countWarehouseBoxes,
  BOX_STATUS_LABELS,
  BOX_STATUS_COLORS,
} from '../../../shared/lib/managerWorkspacePresentation';
import { formatCalendarDate } from '../../../shared/lib/utils/date';
import { getUserProfilePath } from '../../../shared/lib/utils/staffRoutes';
import ManagerOrderPreview from './ManagerOrderPreview';
import { useWindowWidth } from '../../../shared/lib/hooks/useWindowWidth';

const STATUS_ORDER = { OCCUPIED: 0, PENDING: 1, VACANT: 3 };

const pluralBoxes = (count) => {
  const n = Math.abs(count) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return 'боксов';
  if (last === 1) return 'бокс';
  if (last >= 2 && last <= 4) return 'бокса';
  return 'боксов';
};

const formatArea = (value) =>
  Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 1 });

export default function ManagerWarehouseOverview({ warehouse, onManageBox }) {
  const navigate = useNavigate();
  const viewportWidth = useWindowWidth();
  const hasMap = /mega|есентай|esentai|комфорт|komfort/i.test(warehouse.name || '');
  const [mode, setMode] = useState(hasMap ? 'map' : 'list'),
    [selected, setSelected] = useState(null),
    [tier, setTier] = useState(1),
    [openedOrder, setOpenedOrder] = useState(null);
  const storages = useMemo(
    () => (Array.isArray(warehouse.storage) ? warehouse.storage : []),
    [warehouse.storage],
  );
  const { counts, total, freePercent } = useMemo(() => countWarehouseBoxes(storages), [storages]);
  const totalArea = useMemo(
    () =>
      storages.reduce((sum, storage) => {
        // Камеры хранения (не INDIVIDUAL) имеют условный общий объём и в площадь склада не входят
        if (storage.storage_type && storage.storage_type !== 'INDIVIDUAL') return sum;
        const value = Number(storage.total_volume);
        return Number.isFinite(value) ? sum + value : sum;
      }, 0),
    [storages],
  );
  // Порядок как в легенде макета: Занято, В брони, затем прочие статусы, Свободно
  const orderedCounts = Object.entries(counts).sort(
    ([a], [b]) => (STATUS_ORDER[a] ?? 2) - (STATUS_ORDER[b] ?? 2),
  );
  const tiers = [
    ...new Set(storages.map((storage) => storage.tier).filter((value) => value != null)),
  ].sort();
  const {
    data: order,
    error,
    isFetching,
  } = useQuery({
    queryKey: ['manager-selected-box-order', warehouse.id, selected?.id],
    queryFn: () => ordersApi.getPendingOrderByStorageId(selected.id),
    enabled: selected != null && ['PENDING', 'OCCUPIED'].includes(selected.status),
    retry: false,
  });
  if (warehouse.type === 'CLOUD') return null;
  return (
    <section className="manager-workspace" aria-label="Схема и сводка боксов">
      <div className="manager-panel p-5">
        <div className="flex flex-wrap justify-between gap-3">
          <h2 className="manager-warehouse-summary-title">
            {total} {pluralBoxes(total)}
            {totalArea > 0 && ` · ${formatArea(totalArea)} м²`}
          </h2>
          <span className="manager-secondary">
            Свободно {counts.VACANT || 0} из {total} · {freePercent}%
          </span>
        </div>
        <div className="manager-warehouse-bar" aria-label={`Свободно ${freePercent}% боксов`}>
          {orderedCounts.map(([status, count]) => (
            <span
              key={status}
              style={{
                width: `${total ? (count / total) * 100 : 0}%`,
                background: BOX_STATUS_COLORS[status] || '#aeb8b5',
              }}
              title={`${BOX_STATUS_LABELS[status] || status}: ${count}`}
            />
          ))}
        </div>
        <div className="manager-warehouse-legend">
          {orderedCounts.map(([status, count]) => (
            <span key={status}>
              <i style={{ background: BOX_STATUS_COLORS[status] || '#aeb8b5' }} />
              {BOX_STATUS_LABELS[status] || `Статус ${status}`} <b>{count}</b>
            </span>
          ))}
        </div>
      </div>
      <div className="manager-warehouse-scheme">
        <div className="manager-panel p-4">
          <div className="manager-warehouse-controls">
            {(hasMap || tiers.length > 1) ? (
              <div className="manager-segmented" role="radiogroup" aria-label="Ярус">
                {(hasMap ? [1, 2] : tiers).map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={Number(tier) === Number(value)}
                    className={Number(tier) === Number(value) ? 'is-active' : ''}
                    onClick={() => setTier(Number(value))}
                  >
                    Ярус {value}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}
            <div className="manager-segmented" role="radiogroup" aria-label="Вид боксов">
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'map'}
                className={mode === 'map' ? 'is-active' : ''}
                disabled={!hasMap}
                title={hasMap ? undefined : 'Схема для этого склада недоступна'}
                onClick={() => setMode('map')}
              >
                Схема
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'list'}
                className={mode === 'list' ? 'is-active' : ''}
                onClick={() => setMode('list')}
              >
                Список
              </button>
            </div>
          </div>
          {!storages.length ? (
            <p className="manager-state">Данные о боксах отсутствуют</p>
          ) : mode === 'map' ? (
            <div className="manager-warehouse-map">
              <WarehouseSVGMap
                key={`${warehouse.id}-${viewportWidth}`}
                warehouse={warehouse}
                storageBoxes={storages}
                selectedStorage={selected}
                selectedMap={tier}
                onMapChange={setTier}
                onBoxSelect={setSelected}
                palette="status"
                hideMapSelector
              />
            </div>
          ) : (
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th>Бокс</th>
                    <th>Площадь</th>
                    <th>Ярус</th>
                    <th>Статус</th>
                    <th>
                      <span className="sr-only">Действие</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {storages
                    .filter(
                      (storage) =>
                        tiers.length < 2 ||
                        storage.tier == null ||
                        Number(storage.tier) === Number(tier),
                    )
                    .map((storage) => (
                      <tr key={storage.id}>
                        <td className="py-3">{storage.name}</td>
                        <td>{storage.total_volume != null ? `${storage.total_volume} м²` : '—'}</td>
                        <td>{storage.tier ?? '—'}</td>
                        <td>
                          {BOX_STATUS_LABELS[storage.status] || storage.status || 'Не указан'}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="manager-btn manager-btn-outline"
                            onClick={() => setSelected(storage)}
                          >
                            Выбрать
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <aside className="manager-panel manager-warehouse-box p-5" aria-label="Выбранный бокс">
          {selected ? (
            <>
              <span className="manager-badge manager-badge-neutral">
                {BOX_STATUS_LABELS[selected.status] || selected.status}
              </span>
              <h2 className="text-lg font-semibold mt-3">Бокс № {selected.name}</h2>
              <dl>
                <div>
                  <dt>Площадь</dt>
                  <dd>
                    {selected.total_volume != null ? `${selected.total_volume} м²` : 'Не указана'}
                  </dd>
                </div>
                <div>
                  <dt>Ярус</dt>
                  <dd>{selected.tier ?? 'Не указан'}</dd>
                </div>
              </dl>
              {isFetching ? (
                <p role="status" className="manager-secondary mt-3">
                  Загрузка заказа…
                </p>
              ) : error ? (
                <p className="manager-secondary mt-3">Данные заказа недоступны</p>
              ) : (
                order &&
                ['PENDING', 'OCCUPIED'].includes(selected.status) && (
                  <>
                    <dl>
                      <div>
                        <dt>Клиент</dt>
                        <dd>{order.user?.name || 'Не указан'}</dd>
                      </div>
                      <div>
                        <dt>Заказ</dt>
                        <dd>#{order.id}</dd>
                      </div>
                      <div>
                        <dt>Срок</dt>
                        <dd>{order.end_date ? formatCalendarDate(order.end_date) : 'Не указан'}</dd>
                      </div>
                      <div>
                        <dt>Оплата</dt>
                        <dd>
                          {order.payment_status === 'PAID'
                            ? 'Оплачено'
                            : order.payment_status === 'UNPAID'
                              ? 'Не оплачено'
                              : 'Нет данных'}
                        </dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      className="manager-btn manager-btn-outline mt-3"
                      onClick={() => setOpenedOrder(order.id)}
                    >
                      Открыть заказ
                    </button>
                    {order.user?.id && (
                      <button
                        type="button"
                        className="manager-btn manager-btn-soft mt-3"
                        onClick={() => navigate(getUserProfilePath(order.user.id, 'MANAGER'))}
                      >
                        Профиль клиента
                      </button>
                    )}
                  </>
                )
              )}
              {['PENDING', 'OCCUPIED'].includes(selected.status) && (
                <button
                  type="button"
                  className="manager-btn manager-btn-outline mt-3"
                  onClick={() => onManageBox(selected)}
                >
                  Управление боксом
                </button>
              )}
            </>
          ) : (
            <p className="manager-secondary">Выберите бокс на схеме или в списке</p>
          )}
        </aside>
      </div>
      <ManagerOrderPreview orderId={openedOrder} onClose={() => setOpenedOrder(null)} />
    </section>
  );
}
