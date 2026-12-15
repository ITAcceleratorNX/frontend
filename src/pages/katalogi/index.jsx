import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin, Building2, Clock } from 'lucide-react';
import ServiceShell from '../services/components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { buildBreadcrumbJsonLd } from '../../shared/seo/pageMeta.js';
import { useLocale } from '../../shared/context/LocaleContext.jsx';

const MAPS_2GIS = 'https://2gis.kz/almaty/firm/70000001109783334';

export default function CatalogsPage() {
  const { isKk, setLocale, t, c } = useLocale();
  const directories = useMemo(() => c('katalogiDirectories') ?? [], [c]);

  return (
    <ServiceShell>
      <PageSeo
        title="Где найти Extra Space — каталоги и карты Алматы"
        description="Склад Extra Space в ЖК «Комфорт Сити» в Алматы на картах и в справочниках."
        path="/katalogi"
        jsonLd={buildBreadcrumbJsonLd([
          { name: t('topic.nav.home'), path: '/' },
          { name: t('catalogs.breadcrumb'), path: '/katalogi' },
        ])}
        jsonLdId="katalogi"
      />

      <section className="w-full bg-stone-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <span className="mb-4 inline-flex items-center rounded-full bg-[#31876D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#31876D]">
            {t('catalogs.badge')}
          </span>
          <h1 className="max-w-3xl font-soyuz-grotesk text-3xl font-bold leading-tight text-[#202422] sm:text-4xl lg:text-5xl">
            {t('catalogs.h1')}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5C625F] sm:text-base">
            {t('catalogs.lead')}
          </p>
        </div>
      </section>

      <section className="w-full bg-white py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mb-5 text-xl font-bold text-[#202422]">{t('catalogs.warehouse')}</h2>
          <div className="mb-12 max-w-lg rounded-2xl border border-gray-200 bg-[#F7FAF9] p-5 sm:p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#31876D]/10 text-[#31876D]">
              <Building2 className="h-5 w-5" aria-hidden />
            </div>
            <h3 className="font-semibold text-[#202422]">{t('gallery.name')}</h3>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-[#5C625F]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#31876D]" aria-hidden />
              {t('address.short')}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#5C625F]">
              <Clock className="h-4 w-4 shrink-0 text-[#31876D]" aria-hidden />
              {t('branches.24')}
            </p>
            <a
              href={MAPS_2GIS}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#31876D] hover:underline"
            >
              {t('catalogs.open2gis')}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          <h2 className="mb-5 text-xl font-bold text-[#202422]">{t('catalogs.directories')}</h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {directories.map((item) => (
              <li key={item.name}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full flex-col rounded-2xl border border-gray-200 bg-[#F7FAF9] p-5 transition-colors hover:border-[#31876D]/40 sm:p-6"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#202422]">
                    {item.name}
                    <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden />
                  </span>
                  <span className="mt-1 text-sm leading-relaxed text-[#5C625F]">
                    {item.description}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-2">
            <Link
              to="/individual-storage"
              className="rounded-full border border-gray-200 bg-[#F7FAF9] px-4 py-2 text-sm text-[#273655] transition-colors hover:border-[#31876D]/40 hover:text-[#31876D]"
            >
              {t('formats.individual.title')}
            </Link>
            <button
              type="button"
              onClick={() => setLocale(isKk ? 'ru' : 'kk')}
              className="rounded-full border border-gray-200 bg-[#F7FAF9] px-4 py-2 text-sm text-[#273655] transition-colors hover:border-[#31876D]/40 hover:text-[#31876D]"
            >
              {isKk ? t('lang.ru') : t('lang.kk')}
            </button>
          </div>
        </div>
      </section>
    </ServiceShell>
  );
}