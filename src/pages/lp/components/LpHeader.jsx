import React, { memo, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import logo from '@/assets/novaloga.png';
import { trackEvent, LP_EVENTS } from '@/shared/lib/analytics.js';
import { ADS_DISPLAY_PHONE, ADS_TEL_HREF } from '../constants/adsTracking.js';

const SCROLL_SHOW_PX = 48;

function LpHeader({
  onBookClick,
  ctaLabel = 'Оставить заявку',
  showPhone = false,
  serviceType,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SCROLL_SHOW_PX);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const handlePhoneClick = () => {
    trackEvent(LP_EVENTS.PHONE_CLICK, {
      landing_page: typeof window !== 'undefined' ? window.location.pathname : '',
      section: 'header',
      service_type: serviceType || '',
    });
  };

  const ctaButton = (
    <button
      type="button"
      onClick={onBookClick}
      tabIndex={visible ? 0 : -1}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#31876D] bg-white px-3 py-2 text-xs font-medium text-[#31876D] transition-colors hover:bg-[#31876D]/8 sm:px-4 sm:text-sm"
    >
      {ctaLabel}
      <ArrowRight size={16} aria-hidden />
    </button>
  );

  const phoneLink = showPhone ? (
    <a
      href={ADS_TEL_HREF}
      onClick={handlePhoneClick}
      tabIndex={visible ? 0 : -1}
      className="z-10 max-w-[42%] truncate text-[13px] font-medium text-[#374151] transition-colors hover:text-[#31876D] md:max-w-none md:text-sm"
      aria-label={`Позвонить ${ADS_DISPLAY_PHONE}`}
    >
      {ADS_DISPLAY_PHONE}
    </a>
  ) : null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 w-full border-b border-gray-100 bg-white transition-[transform,opacity,box-shadow] duration-300 ease-out ${
        visible
          ? 'translate-y-0 opacity-100 shadow-md'
          : 'pointer-events-none -translate-y-full opacity-0'
      }`}
      aria-hidden={!visible}
    >
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="relative hidden h-16 items-center justify-between gap-4 md:flex">
          <img src={logo} alt="Extra Space" className="h-8 w-auto object-contain" />
          <div className="flex items-center gap-3 sm:gap-4">
            {phoneLink}
            {ctaButton}
          </div>
        </div>

        <div className="relative flex h-14 items-center justify-between md:hidden">
          {phoneLink ?? <span className="w-8" aria-hidden />}
          <img
            src={logo}
            alt="Extra Space"
            className="absolute left-1/2 top-1/2 h-7 w-auto -translate-x-1/2 -translate-y-1/2 object-contain"
          />
          {ctaButton}
        </div>
      </div>
    </header>
  );
}

export default memo(LpHeader);
