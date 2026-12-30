import React, { useId, useState } from 'react';
import CallbackRequestModal from '../../../shared/components/CallbackRequestModal.jsx';
import { useAuth } from '../../../shared/context/AuthContext';
import { useLocale } from '../../../shared/context/LocaleContext.jsx';
import { FIRST_MONTH_PROMO_ENABLED } from '../../../shared/promo/firstMonthPromo.js';
import { markPromoLead } from '../../../shared/promo/promoLead.js';
import containerImage from '../../../assets/promo/discount-container.webp';
import boxesImage from '../../../assets/promo/discount-boxes.webp';
import './discountBanner.css';

export default function DiscountBanner() {
  const { t } = useLocale();
  const { isAuthenticated } = useAuth();
  const titleId = useId();
  const [isFormOpen, setIsFormOpen] = useState(false);

  if (!FIRST_MONTH_PROMO_ENABLED) return null;

  const openForm = () => {
    markPromoLead();
    setIsFormOpen(true);
  };

  return (
    <section className="w-full bg-[#FAFAF9]" aria-labelledby={titleId}>
      <div className="mx-auto w-full max-w-[1248px] px-4 pt-2 sm:px-6 lg:pb-6 lg:pt-8">
        <div className="db-card">
          <img className="db-art db-container" src={containerImage} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <img className="db-art db-boxes" src={boxesImage} alt="" aria-hidden="true" loading="lazy" decoding="async" />

          <h2 id={titleId} className="db-heading">
            <span className="db-percent">−50%</span>{' '}
            <span className="db-title">
              <span>{t('promo.banner.titleStart')}</span>{' '}
              <span>{t('promo.banner.titleEnd')}</span>
            </span>
          </h2>
          <p className="db-note">{t('promo.note')}</p>
          <button type="button" className="db-cta" onClick={openForm}>
            {t('promo.cta')}
          </button>
        </div>
      </div>

      <CallbackRequestModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        showRegisterPrompt={!isAuthenticated}
      />
    </section>
  );
}
