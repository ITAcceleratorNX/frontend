import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext.jsx';
import { getLpServiceTypeFromPath } from '../../pages/lp/constants/whatsappMessages.js';
import PhoneGatingModal from '../../pages/lp/components/PhoneGatingModal.jsx';
import shutterImage from '../../assets/promo/shutter.webp';
import './discountShutterPopup.css';

const SESSION_KEY = 'extraspace_discount_popup_shown';
const SHOW_DELAY_MS = 2000;
const ANIMATION_MS = 1700;
const FORM_ID = 'callback-request-section';
const BLOCKED_PREFIXES = ['/personal-account', '/admin'];
const BLOCKED_PATHS = new Set([
  '/login',
  '/register',
  '/restore-password',
  '/chat',
  '/thank-you',
  '/online-payment',
]);

function normalizePath(pathname) {
  if (!pathname) return '/';
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

function isPopupRoute(pathname) {
  const path = normalizePath(pathname);
  if (BLOCKED_PATHS.has(path)) return false;
  return !BLOCKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function wasShownThisSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markShownThisSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* ignore */
  }
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isMobileViewport() {
  return window.matchMedia('(max-width: 767px)').matches;
}

export default function DiscountShutterPopup() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLocale();
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const reopenRef = useRef(null);
  const previouslyFocused = useRef(null);
  const touchStartY = useRef(null);
  const historyPushed = useRef(false);
  const [phase, setPhase] = useState('closed');
  const [wasShown, setWasShown] = useState(wasShownThisSession);
  const [isLpFormOpen, setIsLpFormOpen] = useState(false);
  const lpServiceType = getLpServiceTypeFromPath(normalizePath(pathname));
  const open = phase !== 'closed';

  const hidePopup = useCallback(() => {
    setPhase('closed');
  }, []);

  const closePopup = useCallback(() => {
    hidePopup();
    const restore = previouslyFocused.current;
    if (restore?.classList?.contains('dsp-reopen')) {
      setTimeout(() => reopenRef.current?.focus(), 0);
    } else if (restore && typeof restore.focus === 'function') {
      restore.focus();
    }
    if (historyPushed.current) {
      historyPushed.current = false;
      if (window.history.state?.discountPopup) {
        window.history.back();
      }
    }
  }, [hidePopup]);

  const scrollToForm = useCallback(() => {
    const target = document.getElementById(FORM_ID);
    if (!target) return false;
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
    const field = target.querySelector('input, textarea, select');
    if (field && typeof field.focus === 'function') {
      window.setTimeout(() => field.focus(), 350);
    }
    return true;
  }, []);

  const goToForm = useCallback(() => {
    hidePopup();
    if (historyPushed.current) {
      historyPushed.current = false;
      if (window.history.state?.discountPopup) {
        window.history.replaceState({}, '');
      }
    }
    if (lpServiceType) {
      setIsLpFormOpen(true);
      return;
    }
    if (scrollToForm()) return;
    navigate(`/#${FORM_ID}`);
    window.setTimeout(() => {
      scrollToForm();
    }, 80);
  }, [hidePopup, lpServiceType, navigate, scrollToForm]);

  const reopenPopup = useCallback((event) => {
    previouslyFocused.current = event.currentTarget;
    setPhase('static');
  }, []);

  useEffect(() => {
    if (!lpServiceType) setIsLpFormOpen(false);
  }, [lpServiceType]);

  useEffect(() => {
    if (!isPopupRoute(pathname) || wasShownThisSession()) return undefined;
    new Image().src = shutterImage;
    const timer = window.setTimeout(() => {
      if (!isPopupRoute(window.location.pathname) || wasShownThisSession()) return;
      previouslyFocused.current = document.activeElement;
      markShownThisSession();
      setWasShown(true);
      setPhase(prefersReducedMotion() ? 'static' : 'playing');
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const closeBtn = closeBtnRef.current;
    const closeVisible = closeBtn && window.getComputedStyle(closeBtn).display !== 'none';
    (closeVisible ? closeBtn : dialogRef.current)?.focus();

    if (isMobileViewport()) {
      window.history.pushState({ discountPopup: true }, '');
      historyPushed.current = true;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePopup();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const nodes = dialogRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      const focusable = [...nodes].filter((node) => !node.hasAttribute('disabled'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPopState = () => {
      if (!historyPushed.current) return;
      historyPushed.current = false;
      hidePopup();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    };
  }, [open, closePopup, hidePopup]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const timer = window.setTimeout(() => setPhase('open'), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const onHandleTouchStart = (event) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
  };

  const onHandleTouchEnd = (event) => {
    const start = touchStartY.current;
    touchStartY.current = null;
    const end = event.changedTouches[0]?.clientY;
    if (start != null && end != null && end - start > 48) {
      closePopup();
    }
  };

  if (!open) {
    if (!lpServiceType || !wasShown) return null;
    return (
      <>
        {!isLpFormOpen && (
          <button
            ref={reopenRef}
            type="button"
            className="dsp-reopen"
            aria-label="Открыть скидку 50%"
            onClick={reopenPopup}
          >
            -50%
          </button>
        )}
        <PhoneGatingModal
          open={isLpFormOpen}
          onOpenChange={setIsLpFormOpen}
          serviceType={lpServiceType}
          pageSection="promo_50"
          formId="promo-50"
          title="Получите скидку 50%"
          description="Оставьте имя и телефон — менеджер перезвонит и оформит хранение со скидкой."
          submitLabel="Получить скидку"
          showClientType={lpServiceType === 'cloud'}
        />
      </>
    );
  }

  const rootClass = `dsp-root dsp-window is-${phase}`;

  return (
    <div className="dsp-overlay" onClick={closePopup}>
      <div
        ref={dialogRef}
        className={rootClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dsp-frame">
          <button
            type="button"
            className="dsp-handle"
            aria-label={t('promo.close')}
            onClick={closePopup}
            onTouchStart={onHandleTouchStart}
            onTouchEnd={onHandleTouchEnd}
          >
            <span />
          </button>
          <div className="dsp-steel">
            <div className="dsp-cell">
              <div className="dsp-light" aria-hidden="true" />
              <div className="dsp-copy">
                <p className="dsp-kicker">{t('promo.kicker')}</p>
                <p className="dsp-percent">50%</p>
                <h2 id={titleId} className="dsp-title">{t('promo.title')}</h2>
                <p className="dsp-note">{t('promo.note')}</p>
                <button type="button" className="dsp-cta" onClick={goToForm}>
                  {t('promo.cta')}
                </button>
              </div>
              <img className="dsp-shutter" src={shutterImage} alt="" aria-hidden="true" />
              <div className="dsp-shutter-box" aria-hidden="true" />
              <button
                ref={closeBtnRef}
                type="button"
                className="dsp-close"
                aria-label={t('promo.close')}
                onClick={closePopup}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
