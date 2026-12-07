import React from 'react';
import { SERVICE_FACTS_BLOCK } from './siteContent.js';

/** Общий SEO-блок фактов в конце страниц услуг (ТЗ §2). */
export default function ServiceFactsBlock() {
  return (
    <section className="w-full border-t border-gray-100 bg-[#F7FAF9] py-8 sm:py-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <p className="mx-auto max-w-3xl text-center text-sm leading-relaxed text-[#5C625F]">
          {SERVICE_FACTS_BLOCK}
        </p>
      </div>
    </section>
  );
}
