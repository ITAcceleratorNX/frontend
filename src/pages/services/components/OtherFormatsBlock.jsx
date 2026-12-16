import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLocale } from '@/shared/context/LocaleContext.jsx';

/**
 * Compact 2-link block at the bottom of each service page.
 * Texts: shared/i18n/dictionary.js
 */
export default function OtherFormatsBlock({ exclude, variant = 'default' }) {
  const { t } = useLocale();

  const items = useMemo(() => {
    const all = [
      {
        key: 'INDIVIDUAL',
        title: t('formats.individual.title'),
        description: t('formats.other.individual.desc'),
        to: '/individual-storage',
      },
      {
        key: 'CLOUD',
        title: t('formats.cloud.title'),
        description: t('formats.other.cloud.desc'),
        to: '/cloud-storage',
      },
      {
        key: 'LOCKERS',
        title: t('formats.room.title'),
        description: t('formats.other.room.desc'),
        to: '/storage-room',
      },
    ];
    return all.filter((item) => item.key !== exclude);
  }, [exclude, t]);

  if (variant === 'info') {
    return (
      <section className="w-full py-7 lg:py-12">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-[72px]">
          <h2 className="font-soyuz-grotesk text-[32px] font-bold lowercase leading-[1.05] text-[#202422] sm:text-[40px] lg:text-[48px]">
            {t('formats.other.title')}
          </h2>
          <div className={`mt-8 grid grid-cols-1 gap-4 ${items.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
            {items.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className="group flex items-center justify-between gap-4 rounded-[24px] border border-[#E3E8E5] bg-white p-6 transition-colors hover:border-[#31876D]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2"
              >
                <div>
                  <p className="font-soyuz-grotesk text-[22px] font-bold lowercase leading-tight text-[#202422]">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-[14px] text-[#5C625F]">{item.description}</p>
                </div>
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#31876D] text-white transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full bg-white py-14 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="mb-5 text-base font-semibold text-[#5C625F] sm:text-lg">
          {t('formats.other.title')}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#31876D]/40 hover:bg-[#F7FAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D] focus-visible:ring-offset-2 sm:p-5"
            >
              <div>
                <p className="text-base font-semibold text-[#202422]">{item.title}</p>
                <p className="mt-0.5 text-sm text-[#5C625F]">{item.description}</p>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-[#5C625F] transition-transform group-hover:translate-x-1 group-hover:text-[#31876D]"
                aria-hidden
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
