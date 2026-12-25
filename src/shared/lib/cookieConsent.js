/** Cookie consent (12 months). Used by banner + footer «Настройки cookie». */

export const COOKIE_CONSENT_KEY = 'extraspace_cookie_consent';
export const COOKIE_CONSENT_EVENT = 'extraspace:cookie-consent';
const MAX_AGE_DAYS = 365;

export function getCookieConsent() {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.choice || !parsed?.ts) return null;
    const ageMs = Date.now() - Number(parsed.ts);
    if (!Number.isFinite(ageMs) || ageMs > MAX_AGE_DAYS * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(COOKIE_CONSENT_KEY);
      return null;
    }
    return parsed.choice === 'granted' || parsed.choice === 'denied' ? parsed.choice : null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(choice) {
  const value = choice === 'granted' ? 'granted' : 'denied';
  localStorage.setItem(
    COOKIE_CONSENT_KEY,
    JSON.stringify({ choice: value, ts: Date.now() }),
  );
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { choice: value } }));
  return value;
}

export function clearCookieConsent() {
  localStorage.removeItem(COOKIE_CONSENT_KEY);
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { choice: null } }));
}

export function applyPendingClarity() {
  if (typeof window.startClarityForConsent === 'function') {
    window.startClarityForConsent(null);
  }
}

export function applyDeniedConsent() {
  if (typeof window.startClarityForConsent === 'function') {
    window.startClarityForConsent('denied');
  }
}

export function applyGrantedConsent() {
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    });
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'cookie_consent_granted' });
  if (typeof window.loadMarketingTags === 'function') {
    window.loadMarketingTags();
  }
  if (typeof window.startClarityForConsent === 'function') {
    window.startClarityForConsent('granted');
  }
}

export function openCookieSettings() {
  clearCookieConsent();
  applyPendingClarity();
}
