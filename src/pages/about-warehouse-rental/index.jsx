import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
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
import {
  INFO_BTN_OUTLINE_LIGHT,
  INFO_BTN_PRIMARY,
  INFO_LEAD_CLASS,
  INFO_PAGE_BG,
  InfoH2,
  InfoHero,
  InfoSection,
  InfoSteps,
} from '../../shared/ui/info/InfoBlocks.jsx';
import heroWarehouse from '@/assets/komfort-city/hero/20260226-IMG_5196.webp';
import formatCloudImage from '@/assets/formats/format-cloud.webp';
import formatRoomImage from '@/assets/formats/format-room.webp';

const TWO_GIS_URL = 'https://2gis.kz/almaty/firm/70000001109783334';
const ROUTE_URL =
  'https://2gis.kz/almaty/directions/points/%7C76.900575%2C43.201302%3B?m=76.900575%2C43.201302%2F18';
const BOOKING_SCHEME_URL = '/individual-storage#booking-scheme';

/** Фото форматов из макета «Форматы хранения» (Figma 105:862: замок, коридор склада, открытый бокс). */
const FORMAT_IMAGES = ['/images/formats/01.webp', formatCloudImage, formatRoomImage];

/** «от 18 000 ₸ / мес» → сумма крупно, остальное мелко, как на плашке макета. */
function FormatPrice({ price }) {
  const match = String(price ?? '').match(/^(.*?)(\d[\d\s]*\s?₸)(.*)$/);
  if (!match) {
    return <span className="text-base font-bold text-[#202422]">{price}</span>;
  }
  const [, before, amount, after] = match;
  return (
    <span className="min-w-0 text-[13px] text-[#5C625F]">
      {before ? <span>{before.trim()} </span> : null}
      <span className="font-soyuz-grotesk text-[22px] font-bold leading-none text-[#202422] sm:text-[26px]">
        {amount.trim()}
      </span>
      {after ? <span> {after.trim()}</span> : null}
    </span>
  );
}

function FormatPreview({ format, moreLabel }) {
  if (!format) return null;
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[#E7ECE9] sm:rounded-[32px]">
      <img
        key={format.id}
        src={format.image}
        alt={format.title}
        className="aspect-[4/3] h-full w-full object-cover sm:aspect-[680/460]"
        loading="lazy"
        decoding="async"
      />
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-full bg-white py-2 pl-5 pr-2 shadow-sm sm:inset-x-5 sm:bottom-5">
        <FormatPrice price={format.price} />
        <Link
          to={format.href}
          className="group inline-flex shrink-0 items-center gap-3 text-sm font-semibold text-[#202422]"
        >
          <span className="hidden sm:inline">{moreLabel}</span>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#31876D] text-white transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="h-5 w-5" aria-hidden />
            <span className="sr-only sm:hidden">{moreLabel}</span>
          </span>
        </Link>
      </div>
    </div>
  );
}

function WarehouseCard({ warehouse, t, compact = false }) {
  return (
    <article className="rounded-[24px] border border-[#E3E8E5] bg-white p-6">
      <h3 className="text-lg font-bold leading-snug text-[#202422] sm:text-xl">{warehouse.name}</h3>
      <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-[#3F4643]">
        <li className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#31876D]" aria-hidden />
          {warehouse.address}
        </li>
        <li className="flex items-start gap-3">
          <Phone className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#31876D]" aria-hidden />
          <a href={`tel:${warehouse.phone.replace(/[^\d+]/g, '')}`} className="hover:text-[#31876D]">
            {t('about.phoneLabel')} {warehouse.phone}
          </a>
        </li>
        <li className="flex items-start gap-3">
          <Clock className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#31876D]" aria-hidden />
          {warehouse.hours}
        </li>
      </ul>
      <div className={`mt-5 grid gap-2 ${compact ? '' : 'sm:grid-cols-1'}`}>
        <Link to={BOOKING_SCHEME_URL} className={`${INFO_BTN_PRIMARY} w-full`}>
          {t('about.cta.box')}
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 pt-1">
          <a
            href={ROUTE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#31876D] hover:underline"
          >
            <Navigation className="h-4 w-4" aria-hidden />
            {t('branches.route')}
          </a>
          <a
            href={TWO_GIS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#31876D] hover:underline"
          >
            {t('branches.2gis')}
          </a>
        </div>
      </div>
    </article>
  );
}

export default function AboutWarehouseRentPage() {
  const seo = PAGE_SEO.about;
  const { t, c } = useLocale();
  const aboutFaqItems = useMemo(() => c('aboutFaq') ?? [], [c]);
  const page = useMemo(() => c('aboutPage') ?? {}, [c]);
  const formats = useMemo(
    () =>
      (page.formats ?? []).map((item, index) => ({
        ...item,
        image: FORMAT_IMAGES[index] ?? FORMAT_IMAGES[0],
      })),
    [page.formats],
  );
  const [viewMode, setViewMode] = useState('map');
  const [activeFormat, setActiveFormat] = useState(0);
  const mobileTabsRef = useRef(null);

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
  const [introLead, ...introRest] = page.introParagraphs ?? [];

  const scrollToCallback = () => {
    document.getElementById('callback-request-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const selectFormat = (index, target) => {
    setActiveFormat(index);
    target?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'center' });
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

      <div className={`${INFO_PAGE_BG} font-sans`}>
        <Header />

        {/* Первый экран — Figma 102:794 */}
        <InfoHero
          badge={t('about.heroBadge')}
          title={t('about.hero')}
          subtitle={t('about.sub')}
          image={heroWarehouse}
          imageAlt={t('about.heroAlt')}
        >
          <Link to={BOOKING_SCHEME_URL} className={INFO_BTN_PRIMARY}>
            {t('about.cta.box')}
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
          <button type="button" onClick={scrollToCallback} className={INFO_BTN_OUTLINE_LIGHT}>
            {t('about.cta.call')}
          </button>
        </InfoHero>

        {/* Двухколоночный информационный блок — Figma 102:819 */}
        <InfoSection className="pt-14 lg:pt-24">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16">
            <InfoH2>{page.introTitle}</InfoH2>
            <div className="space-y-4">
              {introLead ? (
                <p className="text-lg leading-snug text-[#202422] sm:text-[22px]">{introLead}</p>
              ) : null}
              {introRest.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className={INFO_LEAD_CLASS}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </InfoSection>

        {/* Форматы хранения — Figma 105:862 / 105:941 */}
        <InfoSection>
          <InfoH2>{t('formats.title')}</InfoH2>
          {page.formatsLead ? (
            <p className={`${INFO_LEAD_CLASS} mt-4 max-w-[720px]`}>{page.formatsLead}</p>
          ) : null}

          {/* Desktop: список слева, фото и цена справа */}
          <div className="mt-10 hidden gap-12 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-start">
            <div role="tablist" aria-label={t('formats.title')} className="flex flex-col gap-7 pt-2">
              {formats.map((format, index) => {
                const selected = index === activeFormat;
                return (
                  <button
                    key={format.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveFormat(index)}
                    className={`group bg-transparent p-0 text-left transition-opacity hover:!translate-y-0 hover:!transform-none hover:!shadow-none ${
                      selected ? 'opacity-100' : 'opacity-[0.32] hover:opacity-60'
                    }`}
                  >
                    <span className="block font-soyuz-grotesk text-[32px] font-bold lowercase leading-tight text-[#202422]">
                      {format.title}
                    </span>
                    <span className="mt-2 block text-[15px] leading-relaxed text-[#202422]">
                      {format.text}
                    </span>
                  </button>
                );
              })}
            </div>
            <FormatPreview format={active} moreLabel={t('formats.more')} />
          </div>

          {/* Mobile: названия листаются по горизонтали, выбранный — по центру */}
          <div className="mt-6 lg:hidden">
            <div
              ref={mobileTabsRef}
              role="tablist"
              aria-label={t('formats.title')}
              className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[12%] pb-2 [scrollbar-width:none] sm:-mx-6 [&::-webkit-scrollbar]:hidden"
            >
              {formats.map((format, index) => {
                const selected = index === activeFormat;
                return (
                  <button
                    key={format.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={(e) => selectFormat(index, e.currentTarget)}
                    className={`shrink-0 snap-center bg-transparent p-0 text-left transition-opacity hover:!translate-y-0 hover:!transform-none hover:!shadow-none ${
                      selected ? 'opacity-100' : 'opacity-[0.32]'
                    }`}
                  >
                    <span className="block whitespace-nowrap font-soyuz-grotesk text-[24px] font-bold lowercase leading-tight text-[#202422]">
                      {format.title}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 min-h-[44px] text-[15px] leading-relaxed text-[#202422]">{active?.text}</p>
            <div className="mt-4">
              <FormatPreview format={active} moreLabel={t('formats.more')} />
            </div>
          </div>
        </InfoSection>

        {/* Цены и условия (текущие тексты страницы) */}
        <InfoSection>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[24px] border border-[#E3E8E5] bg-white p-6 sm:p-8">
              <InfoH2 className="!text-[28px] sm:!text-[32px]">{page.pricesTitle}</InfoH2>
              <p className={`${INFO_LEAD_CLASS} mt-3`}>{page.pricesLead}</p>
              <ul className="mt-5 divide-y divide-[#EDF0EE] border-y border-[#EDF0EE]">
                {(page.priceItems ?? []).map((line) => {
                  const [name, ...rest] = line.split(' — ');
                  return (
                    <li
                      key={line}
                      className="flex flex-col gap-1 py-3 text-[14px] leading-relaxed sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <span className="font-semibold text-[#202422]">{name}</span>
                      {rest.length ? (
                        <span className="text-[#3F4643] sm:text-right">{rest.join(' — ')}</span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-[14px] leading-relaxed text-[#5C625F]">
                {page.pricesFootnoteBefore}
                <Link to="/individual-storage" className="font-semibold text-[#31876D] hover:underline">
                  {t('formats.individual.title').toLowerCase()}
                </Link>
                ,{' '}
                <Link to="/cloud-storage" className="font-semibold text-[#31876D] hover:underline">
                  {t('formats.cloud.title').toLowerCase()}
                </Link>
                {t('about.pricesFootnoteMid')}
                <Link to="/storage-room" className="font-semibold text-[#31876D] hover:underline">
                  {t('formats.room.title').toLowerCase()}
                </Link>
                {page.pricesFootnoteAfter}
              </p>
            </div>

            <div className="rounded-[24px] border border-[#E3E8E5] bg-white p-6 sm:p-8">
              <InfoH2 className="!text-[28px] sm:!text-[32px]">{page.conditionsTitle}</InfoH2>
              <ul className="mt-5 space-y-3">
                {(page.conditions ?? []).map((line) => (
                  <li key={line} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#3F4643]">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF5F2] text-[#31876D]">
                      <Check className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </InfoSection>

        {/* Как арендовать — последовательные шаги */}
        <InfoSection>
          <InfoH2>{page.howTitle}</InfoH2>
          <div className="mt-8 lg:mt-10">
            <InfoSteps items={page.howSteps ?? []} />
          </div>
          <p className={`${INFO_LEAD_CLASS} mt-6`}>
            {page.howQuestions}{' '}
            <a href="tel:+77783911425" className="font-semibold text-[#31876D] hover:underline">
              +7 778 391 1425
            </a>{' '}
            {page.howOrWa}
          </p>
        </InfoSection>

        {/* Наши склады — Figma 109:947 / 109:1043 */}
        <InfoSection>
          <InfoH2>{page.warehouseTitle}</InfoH2>
          {page.warehouseLead ? (
            <p className={`${INFO_LEAD_CLASS} mt-4 max-w-[720px]`}>{page.warehouseLead}</p>
          ) : null}

          <div className="mt-8 grid gap-4 lg:mt-10 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-6">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 rounded-full bg-[#EDF0EE] p-1" role="tablist">
                {[
                  { id: 'map', label: page.viewMap, Icon: MapIcon },
                  { id: 'list', label: page.viewList, Icon: List },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={viewMode === id}
                    onClick={() => setViewMode(id)}
                    className={`inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors hover:!transform-none ${
                      viewMode === id
                        ? 'bg-white text-[#202422] shadow-sm hover:!shadow-sm'
                        : 'bg-transparent text-[#5C625F] hover:!shadow-none hover:text-[#202422]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
              <div className={viewMode === 'map' ? 'hidden lg:block' : 'lg:hidden'}>
                <WarehouseCard warehouse={warehouse} t={t} />
              </div>
            </div>

            {viewMode === 'map' ? (
              <div className="relative">
                <div className="overflow-hidden rounded-[24px] sm:rounded-[32px] [&_.lp-map-inner]:rounded-none">
                  <TwoGisMap height={520} mobileHeight={360} />
                </div>
                {/* Mobile: карточка заходит на карту снизу на 56 px */}
                <div className="relative z-10 -mt-14 px-3 lg:hidden">
                  <WarehouseCard warehouse={warehouse} t={t} compact />
                </div>
              </div>
            ) : (
              <ul className="hidden lg:block">
                <li className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-6 rounded-[24px] border border-[#E3E8E5] bg-white p-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#202422]">{warehouse.name}</h3>
                    <p className="mt-1 text-sm text-[#5C625F]">{warehouse.hours}</p>
                  </div>
                  <p className="flex items-start gap-2 text-sm text-[#3F4643]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#31876D]" aria-hidden />
                    {warehouse.address}
                  </p>
                  <a
                    href={`tel:${warehouse.phone.replace(/[^\d+]/g, '')}`}
                    className="flex items-center gap-2 text-sm text-[#3F4643] hover:text-[#31876D]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#31876D]" aria-hidden />
                    {warehouse.phone}
                  </a>
                  <div className="flex items-center gap-4">
                    <a
                      href={ROUTE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-[#31876D] hover:underline"
                    >
                      {t('branches.route')}
                    </a>
                    <Link to={BOOKING_SCHEME_URL} className={INFO_BTN_PRIMARY}>
                      {t('about.cta.box')}
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </li>
              </ul>
            )}
          </div>
        </InfoSection>

        {/* Частые вопросы — Figma 102:926 */}
        <FAQAccordion
          items={aboutFaqItems}
          title={t('faq.about.title')}
          subtitle={t('faq.home.subtitle')}
          defaultOpenIndex={0}
          variant="split"
        />

        {/* Обратный звонок — Figma 102:948, обработчик как на главной */}
        <CallbackRequestSection variant="dark" showRegisterPrompt />

        <div className="pt-7 lg:pt-12">
          <ServiceFactsBlock />
        </div>
        <Footer />
      </div>
    </>
  );
}
