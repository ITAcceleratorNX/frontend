import React, { memo } from 'react';
import { Plus, X } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useLocale } from '@/shared/context/LocaleContext.jsx';

/**
 * FAQ accordion. Pass `items: [{ q, a }]`.
 * Icon: + closed / × open (ТЗ §15).
 * Title defaults from shared/i18n/dictionary.js (`faq.title`).
 */
function FAQAccordion({
  items = [],
  title,
  subtitle,
  id = 'faq',
  defaultOpenIndex = null,
}) {
  const { t } = useLocale();
  const resolvedTitle = title ?? t('faq.title');
  const defaultValue =
    Number.isInteger(defaultOpenIndex) && defaultOpenIndex >= 0 && defaultOpenIndex < items.length
      ? `faq-${defaultOpenIndex}`
      : undefined;

  return (
    <section id={id} className="w-full bg-white py-14 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mx-auto mb-10 max-w-3xl text-center">
          <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
            {resolvedTitle}
          </h2>
          {subtitle && (
            <p className="mt-4 text-sm text-[#555A65] sm:text-base">{subtitle}</p>
          )}
        </header>

        <div className="mx-auto max-w-3xl">
          <Accordion
            type="single"
            collapsible
            defaultValue={defaultValue}
            className="w-full [&_button]:bg-transparent [&_button]:shadow-none [&_button:hover]:bg-transparent [&_button:hover]:shadow-none [&_button:focus]:bg-transparent [&_button:focus-visible]:bg-transparent [&_button:focus-visible]:outline-none [&_button:focus-visible]:ring-0 [&_button:active]:bg-transparent"
          >
            {items.map((item, idx) => (
              <AccordionItem
                key={item.q}
                value={`faq-${idx}`}
                className="my-3 overflow-hidden rounded-2xl border border-[#e5e9ed] bg-white px-5 shadow-sm"
              >
                <AccordionTrigger
                  hideChevron
                  className="group -mx-5 px-5 py-4 text-left text-[15px] font-semibold text-[#273655] no-underline hover:no-underline sm:text-base"
                >
                  <span className="pr-4">{item.q}</span>
                  <span className="relative ml-auto inline-flex h-5 w-5 shrink-0 items-center justify-center text-[#31876D]">
                    <Plus
                      className="h-5 w-5 transition-opacity group-data-[state=open]:opacity-0"
                      aria-hidden
                    />
                    <X
                      className="absolute h-5 w-5 opacity-0 transition-opacity group-data-[state=open]:opacity-100"
                      aria-hidden
                    />
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-sm leading-relaxed text-[#4b5563] sm:text-[15px]">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}

export default memo(FAQAccordion);
