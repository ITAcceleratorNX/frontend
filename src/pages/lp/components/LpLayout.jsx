import React, { useEffect, useCallback } from 'react';
import { initAttribution } from '@/shared/lib/attribution.js';
import { trackBookingClick } from '@/shared/lib/analytics.js';
import LpHeader from './LpHeader.jsx';
import LpFooter from './LpFooter.jsx';

export default function LpLayout({
  children,
  onHeaderCta,
  ctaLabel,
  bookingServiceType,
  adsTracking = false,
}) {
  useEffect(() => {
    initAttribution();
  }, []);

  const handleHeaderBookClick = useCallback(() => {
    if (bookingServiceType) {
      trackBookingClick({
        section: 'header',
        service_type: bookingServiceType,
        box_size: null,
      });
    }
    onHeaderCta?.();
  }, [bookingServiceType, onHeaderCta]);

  return (
    <div className="lp-page flex min-h-screen flex-col bg-white font-['Montserrat'] text-[#202422]">
      <LpHeader
        onBookClick={handleHeaderBookClick}
        ctaLabel={ctaLabel}
        showPhone={adsTracking}
        serviceType={bookingServiceType}
      />
      <main className="flex-1">{children}</main>
      <LpFooter hidePhone={adsTracking} />
    </div>
  );
}
