import { trackEvent, LP_EVENTS } from '@/shared/lib/analytics.js';
import { FIRST_MONTH_PROMO_ENABLED, PROMO_ID, PROMO_LEAD_NOTE } from './firstMonthPromo.js';

/** Человек нажал «Получить скидку» в этом визите: ближайшая заявка считается заявкой по акции. */
const PROMO_LEAD_KEY = 'extraspace_promo_lead';

export function markPromoLead() {
  try {
    sessionStorage.setItem(PROMO_LEAD_KEY, PROMO_ID);
  } catch {
    /* ignore */
  }
}

function isPromoLead() {
  if (!FIRST_MONTH_PROMO_ENABLED) return false;
  try {
    return sessionStorage.getItem(PROMO_LEAD_KEY) === PROMO_ID;
  } catch {
    return false;
  }
}

/** Пометка «Акция -50%» для менеджера либо null. */
export function getPromoLeadNote() {
  return isPromoLead() ? PROMO_LEAD_NOTE : null;
}

/** Клики и показы акции. */
export function trackPromoEvent(eventName) {
  trackEvent(eventName, { landing_page: window.location.pathname, promo: PROMO_ID });
}

/**
 * `form_submit_lead` после успешной отправки любой формы.
 * В params нельзя передавать имя, телефон и другие личные данные.
 */
export function trackLeadSubmitted(params = {}) {
  trackEvent(LP_EVENTS.FORM_SUBMIT_LEAD, {
    ...params,
    ...(isPromoLead() ? { promo: PROMO_ID } : {}),
  });
  try {
    sessionStorage.removeItem(PROMO_LEAD_KEY);
  } catch {
    /* ignore */
  }
}
