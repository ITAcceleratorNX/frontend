import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  COOKIE_CONSENT_EVENT,
  applyDeniedConsent,
  applyGrantedConsent,
  getCookieConsent,
  saveCookieConsent,
} from '../lib/cookieConsent.js';
import { useLocale } from '../context/LocaleContext.jsx';

/**
 * Cookie consent banner (ТЗ этап 3).
 * «Принять» / «Отклонить» одинакового вида; выбор на 12 месяцев.
 */
export default function CookieConsentBanner() {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const bannerRef = useRef(null);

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
    } else if (existing === 'denied') {
      applyDeniedConsent();
    }
  }, []);

  // Пока баннер открыт, публикуем его высоту в --cookie-banner-h, чтобы
  // полноэкранные блоки (герой LP) поднимали свои кнопки над баннером.
  useEffect(() => {
    const root = document.documentElement;
    const node = bannerRef.current;
    if (!visible || !node) {
      root.style.removeProperty('--cookie-banner-h');
      return undefined;
    }
    const update = () => {
      root.style.setProperty('--cookie-banner-h', `${Math.ceil(node.getBoundingClientRect().height)}px`);
    };
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(node);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
      root.style.removeProperty('--cookie-banner-h');
    };
  }, [visible]);

  const accept = useCallback(() => {
    saveCookieConsent('granted');
    applyGrantedConsent();
    setVisible(false);
  }, []);

  const decline = useCallback(() => {
    saveCookieConsent('denied');
    applyDeniedConsent();
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      className="fixed inset-x-0 bottom-0 z-[10050] border-t border-[#d5d8e1] bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] sm:p-5"
      role="dialog"
      aria-label={t('cookie.aria')}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-2.5 sm:flex-row sm:gap-4 sm:items-center sm:justify-between">
        <p className="text-[13px] leading-snug text-[#374151] sm:max-w-2xl sm:text-sm sm:leading-relaxed">
          {t('cookie.text.before')}{' '}
          <Link
            to="/privacy-policy#cookies"
            className="font-semibold text-[#31876D] underline underline-offset-2 hover:text-[#2a7260]"
          >
            {t('cookie.text.link')}
          </Link>
          {t('cookie.text.after')}
        </p>
        <div className="flex shrink-0 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={decline}
            className="inline-flex h-10 min-w-[7.5rem] flex-1 items-center justify-center rounded-xl border border-[#d5d8e1] bg-white px-4 text-sm font-semibold text-[#273655] transition hover:bg-[#F7FAF9] sm:h-11 sm:flex-none"
          >
            {t('cookie.decline')}
          </button>
          <button
            type="button"
            onClick={accept}
            className="inline-flex h-10 min-w-[7.5rem] flex-1 items-center justify-center rounded-xl border border-[#31876D] bg-[#31876D] px-4 text-sm font-semibold text-white transition hover:bg-[#2a7260] sm:h-11 sm:flex-none"
          >
            {t('cookie.accept')}
          </button>
        </div>
      </div>
    </div>
  );
}