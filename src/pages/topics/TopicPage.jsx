import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ServiceShell from '../services/components/ServiceShell.jsx';
import UsefulGrid from '../services/components/UsefulGrid.jsx';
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
import ServiceFactsBlock from '../../shared/seo/ServiceFactsBlock.jsx';
import NotFoundPage from '../not-found/index.jsx';
import { useLocale } from '../../shared/context/LocaleContext.jsx';

export default function TopicPage({ slug: slugProp }) {
  const params = useParams();
  const navigate = useNavigate();
  const { locale, t } = useLocale();
  const slug = slugProp || params.slug;
  const topic = slug ? getLocalizedTopic(slug, locale) : null;

  const priceNote = locale === 'kk' ? t('prices.boxNote') : BOX_PRICE_NOTE;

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

  const otherTopics = getTopicNavLinks(locale).filter((item) => item.slug !== slug);

  return (
    <ServiceShell>
      <PageSeo
        title={topic.metaTitle}
        description={topic.metaDescription}
        path={topic.path}
        jsonLd={jsonLd}
        jsonLdId={`topic-${slug}`}
      />

      <section className="w-full bg-stone-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <span className="mb-4 inline-flex items-center rounded-full bg-[#31876D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#31876D]">
            {topic.badge}
          </span>
          <h1 className="max-w-3xl font-soyuz-grotesk text-3xl font-bold leading-tight text-[#202422] sm:text-4xl lg:text-5xl">
            {topic.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5C625F] sm:text-base">
            {topic.description}
          </p>
          {topic.priceNote ? (
            <p className="mt-3 max-w-2xl text-sm font-medium text-[#202422] sm:text-base">
              {topic.priceNote}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => navigate(topic.ctaTo)}
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#31876D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2a7260] sm:h-14 sm:px-8 sm:text-base"
          >
            {topic.ctaLabel}
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      </section>

      {topic.showBoxPrices ? (
        <section className="w-full bg-white py-14 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <header className="mx-auto mb-8 max-w-3xl text-center">
              <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
                {t('topic.prices')}
              </h2>
              <p className="mt-3 text-sm text-[#5C625F]">{priceNote}</p>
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
      ) : null}

      <UsefulGrid
        id="preimuschestva"
        title={t('service.why')}
        items={topic.benefits}
        columns={4}
        background="bg-white"
      />

      <UsefulGrid
        id="kak-rabotaet"
        title={t('service.how')}
        items={topic.steps}
        columns={3}
        background="bg-[#F7FAF9]"
        ordered
      />

      {topic.relatedFormat ? (
        <OtherFormatsBlock exclude={topic.relatedFormat} />
      ) : (
        <OtherFormatsBlock exclude={null} />
      )}

      <FAQAccordion
        items={topic.faq}
        title={t('faq.title')}
        subtitle={t('topic.faq.subtitle')}
      />

      <section className="w-full border-t border-gray-100 bg-white py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-soyuz-grotesk mb-6 text-center text-2xl font-bold text-[#202422] sm:text-3xl">
            {t('service.also')}
          </h2>
          <div className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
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
            ].map((item) => (
              <Link
                key={item.to + item.label}
                to={item.to}
                className="rounded-2xl border border-[#e5e9ed] bg-[#F7FAF9] px-5 py-4 transition-colors hover:border-[#31876D]/40 hover:bg-white"
              >
                <p className="text-sm font-semibold text-[#31876D]">{item.label}</p>
                <p className="mt-1 text-sm text-[#5C625F]">{item.title}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ServiceFactsBlock />
    </ServiceShell>
  );
}