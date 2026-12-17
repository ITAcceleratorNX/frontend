import React, { useCallback, useMemo, useRef } from 'react';
import {
  CloudUpload,
  Truck,
  Camera,
  Package,
  Home,
  Building2,
  Shirt,
  Baby,
  Archive,
  Boxes,
} from 'lucide-react';

import ServiceShell from './components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { PAGE_SEO, buildBreadcrumbJsonLd, buildFaqPageJsonLd, RU_KK_HREFLANG } from '../../shared/seo/pageMeta.js';
import ServiceHero from './components/ServiceHero.jsx';
import { useLocale } from '../../shared/context/LocaleContext.jsx';
import UsefulGrid from './components/UsefulGrid.jsx';
import OtherFormatsBlock from './components/OtherFormatsBlock.jsx';
import InlineBookingScheme from './components/InlineBookingScheme.jsx';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import ServiceFactsBlock from '../../shared/seo/ServiceFactsBlock.jsx';
import CloudPricesTable from './components/CloudPricesTable.jsx';

const STEP_ICONS = [CloudUpload, Truck, Camera, Package];
const WHO_ICONS = [Home, Building2];
const STORE_ICONS = [Shirt, Baby, Archive, Boxes];

export default function CloudStoragePage() {
  const schemeRef = useRef(null);
  const { t, c } = useLocale();

  const steps = useMemo(
    () =>
      (c('cloudSteps') ?? []).map((item, index) => ({
        ...item,
        Icon: STEP_ICONS[index],
      })),
    [c],
  );

  const whoFits = useMemo(
    () =>
      (c('cloudWhoFits') ?? []).map((item, index) => ({
        ...item,
        Icon: WHO_ICONS[index],
      })),
    [c],
  );

  const whatToStore = useMemo(
    () =>
      (c('cloudWhatStore') ?? []).map((item, index) => ({
        ...item,
        Icon: STORE_ICONS[index],
      })),
    [c],
  );


  const faqItems = useMemo(
    () => [...(c('cloudFaq') ?? []), ...(c('cloudFaqExtra') ?? [])],
    [c],
  );

  const scrollToBooking = useCallback(() => {
    document.getElementById('booking-scheme')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <ServiceShell>
      <PageSeo
        title={PAGE_SEO.cloudStorage.title}
        description={PAGE_SEO.cloudStorage.description}
        path={PAGE_SEO.cloudStorage.path}
        hreflang={RU_KK_HREFLANG.cloudStorage}
        ogLocale="ru_KZ"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: t('service.home'), path: '/' },
            { name: t('service.cloud.badge'), path: PAGE_SEO.cloudStorage.path },
          ]),
          buildFaqPageJsonLd(faqItems),
        ]}
        jsonLdId="cloud"
      />

      <ServiceHero
        badge={t('service.cloud.badge')}
        title={t('service.cloud.title')}
        description={t('service.cloud.desc')}
        ctaLabel={t('service.cloud.cta')}
        onCtaClick={scrollToBooking}
        videoSrc="/videos/oblachnoe-hranenie.mp4"
        videoPoster="/videos/oblachnoe-hranenie-poster.jpg"
        videoTitle={t('service.cloud.badge')}
      />

      <InlineBookingScheme ref={schemeRef} format="CLOUD" afterExamples={<CloudPricesTable />} />

      <OtherFormatsBlock exclude="CLOUD" />

      <UsefulGrid
        id="kak-rabotaet"
        title={t('service.how')}
        subtitle={c('cloudHowSub')}
        items={steps}
        columns={4}
        background="bg-[#F7FAF9]"
        ordered
      />

      <UsefulGrid
        id="komu"
        title={t('service.who')}
        items={whoFits}
        columns={2}
        background="bg-white"
      />

      <UsefulGrid
        id="chto-hranit"
        title={t('service.whatStore')}
        items={whatToStore}
        columns={4}
        background="bg-[#F7FAF9]"
      />

      <FAQAccordion
        items={faqItems}
        title={t('faq.cloud.title')}
        subtitle={t('faq.subtitle.contact')}
        variant="service"
        background="bg-white"
      />

      <ServiceFactsBlock />
    </ServiceShell>
  );
}