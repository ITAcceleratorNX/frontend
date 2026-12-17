import React, { Suspense, forwardRef, lazy } from 'react';

const HomePage = lazy(() => import('../../home/index.jsx'));

/**
 * Inline booking on product pages: warehouse map (INDIVIDUAL), cloud tariffs (CLOUD),
 * or lockers form (LOCKERS). Uses the same HomePage flow as the main-site modal.
 */
const InlineBookingScheme = forwardRef(function InlineBookingScheme({ format, afterExamples = null }, ref) {
  return (
    <section
      ref={ref}
      id="booking-scheme"
      className="w-full scroll-mt-16 bg-[#FAFAF9] pb-14 pt-6 lg:pb-16 lg:pt-12"
    >
      <div className="mx-auto w-full max-w-[1248px] px-4 sm:px-6">
        <Suspense
          fallback={
            <div className="flex h-[60vh] items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent border-[#31876D]" />
            </div>
          }
        >
          <HomePage bookingEmbedFormat={format} embedAfterExamples={afterExamples} />
        </Suspense>
      </div>
    </section>
  );
});

export default InlineBookingScheme;
