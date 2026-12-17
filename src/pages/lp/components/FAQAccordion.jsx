import React, { memo } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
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
  variant = 'default',
  background = 'bg-[#F7F9F8]',
  titleFont = 'soyuz',
}) {
  const { t } = useLocale();
  const resolvedTitle = title ?? t('faq.title');
  const defaultValue =
    Number.isInteger(defaultOpenIndex) && defaultOpenIndex >= 0 && defaultOpenIndex < items.length
      ? `faq-${defaultOpenIndex}`
      : undefined;

  if (variant === 'split') {
    return (
      <section id={id} className="w-full py-7 lg:py-12">
        <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16 lg:px-[72px]">
          <header>
            <h2 className="font-soyuz-grotesk text-[32px] font-bold lowercase leading-[1.05] text-[#202422] sm:text-[40px] lg:text-[48px]">
              {resolvedTitle}
            </h2>
            {subtitle && (
              <p className="mt-4 max-w-[420px] text-[15px] leading-relaxed text-[#5C625F]">{subtitle}</p>
            )}
          </header>
          <Accordion
            type="single"
            collapsible
            defaultValue={defaultValue}
            className="w-full border-b border-[#E3E8E5] [&_button]:bg-transparent [&_button]:shadow-none [&_button:hover]:bg-transparent [&_button:focus]:bg-transparent [&_button:focus-visible]:outline-none"
          >
            {items.map((item, idx) => (
              <AccordionItem
                key={item.q}
                value={`faq-${idx}`}
                className="border-t border-[#E3E8E5] border-b-0"
              >
                <AccordionTrigger
                  hideChevron
                  className="group flex w-full items-center gap-4 hover:!transform-none hover:!shadow-none py-5 text-left text-[15px] font-bold text-[#202422] no-underline hover:no-underline sm:py-6 sm:text-base"
                >
                  <span className="pr-2">{item.q}</span>
                  <span className="relative ml-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF5F2] text-[#31876D]">
                    <Plus
                      className="h-[18px] w-[18px] transition-opacity group-data-[state=open]:opacity-0"
                      aria-hidden
                    />
                    <X
                      className="absolute h-[18px] w-[18px] opacity-0 transition-opacity group-data-[state=open]:opacity-100"
                      aria-hidden
                    />
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 pr-12 text-[15px] leading-relaxed text-[#5C625F]">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    );
  }

  // 'service' — страницы услуг по Figma: светлый фон, белые карточки, шеврон
  const isService = variant === 'service';

  return (
    <section
      id={id}
      className={isService ? `w-full ${background} py-14 lg:py-[72px]` : 'w-full bg-white py-14 lg:py-24'}
    >
      <div className={isService ? 'mx-auto w-full max-w-[1248px] px-4 sm:px-6' : 'container mx-auto px-4 sm:px-6 lg:px-8'}>
        <header className={isService ? 'mx-auto mb-8 max-w-5xl text-center sm:mb-12' : 'mx-auto mb-10 max-w-3xl text-center'}>
          <h2
            className={
              isService
                ? `${titleFont === 'sans' ? 'lowercase' : 'font-soyuz-grotesk'} text-[28px] font-bold leading-tight text-[#202422] sm:text-4xl lg:text-5xl`
                : 'font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl'
            }
          >
            {resolvedTitle}
          </h2>
          {subtitle && (
            <p className={isService ? 'mt-4 text-sm text-[#5C625F] sm:text-base' : 'mt-4 text-sm text-[#555A65] sm:text-base'}>
              {subtitle}
            </p>
          )}
        </header>

        <div className={isService ? 'mx-auto max-w-[800px]' : 'mx-auto max-w-3xl'}>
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
                className={
                  isService
                    ? 'my-2.5 overflow-hidden rounded-2xl border border-[#E6EAE8] bg-white px-5'
                    : 'my-3 overflow-hidden rounded-2xl border border-[#e5e9ed] bg-white px-5 shadow-sm'
                }
              >
                <AccordionTrigger
                  hideChevron
                  className={`group -mx-5 px-5 py-4 text-left text-[15px] font-semibold no-underline hover:no-underline sm:text-base ${
                    isService ? 'text-[#202422] hover:!translate-y-0' : 'text-[#273655]'
                  }`}
                >
                  <span className="pr-4">{item.q}</span>
                  {isService ? (
                    <ChevronDown
                      className="ml-auto h-5 w-5 shrink-0 text-[#202422] transition-transform group-data-[state=open]:rotate-180"
                      aria-hidden
                    />
                  ) : (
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
                  )}
                </AccordionTrigger>
                <AccordionContent className={`pb-4 text-sm leading-relaxed sm:text-[15px] ${isService ? 'text-[#5C625F]' : 'text-[#4b5563]'}`}>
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
