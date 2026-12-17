import React, { useCallback, useMemo, useRef } from 'react';
import {
  Plane,
  Briefcase,
  Home,
  PartyPopper,
  Luggage,
  Box,
  Package,
  Backpack,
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
import { useLocale } from '../../shared/context/LocaleContext.jsx';

const USE_CASE_ICONS = [Plane, Briefcase, Home, PartyPopper];
const STORE_ICONS = [Luggage, Backpack, Box, Package];

export default function StorageRoomPage() {
  const schemeRef = useRef(null);
  const { t, c } = useLocale();

  const useCases = useMemo(
    () =>
      (c('roomUseCases') ?? []).map((item, index) => ({
        ...item,
        Icon: USE_CASE_ICONS[index],
      })),
    [c],
  );

  const storeItems = useMemo(
    () =>
      (c('roomStoreItems') ?? []).map((item, index) => ({
        ...item,
        Icon: STORE_ICONS[index],
      })),
    [c],
  );

  const steps = useMemo(() => c('roomSteps') ?? [], [c]);

  const faqItems = useMemo(
    () => [...(c('roomFaq') ?? []), ...(c('roomFaqExtra') ?? [])],
    [c],
  );

  const whatStoreTitle = c('roomWhatTitle');

  const scrollToBooking = useCallback(() => {
    document.getElementById('booking-scheme')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <ServiceShell>
      <PageSeo
        title={PAGE_SEO.storageRoom.title}
        description={PAGE_SEO.storageRoom.description}
        path={PAGE_SEO.storageRoom.path}
        hreflang={RU_KK_HREFLANG.storageRoom}
        ogLocale="ru_KZ"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: t('service.home'), path: '/' },
            { name: t('service.room.badge'), path: PAGE_SEO.storageRoom.path },
          ]),
          buildFaqPageJsonLd(faqItems),
        ]}
        jsonLdId="storage-room"
      />

      <ServiceHero
        badge={t('service.room.badge')}
        title={t('service.room.title')}
        description={t('service.room.desc')}
        ctaLabel={t('service.room.cta')}
        onCtaClick={scrollToBooking}
        videoSrc="/videos/kamera-hraneniya.mp4"
        videoPoster="/videos/kamera-hraneniya-poster.jpg"
        videoTitle={t('service.room.badge')}
        background="bg-white"
      />

      <InlineBookingScheme ref={schemeRef} format="LOCKERS" />

      <OtherFormatsBlock exclude="LOCKERS" />

      <UsefulGrid
        id="kak-rabotaet"
        title={t('service.how')}
        subtitle={c('roomHowSub')}
        items={steps}
        columns={3}
        background="bg-white"
        ordered
      />

      <UsefulGrid
        id="komu"
        title={t('service.who')}
        items={useCases}
        columns={4}
        background="bg-[#F7F9F8]"
      />

      <UsefulGrid
        id="chto-hranit"
        title={whatStoreTitle}
        items={storeItems}
        columns={4}
        background="bg-[#F7F9F8]"
        iconOnly
        titleFont="sans"
      />

      <FAQAccordion
        items={faqItems}
        title={t('faq.room.title')}
        subtitle={t('faq.subtitle.contact')}
        variant="service"
        background="bg-white"
        titleFont="sans"
      />

      <ServiceFactsBlock />
    </ServiceShell>
  );
}