import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Box, ChevronRight, Tag } from 'lucide-react';
import ServiceShell from '../services/components/ServiceShell.jsx';
import OtherFormatsBlock from '../services/components/OtherFormatsBlock.jsx';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
} from '../../shared/seo/pageMeta.js';
import { BOX_PRICE_ROWS } from './topicConfigs.js';
import { getLocalizedTopic, getTopicNavLinks } from './topicCopy.js';
import { BOX_PRICE_NOTE } from '../../shared/seo/siteContent.js';
import NotFoundPage from '../not-found/index.jsx';
import { useLocale } from '../../shared/context/LocaleContext.jsx';
import PromoPriceBlock from '@/shared/promo/PromoPriceBlock.jsx';
import {
  INFO_BTN_PRIMARY,
  INFO_PAGE_BG,
  InfoFeatureCards,
  InfoH2,
  InfoHero,
  InfoSection,
  InfoSectionHeader,
  InfoSteps,
} from '../../shared/ui/info/InfoBlocks.jsx';
import heroBox from '@/assets/komfort-city/hero/20260226-IMG_5218.webp';
import heroCorridor from '@/assets/komfort-city/hero/20260226-IMG_5196.webp';
import heroWarehouse from '@/assets/komfort-city/display/20260226-IMG_5213.webp';
import tireImage from '@/assets/cloud-tariffs/shina.png';

/**
 * Первый экран по теме страницы (ТЗ §3.2–3.4): только имеющиеся фото.
 * `split` — предметное фото на светлом фоне (шины).
 */
const TOPIC_VISUALS = {
  'arenda-kladovki': { image: heroBox, imagePosition: 'center 60%' },
  'hranenie-shin': { image: tireImage, variant: 'split' },
  'hranenie-pri-pereezde': { image: '/images/formats/02.webp', imagePosition: 'center' },
  'hranenie-mebeli': { image: heroWarehouse },
  'hranenie-dlya-biznesa': { image: heroCorridor },
};

/** Тарифы боксов карточками — как в макетах индивидуального хранения. */
function BoxPriceCards({ t, note, showPromo }) {
  return (
    <InfoSection id="ceny">
      <InfoSectionHeader title={t('topic.prices')} lead={note} />
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {BOX_PRICE_ROWS.map((row) => (
          <li key={row.size} className="flex flex-col rounded-[24px] border border-[#E3E8E5] bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="font-soyuz-grotesk text-[36px] font-bold leading-none text-[#202422]">
                {row.size}
              </span>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF5F2] text-[#31876D]">
                <Box size={22} aria-hidden />
              </span>
            </div>
            <dl className="mt-6 divide-y divide-[#EDF0EE] border-t border-[#EDF0EE] text-[15px]">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[#5C625F]">{t('prices.lower')}</dt>
                <dd className="font-semibold text-[#202422]">
                  {row.lower} <span className="text-[13px] font-normal text-[#5C625F]">{t('formats.unit.month')}</span>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[#5C625F]">{t('prices.upper')}</dt>
                <dd className="font-semibold text-[#202422]">
                  {row.upper} <span className="text-[13px] font-normal text-[#5C625F]">{t('formats.unit.month')}</span>
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      {showPromo ? <PromoPriceBlock className="mt-4" /> : null}
    </InfoSection>
  );
}

/** Читаемый тарифный блок для существующей строки цены (без нового тарифа). */
function PriceNoteBlock({ t, note, ctaTo, ctaLabel, showPromo }) {
  return (
    <InfoSection id="ceny">
      <div className="grid gap-6 rounded-[24px] border border-[#E3E8E5] bg-white p-6 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-center lg:gap-16 lg:p-10">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EEF5F2] text-[#31876D]">
            <Tag size={24} aria-hidden />
          </span>
          <InfoH2>{t('topic.prices')}</InfoH2>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg leading-snug text-[#202422] sm:text-xl">{note}</p>
          <Link to={ctaTo} className={`${INFO_BTN_PRIMARY} shrink-0`}>
            {ctaLabel}
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
      {showPromo ? <PromoPriceBlock className="mt-4" /> : null}
    </InfoSection>
  );
}

export default function TopicPage({ slug: slugProp }) {
  const params = useParams();
  const { locale, t } = useLocale();
  const slug = slugProp || params.slug;
  const topic = slug ? getLocalizedTopic(slug, locale) : null;

  const priceNote = locale === 'kk' ? `${t('prices.boxNote')} ${t('prices.boxDiscount')}` : BOX_PRICE_NOTE;

  const jsonLd = useMemo(() => {
    if (!topic) return null;
    return [
      buildBreadcrumbJsonLd([
        { name: t('topic.nav.home'), path: '/' },
        { name: topic.h1, path: topic.path },
      ]),
      buildFaqPageJsonLd(topic.faq),
    ];
  }, [topic, t]);

  if (!topic) {
    return <NotFoundPage />;
  }

  const visual = TOPIC_VISUALS[slug] ?? { image: heroWarehouse };
  const otherTopics = getTopicNavLinks(locale).filter((item) => item.slug !== slug);
  const seeAlso = [
    ...otherTopics.map((item) => ({ to: item.to, label: item.label, title: item.title })),
    {
      to: '/individual-storage',
      label: t('topic.link.individual'),
      title: t('topic.link.individualTitle'),
    },
    {
      to: '/cloud-storage',
      label: t('topic.link.cloud'),
      title: t('topic.link.cloudTitle'),
    },
  ];

  return (
    <ServiceShell>
      <PageSeo
        title={topic.metaTitle}
        description={topic.metaDescription}
        path={topic.path}
        jsonLd={jsonLd}
        jsonLdId={`topic-${slug}`}
      />

      <div className={INFO_PAGE_BG}>
        <InfoHero
          badge={topic.badge}
          badgeIcon={null}
          title={topic.h1}
          subtitle={topic.description}
          image={visual.image}
          imageAlt={topic.h1}
          imagePosition={visual.imagePosition}
          variant={visual.variant}
        >
          <Link to={topic.ctaTo} className={INFO_BTN_PRIMARY}>
            {topic.ctaLabel}
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </InfoHero>

        <div className="pt-7 lg:pt-12" />

        {topic.showBoxPrices ? <BoxPriceCards t={t} note={priceNote} showPromo={topic.showPromo} /> : null}
        {!topic.showBoxPrices && topic.priceNote ? (
          <PriceNoteBlock
            t={t}
            note={topic.priceNote}
            ctaTo={topic.ctaTo}
            ctaLabel={topic.ctaLabel}
            showPromo={topic.showPromo}
          />
        ) : null}

        <InfoSection id="preimuschestva">
          <InfoSectionHeader title={t('service.why')} />
          <InfoFeatureCards items={topic.benefits} columns={4} />
        </InfoSection>

        <InfoSection id="kak-rabotaet">
          <InfoSectionHeader title={t('service.how')} />
          <InfoSteps items={topic.steps} />
        </InfoSection>

        <OtherFormatsBlock exclude={topic.relatedFormat ?? null} variant="info" />

        <FAQAccordion
          items={topic.faq}
          title={t('faq.title')}
          subtitle={t('topic.faq.subtitle')}
          defaultOpenIndex={0}
          variant="split"
        />

        <InfoSection className="pb-14 lg:pb-24">
          <InfoH2>{t('service.also')}</InfoH2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {seeAlso.map((item) => (
              <li key={item.to + item.label}>
                <Link
                  to={item.to}
                  className="group flex h-full items-center justify-between gap-4 rounded-[20px] border border-[#E3E8E5] bg-white px-5 py-4 transition-colors hover:border-[#31876D]/50"
                >
                  <span>
                    <span className="block text-[15px] font-semibold text-[#31876D]">{item.label}</span>
                    <span className="mt-0.5 block text-[14px] text-[#5C625F]">{item.title}</span>
                  </span>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-[#9AA39F] transition-transform group-hover:translate-x-0.5 group-hover:text-[#31876D]"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </InfoSection>

      </div>
    </ServiceShell>
  );
}
