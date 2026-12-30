import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const FORM_ID = 'callback-request-section';
const FORM_POLL_MS = 80;
const FORM_POLL_ATTEMPTS = 40;

function scrollToForm() {
  const target = document.getElementById(FORM_ID);
  if (!target) return false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  window.setTimeout(() => {
    target.querySelector('input, textarea, select')?.focus({ preventScroll: true });
  }, 350);
  return true;
}

/** Общая цель кнопок «Получить скидку»: форма обратного звонка на странице или на главной. */
export function useGoToPromoForm() {
  const navigate = useNavigate();

  return useCallback(() => {
    if (scrollToForm()) return;
    navigate(`/#${FORM_ID}`);
    let attempts = 0;
    const poll = () => {
      attempts += 1;
      if (scrollToForm() || attempts >= FORM_POLL_ATTEMPTS) return;
      window.setTimeout(poll, FORM_POLL_MS);
    };
    window.setTimeout(poll, FORM_POLL_MS);
  }, [navigate]);
}
