import React from 'react';
import { useLocale } from '../context/LocaleContext.jsx';

/** Общий SEO-блок фактов в конце страниц услуг (ТЗ §2). */
export default function ServiceFactsBlock() {
  const { c } = useLocale();
  const text = c('serviceFacts');

  if (!text) return null;

  return (
    <section className="w-full border-t border-gray-100 bg-[#F7FAF9] py-8 sm:py-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <p className="mx-auto max-w-3xl text-center text-sm leading-relaxed text-[#5C625F]">
          {text}
        </p>
      </div>
    </section>
  );
}