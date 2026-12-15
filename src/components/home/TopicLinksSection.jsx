import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, DoorOpen, Package, Sofa } from 'lucide-react';
import { useLocale } from '@/shared/context/LocaleContext.jsx';

const TireIcon = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6.2 6.2l1.6 1.6M16.2 16.2l1.6 1.6M17.8 6.2l-1.6 1.6M7.8 16.2l-1.6 1.6" />
  </svg>
);

/**
 * Bento «популярные задачи хранения» — layout как в Figma 18:109.
 */
const TOPIC_CARDS = [
  {
    slug: 'hranenie-pri-pereezde',
    to: '/hranenie-pri-pereezde',
    labelKey: 'topics.moving.label',
    titleKey: 'topics.moving.title',
    Icon: Package,
    layout: 'moving',
  },
  {
    slug: 'hranenie-shin',
    to: '/hranenie-shin',
    labelKey: 'topics.tires.label',
    titleKey: 'topics.tires.title',
    Icon: TireIcon,
    layout: 'tires',
  },
  {
    slug: 'hranenie-mebeli',
    to: '/hranenie-mebeli',
    labelKey: 'topics.furniture.label',
    titleKey: 'topics.furniture.title',
    Icon: Sofa,
    layout: 'furniture',
  },
  {
    slug: 'arenda-kladovki',
    to: '/arenda-kladovki',
    labelKey: 'topics.kladovka.label',
    titleKey: 'topics.kladovka.title',
    Icon: DoorOpen,
    layout: 'kladovka',
  },
  {
    slug: 'hranenie-dlya-biznesa',
    to: '/hranenie-dlya-biznesa',
    labelKey: 'topics.business.label',
    titleKey: 'topics.business.title',
    Icon: Building2,
    layout: 'business',
  },
];

const LAYOUT_CLASS = {
  moving: 'lg:col-start-1 lg:row-span-2 lg:row-start-1',
  tires: 'lg:col-start-2 lg:row-start-1',
  furniture: 'lg:col-start-3 lg:row-start-1',
  kladovka: 'lg:col-start-2 lg:col-span-2 lg:row-start-2',
  business: 'lg:col-start-4 lg:row-span-2 lg:row-start-1',
};

function TopicCard({ item, t }) {
  const isBusiness = item.layout === 'business';
  const isKladovka = item.layout === 'kladovka';
  const Icon = item.Icon;

  const shell = isBusiness
    ? 'bg-[#31876D] text-white hover:opacity-95'
    : 'bg-[#F7FAF9] text-[#202422] hover:bg-[#F0F5F3]';

  const labelClass = isBusiness
    ? 'text-[11px] font-semibold uppercase tracking-[0.06em] text-white/85'
    : 'text-[11px] font-semibold uppercase tracking-[0.06em] text-[#31876D]';

  const titleClass = isBusiness
    ? 'text-base font-semibold leading-snug text-white sm:text-lg'
    : 'text-base font-semibold leading-snug text-[#202422] sm:text-lg';

  const iconClass = isBusiness
    ? 'h-8 w-8 text-white sm:h-9 sm:w-9'
    : 'h-8 w-8 text-[#31876D] sm:h-9 sm:w-9';

  return (
    <li className={`min-h-[148px] ${LAYOUT_CLASS[item.layout]}`}>
      <Link
        to={item.to}
        className={`flex h-full rounded-[24px] p-5 transition sm:p-6 ${shell} ${
          isKladovka
            ? 'flex-row items-center justify-between gap-4'
            : 'flex-col justify-between'
        }`}
      >
        {!isKladovka && <Icon className={iconClass} strokeWidth={1.6} />}
        <div className={isKladovka ? 'min-w-0' : 'mt-auto pt-8'}>
          <p className={`${labelClass} mb-1.5`}>{t(item.labelKey)}</p>
          <p className={titleClass}>{t(item.titleKey)}</p>
        </div>
        {isKladovka && <Icon className={`${iconClass} shrink-0`} strokeWidth={1.6} />}
      </Link>
    </li>
  );
}

export default function TopicLinksSection() {
  const { isKk, setLocale, t } = useLocale();

  return (
    <section className="w-full bg-white py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-soyuz-grotesk mb-3 text-3xl font-bold lowercase leading-none text-[#202422] sm:text-4xl md:text-5xl">
          {t("topics.title")}
        </h2>
        <p className="mb-8 max-w-2xl text-sm leading-relaxed text-[#5C625F] sm:text-[15px]">
          {t('topics.lead')}
        </p>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 lg:gap-4">
          {TOPIC_CARDS.map((item) => (
            <TopicCard key={item.slug} item={item} t={t} />
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-[#31876D]">
          <Link to="/blog" className="hover:underline">
            {t("footer.blog")} Extra Space
          </Link>
          <Link to="/katalogi" className="hover:underline">
            {t("footer.find")}
          </Link>
          <button
            type="button"
            onClick={() => setLocale(isKk ? "ru" : "kk")}
            className="hover:underline"
          >
            {isKk ? t('lang.ru') : t('lang.kk')}
          </button>
        </div>
      </div>
    </section>
  );
}
