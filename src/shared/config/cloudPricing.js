/**
 * Тарифная сетка облачного хранения: цена за 1 м³ в месяц зависит от объёма вещей.
 * Чем больше объём — тем дешевле куб.
 *
 * Бриф Extra Space 02.12.2026:
 * от 1 м³ — 10 000 ₸, от 2 — 8 000, от 3 — 6 000, от 5 — 5 000, от 15 — 4 000.
 * Минимальный объём — 1 м³.
 *
 * Актуальные цены приходят из API `/prices` (типы CLOUD_M3_TIER_*),
 * значения ниже — фолбэк, если API недоступен.
 */
export const CLOUD_VOLUME_TIERS = Object.freeze([
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_1',
    label: 'от 1 м³',
    /** [minVolume, maxVolume) — верхняя граница не входит в диапазон */
    minVolume: 0,
    maxVolume: 2,
    defaultPricePerM3: 10000,
  }),
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_2',
    label: 'от 2 м³',
    minVolume: 2,
    maxVolume: 3,
    defaultPricePerM3: 8000,
  }),
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_3',
    label: 'от 3 м³',
    minVolume: 3,
    maxVolume: 5,
    defaultPricePerM3: 6000,
  }),
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_4',
    label: 'от 5 м³',
    minVolume: 5,
    maxVolume: 15,
    defaultPricePerM3: 5000,
  }),
  Object.freeze({
    priceType: 'CLOUD_M3_TIER_5',
    label: 'от 15 м³',
    minVolume: 15,
    maxVolume: null,
    defaultPricePerM3: 4000,
  }),
]);

/** Минимальный объём для расчёта (бриф). */
export const CLOUD_MIN_VOLUME_M3 = 1;

/** Типы цен из API `/prices`, которыми переопределяются дефолтные ставки. */
export const CLOUD_TIER_PRICE_TYPES = CLOUD_VOLUME_TIERS.map((tier) => tier.priceType);

/**
 * Находит тариф по объёму.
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
 * API-цены принимаем только если сетка валидна (бриф/Figma: 10/8/6/5/4).
 * Иначе на экране остаются старые 8/6/5/5/4 и ломают калькулятор.
 */
export function resolveCloudTierPrices(tierPrices = {}) {
  const values = CLOUD_VOLUME_TIERS.map((tier) => Number(tierPrices?.[tier.priceType]));
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) return {};
  // Невозрастающая шкала; база «от 1 м³» не ниже 10 000; соседние ступени не дублируются зря
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] > values[i - 1]) return {};
  }
  if (values[0] < 10000) return {};
  if (values[2] === values[3]) return {};
  return tierPrices;
}

/**
 * Цена за 1 м³ в месяц для указанного объёма.
 * @param {number} volume объём в м³
 * @param {Record<string, number>} [tierPrices] цены из API по типам CLOUD_M3_TIER_*
 * @returns {number} ₸ за 1 м³ в месяц
 */
export function getCloudPricePerM3(volume, tierPrices = {}) {
  const tier = resolveCloudTier(volume);
  const safe = resolveCloudTierPrices(tierPrices);
  const apiPrice = Number(safe?.[tier.priceType]);
  return Number.isFinite(apiPrice) && apiPrice > 0 ? apiPrice : tier.defaultPricePerM3;
}

/**
 * Стоимость хранения за месяц для указанного объёма.
 * Объём меньше 1 м³ считаем как 1 м³.
 * @param {number} volume объём в м³
 * @param {Record<string, number>} [tierPrices] цены из API по типам CLOUD_M3_TIER_*
 * @returns {number} ₸ в месяц (округлено до целого)
 */
export function getCloudMonthlyPrice(volume, tierPrices = {}) {
  const value = Number(volume);
  if (!Number.isFinite(value) || value <= 0) return 0;
  const billed = Math.max(CLOUD_MIN_VOLUME_M3, value);
  return Math.round(getCloudPricePerM3(billed, tierPrices) * billed);
}

/**
 * Сетка цен для отображения рядом с калькулятором.
 * @param {Record<string, number>} [tierPrices] цены из API по типам CLOUD_M3_TIER_*
 */
export function getCloudTierRows(tierPrices = {}) {
  const safe = resolveCloudTierPrices(tierPrices);
  return CLOUD_VOLUME_TIERS.map((tier) => {
    const apiPrice = Number(safe?.[tier.priceType]);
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
