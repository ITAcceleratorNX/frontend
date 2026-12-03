import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  COOKIE_CONSENT_EVENT,
  applyGrantedConsent,
  getCookieConsent,
  saveCookieConsent,
} from '../lib/cookieConsent.js';

/**
 * Cookie consent banner (ТЗ этап 3).
 * «Принять» / «Отклонить» одинакового вида; выбор на 12 месяцев.
 */
export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sync = () => {
      setVisible(getCookieConsent() == null);
    };
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    const existing = getCookieConsent();
    if (existing === 'granted') {
      applyGrantedConsent();
    }
  }, []);

  const accept = useCallback(() => {
    saveCookieConsent('granted');
    applyGrantedConsent();
    setVisible(false);
  }, []);

  const decline = useCallback(() => {
    saveCookieConsent('denied');
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[10050] border-t border-[#d5d8e1] bg-white p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] sm:p-5"
      role="dialog"
      aria-label="Согласие на cookie"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-[#374151] sm:max-w-2xl">
          Мы используем cookie для статистики и рекламы. Подробнее — в{' '}
          <Link
            to="/privacy-policy#cookies"
            className="font-semibold text-[#31876D] underline underline-offset-2 hover:text-[#2a7260]"
          >
            политике конфиденциальности
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={decline}
            className="inline-flex h-11 min-w-[7.5rem] flex-1 items-center justify-center rounded-xl border border-[#d5d8e1] bg-white px-4 text-sm font-semibold text-[#273655] transition hover:bg-[#F7FAF9] sm:flex-none"
          >
            Отклонить
          </button>
          <button
            type="button"
            onClick={accept}
            className="inline-flex h-11 min-w-[7.5rem] flex-1 items-center justify-center rounded-xl border border-[#31876D] bg-[#31876D] px-4 text-sm font-semibold text-white transition hover:bg-[#2a7260] sm:flex-none"
          >
            Принять
          </button>
        </div>
      </div>
    </div>
  );
}
