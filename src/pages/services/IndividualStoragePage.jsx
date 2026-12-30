import React, { useCallback, useMemo, useRef } from 'react';
import {
  Hammer,
  Truck,
  Sun,
  Briefcase,
  ShieldCheck,
  MapPin,
  Thermometer,
} from 'lucide-react';

import ServiceShell from './components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { PAGE_SEO, buildBreadcrumbJsonLd, buildFaqPageJsonLd, RU_KK_HREFLANG } from '../../shared/seo/pageMeta.js';
import ServiceHero from './components/ServiceHero.jsx';
import UsefulGrid from './components/UsefulGrid.jsx';
import OtherFormatsBlock from './components/OtherFormatsBlock.jsx';
import InlineBookingScheme from './components/InlineBookingScheme.jsx';
import DiscountBanner from './components/DiscountBanner.jsx';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import { BOX_PRICE_ROWS } from '../../shared/seo/siteContent.js';
import { useLocale } from '../../shared/context/LocaleContext.jsx';
import PromoPriceBlock from '@/shared/promo/PromoPriceBlock.jsx';

const USE_CASE_ICONS = [Hammer, Truck, Sun, Briefcase];
const ADVANTAGE_ICONS = [ShieldCheck, MapPin, Thermometer];

export default function IndividualStoragePage() {
  const schemeRef = useRef(null);
  const { t, c } = useLocale();

  const useCases = useMemo(
    () =>
      (c('individualUseCases') ?? []).map((item, index) => ({
        ...item,
        Icon: USE_CASE_ICONS[index],
      })),
    [c],
  );

  const advantages = useMemo(
    () =>
      (c('individualAdvantages') ?? []).map((item, index) => ({
        ...item,
        Icon: ADVANTAGE_ICONS[index],
      })),
    [c],
  );

  const steps = useMemo(() => c('individualSteps') ?? [], [c]);

  const faqItems = useMemo(
    () => [...(c('individualFaq') ?? []), ...(c('individualFaqExtra') ?? [])],
    [c],
  );

  const scrollToBooking = useCallback(() => {
    document.getElementById('booking-scheme')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <ServiceShell>
      <PageSeo
        title={PAGE_SEO.individualStorage.title}
        description={PAGE_SEO.individualStorage.description}
        path={PAGE_SEO.individualStorage.path}
        hreflang={RU_KK_HREFLANG.individualStorage}
        ogLocale="ru_KZ"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: t('service.home'), path: '/' },
            { name: t('service.individual.badge'), path: PAGE_SEO.individualStorage.path },
          ]),
          buildFaqPageJsonLd(faqItems),
        ]}
        jsonLdId="individual"
      />

      <ServiceHero
        badge={t('service.individual.badge')}
        title={t('service.individual.title')}
        description={t('service.individual.desc')}
        ctaLabel={t('service.individual.cta')}
        onCtaClick={scrollToBooking}
        videoSrc="/videos/individualnoe-hranenie.mp4"
        videoPoster="/videos/individualnoe-hranenie-poster.jpg"
        videoTitle={t('service.individual.badge')}
      />

      <DiscountBanner />

      <InlineBookingScheme ref={schemeRef} format="INDIVIDUAL" />

      <OtherFormatsBlock exclude="INDIVIDUAL" />

      <section id="ceny" className="w-full bg-[#F7F9F8] py-14 lg:py-[72px]">
        <div className="mx-auto w-full max-w-[1248px] px-4 sm:px-6">
          <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
            <h2 className="font-soyuz-grotesk text-[28px] font-bold leading-tight text-[#202422] sm:text-4xl lg:text-5xl">
              {t('prices.short')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C625F] sm:text-base">{t('prices.boxNote')}</p>
          </header>
          <div className="mx-auto max-w-[800px] overflow-hidden rounded-[24px] border border-[#E6EAE8] bg-white">
            <div className="grid grid-cols-3 bg-[#E3F0EB] text-sm font-semibold text-[#202422]">
              <div className="px-3 py-4 sm:px-6">{t('prices.size')}</div>
              <div className="px-3 py-4 sm:px-6">{t('prices.lower')}</div>
              <div className="px-3 py-4 sm:px-6">{t('prices.upper')}</div>
            </div>
            {BOX_PRICE_ROWS.map((row) => (
              <div key={row.size} className="grid grid-cols-3 border-t border-[#E6EAE8] text-sm text-[#202422] sm:text-base">
                <div className="px-3 py-4 sm:px-6 sm:font-bold">{row.size}</div>
                <div className="px-3 py-4 sm:px-6">{row.lower}</div>
                <div className="px-3 py-4 sm:px-6">{row.upper}</div>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-4 max-w-[800px] text-center text-sm text-[#5C625F]">{t('prices.boxDiscount')}</p>
          <PromoPriceBlock className="mx-auto mt-6 max-w-[800px]" />
        </div>
      </section>

      <UsefulGrid
        id="kak-rabotaet"
        title={t('service.how')}
        subtitle={t('service.how.sub')}
        items={steps}
        columns={4}
        background="bg-white"
        ordered
      />

      <UsefulGrid
        id="komu"
        title={t('service.who')}
        subtitle={t('service.who.sub')}
        items={useCases}
        columns={4}
        background="bg-[#F7F9F8]"
      />

      <UsefulGrid
        id="preimuschestva"
        title={t('service.includes')}
        items={advantages}
        columns={3}
        background="bg-white"
      />

      <FAQAccordion
        items={faqItems}
        title={t('faq.individual.title')}
        subtitle={t('faq.subtitle.contact')}
        variant="service"
      />

    </ServiceShell>
  );
}