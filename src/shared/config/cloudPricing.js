/**
 * Тарифная сетка облачного хранения: цена за 1 м³ в месяц зависит от объёма вещей.
 * Чем больше объём — тем дешевле куб.
 *
 * Значения дублируют backend (`src/main/service/price/CloudVolumePricing.js`),
 * поэтому меняются только парой: фронт показывает и считает превью,
 * backend считает итоговую цену заказа.
 *
 * Актуальные цены приходят из API `/prices` (типы CLOUD_M3_TIER_*),
 * значения ниже — фолбэк, если API недоступен.
 */
export const CLOUD_VOLUME_TIERS = Object.freeze([
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_1',
    label: '1 м³',
    /** [minVolume, maxVolume) — верхняя граница не входит в диапазон */
    minVolume: 0,
    maxVolume: 2,
    defaultPricePerM3: 8000,
  }),
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_2',
    label: '2 м³',
    minVolume: 2,
    maxVolume: 3,
    defaultPricePerM3: 6000,
  }),
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_3',
    label: 'от 3 м³',
    minVolume: 3,
    maxVolume: null,
    defaultPricePerM3: 5000,
  }),
]);

/** Типы цен из API `/prices`, которыми переопределяются дефолтные ставки. */
export const CLOUD_TIER_PRICE_TYPES = CLOUD_VOLUME_TIERS.map((tier) => tier.priceType);

/**
 * Находит тариф по объёму: 1 м³ и меньше 2 — первый, 2–3 — второй, от 3 — третий.
 * @param {number} volume объём в м³
 * @returns {typeof CLOUD_VOLUME_TIERS[number]}
 */
export function resolveCloudTier(volume) {
  const value = Number(volume);
  if (!Number.isFinite(value) || value <= 0) return CLOUD_VOLUME_TIERS[0];
  return (
    CLOUD_VOLUME_TIERS.find((tier) => tier.maxVolume === null || value < tier.maxVolume) ||
    CLOUD_VOLUME_TIERS[CLOUD_VOLUME_TIERS.length - 1]
  );
}

/**
 * Цена за 1 м³ в месяц для указанного объёма.
 * @param {number} volume объём в м³
 * @param {Record<string, number>} [tierPrices] цены из API по типам CLOUD_M3_TIER_*
 * @returns {number} ₸ за 1 м³ в месяц
 */
export function getCloudPricePerM3(volume, tierPrices = {}) {
  const tier = resolveCloudTier(volume);
  const apiPrice = Number(tierPrices?.[tier.priceType]);
  return Number.isFinite(apiPrice) && apiPrice > 0 ? apiPrice : tier.defaultPricePerM3;
}

/**
 * Стоимость хранения за месяц для указанного объёма.
 * @param {number} volume объём в м³
 * @param {Record<string, number>} [tierPrices] цены из API по типам CLOUD_M3_TIER_*
 * @returns {number} ₸ в месяц (округлено до целого)
 */
export function getCloudMonthlyPrice(volume, tierPrices = {}) {
  const value = Number(volume);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(getCloudPricePerM3(value, tierPrices) * value);
}

/**
 * Сетка цен для отображения рядом с калькулятором.
 * @param {Record<string, number>} [tierPrices] цены из API по типам CLOUD_M3_TIER_*
 */
export function getCloudTierRows(tierPrices = {}) {
  return CLOUD_VOLUME_TIERS.map((tier) => {
    const apiPrice = Number(tierPrices?.[tier.priceType]);
    const pricePerM3 =
      Number.isFinite(apiPrice) && apiPrice > 0 ? apiPrice : tier.defaultPricePerM3;
    return {
      priceType: tier.priceType,
      label: tier.label,
      pricePerM3,
      priceLabel: `${pricePerM3.toLocaleString('ru-RU')} ₸`,
    };
  });
}
