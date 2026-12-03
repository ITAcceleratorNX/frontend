import megaTowersLayoutData1 from '../../assets/mega-towers-1-storage.json';
import megaTowersLayoutData2 from '../../assets/mega-towers-2-storage.json';
import mainWarehouseLayoutData from '../../assets/Main_Individual_storage.json';
import komfortLayoutData1 from '../../assets/ZHK_Komfort_storage.json';
import komfortLayoutData2 from '../../assets/second_ZHK_Komfort_storage.json';

const getWarehouseName = (warehouseOrName) =>
  (typeof warehouseOrName === 'string' ? warehouseOrName : warehouseOrName?.name ?? '').toLowerCase();

export const isEsentaiWarehouse = (warehouseOrName) => {
  const name = getWarehouseName(warehouseOrName);
  return name.includes('есентай') || name.includes('esentai');
};

/** Mega Tower скрыт с публичного бронирования (бриф Extra Space 02.12.2026). */
export const isMegaTowerWarehouse = (warehouseOrName) => {
  const name = getWarehouseName(warehouseOrName);
  return name.includes('mega') || name.includes('кекилбай');
};

/** Допустимые площади боксов по брифу Extra Space (м²). */
export const ALLOWED_BOX_AREAS_M2 = Object.freeze([3, 6, 7]);

export const isAllowedBoxAreaM2 = (area) => {
  const value = Math.round(Number(area) * 100) / 100;
  if (!Number.isFinite(value) || value <= 0) return false;
  return ALLOWED_BOX_AREAS_M2.some((allowed) => Math.abs(allowed - value) < 0.05);
};


export const filterVisibleWarehouses = (warehouses) => {
  if (!Array.isArray(warehouses)) {
    return [];
  }
  return warehouses.filter(
    (warehouse) => !isEsentaiWarehouse(warehouse) && !isMegaTowerWarehouse(warehouse),
  );
};

/**
 * Возвращает имена боксов для текущего яруса склада.
 * @param {string} warehouseName
 * @param {number} selectedMap - 1 или 2
 * @returns {Set<string>} множество имён боксов в нижнем регистре
 */
export function getLayoutBoxNames(warehouseName, selectedMap = 1) {
  const name = (warehouseName || '').toLowerCase();
  const mapNum = selectedMap || 1;

  let layoutData;
  if (name.includes('mega')) {
    layoutData = mapNum === 1 ? megaTowersLayoutData1 : megaTowersLayoutData2;
  } else if (isEsentaiWarehouse(name)) {
    layoutData = mainWarehouseLayoutData;
  } else if (name.includes('комфорт') || name.includes('komfort')) {
    layoutData = mapNum === 1 ? komfortLayoutData1 : komfortLayoutData2;
  } else {
    layoutData = megaTowersLayoutData1;
  }

  const names = new Set();
  (layoutData || []).forEach((box) => {
    if (box?.name) names.add(box.name.toLowerCase());
  });
  return names;
}
