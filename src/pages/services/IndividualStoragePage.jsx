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
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import ServiceFactsBlock from '../../shared/seo/ServiceFactsBlock.jsx';
import { BOX_PRICE_ROWS } from '../../shared/seo/siteContent.js';
import { useLocale } from '../../shared/context/LocaleContext.jsx';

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

      <InlineBookingScheme ref={schemeRef} format="INDIVIDUAL" />

      <OtherFormatsBlock exclude="INDIVIDUAL" />

      <section id="ceny" className="w-full bg-white py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
              {t('prices.short')}
            </h2>
            <p className="mt-3 text-sm text-[#555A65]">{t('prices.boxNote')}</p>
          </header>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#e5e9ed]">
            <div className="grid grid-cols-3 bg-[#F7FAF9] text-sm font-semibold text-[#273655]">
              <div className="p-4">{t('prices.size')}</div>
              <div className="p-4">{t('prices.lower')}</div>
              <div className="p-4">{t('prices.upper')}</div>
            </div>
            {BOX_PRICE_ROWS.map((row) => (
              <div key={row.size} className="grid grid-cols-3 border-t border-[#e5e9ed] text-sm text-[#374151]">
                <div className="p-4 font-medium">{row.size}</div>
                <div className="p-4">{row.lower}</div>
                <div className="p-4">{row.upper}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <UsefulGrid
        id="kak-rabotaet"
        title={t('service.how')}
        subtitle={t('service.how.sub')}
        items={steps}
        columns={4}
        background="bg-[#F7FAF9]"
        ordered
      />

      <UsefulGrid
        id="komu"
        title={t('service.who')}
        subtitle={t('service.who.sub')}
        items={useCases}
        columns={4}
        background="bg-white"
      />

      <UsefulGrid
        id="preimuschestva"
        title={t('service.includes')}
        items={advantages}
        columns={3}
        background="bg-[#F7FAF9]"
      />

      <FAQAccordion
        items={faqItems}
        title={t('faq.individual.title')}
        subtitle={t('faq.subtitle.contact')}
      />

      <ServiceFactsBlock />
    </ServiceShell>
  );
}