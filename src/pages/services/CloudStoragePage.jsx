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
  Disc,
  Bike,
  Ruler,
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
import CloudPriceTiers from '../home/components/order/CloudPriceTiers.jsx';

const STEP_ICONS = [CloudUpload, Truck, Camera, Package];
const WHO_ICONS = [Home, Building2];
const STORE_ICONS = [Shirt, Baby, Archive, Boxes];
const VOLUME_EXAMPLE_ICONS = [Package, Disc, Bike, Ruler];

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

  const volumeExamples = useMemo(() => c('cloudVolumeExamples') ?? [], [c]);
  const priceExample = c('cloudPriceExample');
  const warehouseNote = c('cloudWarehouseNote');
  const volumeLead = c('volumeExamplesLead');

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

      <section id="primery-obyoma" className="w-full bg-[#F7FAF9] py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-soyuz-grotesk mb-2 text-center text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
            {t('service.volumeExamples')}
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-[#5C625F]">
            {volumeLead}
          </p>
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {volumeExamples.map((item, index) => {
              const Icon = VOLUME_EXAMPLE_ICONS[index] || Package;
              return (
                <article
                  key={item.title}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-[#e5e9ed] bg-white p-5 text-center shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#31876D]/10 text-[#31876D]">
                    <Icon size={22} aria-hidden />
                  </div>
                  <p className="text-sm font-semibold text-[#273655]">{item.title}</p>
                  <p className="text-lg font-bold text-[#31876D]">{item.volume}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="ceny-oblako" className="w-full bg-white py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-3xl text-center">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
              {t('service.cloudPrices')}
            </h2>
            <p className="mt-3 text-sm text-[#5C625F]">{priceExample}</p>
          </header>
          <div className="mx-auto max-w-4xl rounded-3xl border border-[#e5e9ed] bg-[#F7FAF9] p-5 sm:p-7">
            <CloudPriceTiers />
            <p className="mt-4 text-center text-sm text-[#5C625F]">{warehouseNote}</p>
          </div>
        </div>
      </section>

      <InlineBookingScheme ref={schemeRef} format="CLOUD" />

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