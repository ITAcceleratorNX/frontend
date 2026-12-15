import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock } from 'lucide-react';
import { Header } from '../../widgets';
import Footer from '../../widgets/Footer';
import PageSeo from '../../shared/seo/PageSeo';
import ServiceFactsBlock from '../../shared/seo/ServiceFactsBlock.jsx';
import CallbackRequestSection from '../../shared/components/CallbackRequestSection.jsx';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import TwoGisMap from '../lp/components/TwoGisMap.jsx';
import {
  PAGE_SEO,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildSelfStorageJsonLd,
} from '../../shared/seo/pageMeta';
import { SITE_ADDRESS, SITE_PHONE } from '../../shared/seo/siteContent.js';
import { useLocale } from '../../shared/context/LocaleContext.jsx';
import heroWarehouse from '@/assets/komfort-city/display/20260226-IMG_5213.webp';
import formatBox from '@/assets/komfort-city/display/20260226-IMG_5210.webp';
import formatCloud from '@/assets/komfort-city/display/20260226-IMG_5215.webp';
import formatRoom from '@/assets/komfort-city/display/20260226-IMG_5208.webp';

const TWO_GIS_URL = 'https://2gis.kz/almaty/firm/70000001109783334';
const ROUTE_URL =
  'https://2gis.kz/almaty/directions/points/%7C76.900575%2C43.201302%3B?m=76.900575%2C43.201302%2F18';

const FORMAT_IMAGES = [formatBox, formatCloud, formatRoom];

export default function AboutWarehouseRentPage() {
  const seo = PAGE_SEO.about;
  const { t, c } = useLocale();
  const aboutFaqItems = useMemo(() => c('aboutFaq') ?? [], [c]);
  const page = useMemo(() => c('aboutPage') ?? {}, [c]);
  const formats = useMemo(
    () =>
      (page.formats ?? []).map((item, index) => ({
        ...item,
        image: FORMAT_IMAGES[index] ?? formatBox,
      })),
    [page.formats],
  );
  const [viewMode, setViewMode] = useState('map');
  const [activeFormat, setActiveFormat] = useState(0);
  const touchStartX = React.useRef(null);

  const warehouse = useMemo(
    () => ({
      name: t('gallery.name'),
      address: SITE_ADDRESS,
      phone: SITE_PHONE,
      hours: t('branches.24'),
    }),
    [t],
  );

  const active = formats[activeFormat] ?? formats[0];

  const scrollToCallback = () => {
    document.getElementById('callback-request-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    setActiveFormat((prev) => {
      if (delta < 0) return Math.min(formats.length - 1, prev + 1);
      return Math.max(0, prev - 1);
    });
  };

  return (
    <>
      <PageSeo
        title={seo.title}
        description={seo.description}
        path={seo.path}
        jsonLd={[
          buildSelfStorageJsonLd(),
          buildBreadcrumbJsonLd([
            { name: t('topic.nav.home'), path: '/' },
            { name: t('about.breadcrumb'), path: seo.path },
          ]),
          buildFaqPageJsonLd(aboutFaqItems),
        ]}
        jsonLdId="about"
      />

      <div className="bg-white font-sans">
        <Header />

        {/* Hero — Figma: warehouse photo + gradient */}
        <section className="relative isolate min-h-[72vh] overflow-hidden">
          <img
            src={heroWarehouse}
            alt={t('about.heroAlt')}
            className="absolute inset-0 h-full w-full object-cover"
            width={1920}
            height={1280}
            loading="eager"
            fetchPriority="high"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0e1729] via-[#0e1729]/65 to-[#0e1729]/25"
            aria-hidden
          />
          <div className="relative z-10 mx-auto flex min-h-[72vh] max-w-5xl flex-col items-center justify-center px-4 py-24 text-center text-white sm:px-6 lg:px-8">
            <span className="mb-4 inline-flex items-center rounded-full bg-[#31876D]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
              {t('about.heroBadge')}
            </span>
            <h1 className="font-soyuz-grotesk text-4xl font-bold lowercase leading-tight sm:text-5xl lg:text-6xl">
              {t('about.hero')}
            </h1>
            <p className="mt-4 max-w-2xl text-sm font-medium text-white sm:text-base">
              {t('about.sub')}
            </p>
            <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                to="/individual-storage#booking-scheme"
                className="inline-flex h-12 items-center justify-center rounded-3xl bg-[#31876D] px-6 text-sm font-semibold text-white hover:opacity-90"
              >
                {t('about.cta.box')}
              </Link>
              <button
                type="button"
                onClick={scrollToCallback}
                className="inline-flex h-12 items-center justify-center rounded-3xl border border-white/50 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10"
              >
                {t('about.cta.call')}
              </button>
            </div>
          </div>
        </section>

        {/* Intro — SEO 14.12.2026 */}
        <section className="w-full py-14 lg:py-24">
          <div className="container mx-auto grid gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8">
            <h2 className="font-soyuz-grotesk text-3xl font-bold lowercase leading-tight text-[#202422] sm:text-4xl">
              {page.introTitle}
            </h2>
            <div className="space-y-4 text-sm leading-relaxed text-[#5C625F] sm:text-base">
              {(page.introParagraphs ?? []).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        {/* Formats — Figma: list left + preview right (desktop), swipe (mobile) */}
        <section className="w-full bg-[#F7FAF9] py-14 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-soyuz-grotesk mb-4 text-center text-3xl font-bold lowercase text-[#202422] sm:text-4xl">
              {t('formats.title')}
            </h2>
            <p className="mx-auto mb-8 max-w-3xl text-center text-sm leading-relaxed text-[#5C625F] sm:text-base lg:mb-12">
              {page.formatsLead}
            </p>

            {/* Desktop */}
            <div className="hidden gap-8 lg:grid lg:grid-cols-12 lg:items-stretch">
              <nav className="flex flex-col justify-center gap-2 lg:col-span-4">
                {formats.map((format, index) => {
                  const selected = index === activeFormat;
                  return (
                    <button
                      key={format.id}
                      type="button"
                      onClick={() => setActiveFormat(index)}
                      className={`rounded-2xl px-5 py-4 text-left text-lg font-semibold transition-colors ${
                        selected
                          ? 'bg-[#31876D] text-white shadow-md'
                          : 'bg-transparent text-[#5C625F] hover:bg-white'
                      }`}
                    >
                      {format.title}
                    </button>
                  );
                })}
              </nav>
              <div className="overflow-hidden rounded-[28px] bg-white shadow-lg lg:col-span-8">
                <div className="relative aspect-[16/10]">
                  <img
                    src={active.image}
                    alt={active.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-white/95 px-5 py-4 backdrop-blur">
                    <div>
                      <p className="text-sm font-semibold text-[#273655]">{active.title}</p>
                      <p className="text-base font-bold text-[#31876D]">{active.price}</p>
                    </div>
                    <Link
                      to={active.href}
                      className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#31876D] px-5 text-sm font-semibold text-white hover:opacity-90"
                    >
                      {t('formats.more')}
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile swipe — center active, neighbors peek */}
            <div className="lg:hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="-mx-4 overflow-hidden px-4">
                <div
                  className="flex gap-3 transition-transform duration-300 ease-out"
                  style={{
                    transform: `translateX(calc(${activeFormat} * -78% + 11%))`,
                  }}
                >
                  {formats.map((format, index) => {
                    const selected = index === activeFormat;
                    return (
                      <button
                        key={format.id}
                        type="button"
                        onClick={() => setActiveFormat(index)}
                        className={`w-[78%] shrink-0 overflow-hidden rounded-3xl border bg-white text-left shadow-sm transition ${
                          selected ? 'border-[#31876D] scale-100' : 'border-[#e5e9ed] scale-[0.96] opacity-80'
                        }`}
                      >
                        <div className="aspect-[16/10] overflow-hidden">
                          <img
                            src={format.image}
                            alt={format.title}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="space-y-2 p-4">
                          <h3 className="text-base font-bold text-[#273655]">{format.title}</h3>
                          <p className="text-sm font-semibold text-[#31876D]">{format.price}</p>
                          <Link
                            to={format.href}
                            className="inline-flex text-sm font-semibold text-[#31876D] hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t('formats.more')}
                          </Link>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {formats.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={f.title}
                    onClick={() => setActiveFormat(i)}
                    className={`h-2.5 w-2.5 rounded-full ${
                      i === activeFormat ? 'bg-[#31876D]' : 'bg-[#d5d8e1]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Prices & conditions — SEO 14.12.2026 */}
        <section className="w-full py-14 lg:py-24">
          <div className="container mx-auto max-w-3xl space-y-10 px-4 sm:px-6 lg:px-8">
            <div>
              <h2 className="font-soyuz-grotesk mb-4 text-3xl font-bold lowercase text-[#202422] sm:text-4xl">
                {page.pricesTitle}
              </h2>
              <p className="mb-4 text-sm leading-relaxed text-[#5C625F] sm:text-base">{page.pricesLead}</p>
              <ul className="space-y-2 text-sm leading-relaxed text-[#5C625F] sm:text-base">
                {(page.priceItems ?? []).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-[#5C625F] sm:text-base">
                {page.pricesFootnoteBefore}
                <Link to="/individual-storage" className="font-medium text-[#31876D] hover:underline">
                  {t('formats.individual.title').toLowerCase()}
                </Link>
                ,{' '}
                <Link to="/cloud-storage" className="font-medium text-[#31876D] hover:underline">
                  {t('formats.cloud.title').toLowerCase()}
                </Link>
                {t('about.pricesFootnoteMid')}
                <Link to="/storage-room" className="font-medium text-[#31876D] hover:underline">
                  {t('formats.room.title').toLowerCase()}
                </Link>
                {page.pricesFootnoteAfter}
              </p>
            </div>

            <div>
              <h2 className="font-soyuz-grotesk mb-4 text-3xl font-bold lowercase text-[#202422] sm:text-4xl">
                {page.conditionsTitle}
              </h2>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#5C625F] sm:text-base">
                {(page.conditions ?? []).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-soyuz-grotesk mb-4 text-3xl font-bold lowercase text-[#202422] sm:text-4xl">
                {page.howTitle}
              </h2>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#5C625F] sm:text-base">
                {(page.howSteps ?? []).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
              <p className="mt-4 text-sm leading-relaxed text-[#5C625F] sm:text-base">
                {page.howQuestions}{' '}
                <a href="tel:+77783911425" className="font-medium text-[#31876D] hover:underline">
                  +7 778 391 1425
                </a>{' '}
                {page.howOrWa}
              </p>
            </div>
          </div>
        </section>

        {/* Our warehouse */}
        <section className="w-full bg-[#F7FAF9] py-14 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-soyuz-grotesk text-center text-3xl font-bold lowercase text-[#202422] sm:text-4xl">
              {page.warehouseTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-[#5C625F] sm:text-base">
              {page.warehouseLead}
            </p>
            <div className="mt-6 flex justify-center">
              <div className="inline-flex rounded-full bg-[#E6E6E6] p-1">
                <button
                  type="button"
                  className={`rounded-full px-5 py-1.5 text-sm font-semibold transition-colors ${
                    viewMode === 'map' ? 'bg-[#31876D] text-white shadow' : 'text-[#383838]'
                  }`}
                  onClick={() => setViewMode('map')}
                >
                  {page.viewMap}
                </button>
                <button
                  type="button"
                  className={`rounded-full px-5 py-1.5 text-sm font-semibold transition-colors ${
                    viewMode === 'list' ? 'bg-[#31876D] text-white shadow' : 'text-[#383838]'
                  }`}
                  onClick={() => setViewMode('list')}
                >
                  {page.viewList}
                </button>
              </div>
            </div>

            {viewMode === 'map' ? (
              <div className="relative mx-auto mt-8 max-w-5xl overflow-hidden rounded-3xl border border-[#e5e9ed] bg-white lg:grid lg:grid-cols-12">
                <div className="hidden p-6 lg:col-span-5 lg:block">
                  <h3 className="text-lg font-bold text-[#273655]">{warehouse.name}</h3>
                  <p className="mt-3 flex items-start gap-2 text-sm text-[#5C625F]">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-[#31876D]" />
                    {warehouse.address}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-[#5C625F]">
                    <Phone size={16} className="shrink-0 text-[#31876D]" />
                    {warehouse.phone}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-[#5C625F]">
                    <Clock size={16} className="shrink-0 text-[#31876D]" />
                    {warehouse.hours}
                  </p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <a
                      href={TWO_GIS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-[#31876D] px-3 text-sm font-semibold text-white"
                    >
                      {t('branches.2gis')}
                    </a>
                    <Link
                      to="/individual-storage#booking-scheme"
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-[#d5d8e1] px-3 text-sm font-semibold text-[#273655]"
                    >
                      {t('about.cta.box')}
                    </Link>
                  </div>
                </div>
                <div className="relative lg:col-span-7">
                  <TwoGisMap height={420} mobileHeight={360} />
                  {/* Mobile: card overlaps map by 56px (ТЗ) */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-0 z-10 -translate-y-[56px] lg:hidden">
                    <div className="pointer-events-auto rounded-2xl border border-[#e5e9ed] bg-white/95 p-4 shadow-lg backdrop-blur">
                      <h3 className="text-base font-bold text-[#273655]">{warehouse.name}</h3>
                      <p className="mt-1 text-sm text-[#5C625F]">{warehouse.address}</p>
                      <p className="mt-1 text-sm text-[#5C625F]">{warehouse.phone} · {warehouse.hours}</p>
                      <Link
                        to="/individual-storage#booking-scheme"
                        className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-[#31876D] px-4 text-sm font-semibold text-white"
                      >
                        {t('about.cta.box')}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mx-auto mt-8 max-w-xl">
                <article className="rounded-3xl border border-[#e5e9ed] bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-[#273655]">{warehouse.name}</h3>
                  <p className="mt-2 text-sm text-[#5C625F]">{warehouse.address}</p>
                  <p className="mt-1 text-sm text-[#5C625F]">
                    {t('about.phoneLabel')} {warehouse.phone}
                  </p>
                  <p className="mt-1 text-sm text-[#5C625F]">{warehouse.hours}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={ROUTE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-[#d5d8e1] px-4 text-sm font-semibold text-[#273655]"
                    >
                      {t('branches.route')}
                    </a>
                    <Link
                      to="/individual-storage#booking-scheme"
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-[#31876D] px-4 text-sm font-semibold text-white"
                    >
                      {t('about.cta.box')}
                    </Link>
                  </div>
                </article>
              </div>
            )}
          </div>
        </section>

        <FAQAccordion
          items={aboutFaqItems}
          title={t('faq.about.title')}
          subtitle={t('faq.home.subtitle')}
          defaultOpenIndex={0}
        />

        <CallbackRequestSection showRegisterPrompt />

        <ServiceFactsBlock />
        <Footer />
      </div>
    </>
  );
}
