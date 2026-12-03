import React, { useCallback, useRef } from 'react';
import {
  Hammer,
  Truck,
  Sun,
  Briefcase,
  ShieldCheck,
  MapPin,
} from 'lucide-react';

import ServiceShell from './components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { PAGE_SEO, buildBreadcrumbJsonLd, buildFaqPageJsonLd, RU_KK_HREFLANG } from '../../shared/seo/pageMeta.js';
import ServiceHero from './components/ServiceHero.jsx';
import UsefulGrid from './components/UsefulGrid.jsx';
import OtherFormatsBlock from './components/OtherFormatsBlock.jsx';
import InlineBookingScheme from './components/InlineBookingScheme.jsx';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';

const USE_CASES = [
  {
    Icon: Hammer,
    title: 'Ремонт квартиры',
    text: 'Освободите комнаты от мебели и коробок на время ремонта — от 1 месяца, удобный заезд.',
  },
  {
    Icon: Truck,
    title: 'Переезд между квартирами',
    text: 'Храните вещи между съёмными квартирами или продажей-покупкой жилья — без посуточной оплаты.',
  },
  {
    Icon: Sun,
    title: 'Сезонные вещи',
    text: 'Шины, велосипед, лыжи, садовый инвентарь — освободите балкон, кладовку и багажник.',
  },
  {
    Icon: Briefcase,
    title: 'Бизнес-товары',
    text: 'Остатки товаров, оборудование, документы — без своего склада и аренды коммерческого помещения.',
  },
];

const ADVANTAGES = [
  { Icon: ShieldCheck, title: 'Охрана 24/7', text: 'Видеонаблюдение и контроль доступа. Доступ только у вас — личный код и ключ.' },
  { Icon: MapPin, title: 'В черте города', text: 'Склад в ЖК «Комфорт Сити», проспект Серкебаева, 146.' },
];

const PRICE_ROWS = [
  { size: '3 м²', lower: '24 000 ₸', upper: '18 000 ₸' },
  { size: '6 м²', lower: '48 000 ₸', upper: '36 000 ₸' },
  { size: '7 м²', lower: '56 000 ₸', upper: '42 000 ₸' },
];

const STEPS = [
  { num: '1', title: 'Бронируете онлайн', text: '5 минут, без визита — выбираете размер и срок.' },
  { num: '2', title: 'Подписываете договор по СМС', text: 'Электронный договор приходит на телефон.' },
  { num: '3', title: 'Оплачиваете онлайн', text: 'Картой, СМС-подтверждением или безналом для юр.лиц.' },
  { num: '4', title: 'Заезжаете 24/7', text: 'Доступ только у вас — личный код и ключ.' },
];

const FAQ_ITEMS = [
  { q: 'Какой минимальный срок аренды?', a: 'От 1 месяца. Дальше можно продлевать в любой момент онлайн.' },
  {
    q: 'Что нельзя хранить в боксе?',
    a: 'Скоропортящиеся продукты, легковоспламеняющиеся жидкости, оружие, наркотические вещества, живые растения и животные. Полный список — в договоре.',
  },
  {
    q: 'Как заехать в бокс в первый раз?',
    a: 'После онлайн-брони и оплаты вы получаете код доступа на телефон. Приезжайте в любое удобное время — склад работает круглосуточно.',
  },
  {
    q: 'Как оплатить?',
    a: 'Картой онлайн, СМС-подтверждением, безналом для юридических лиц. Все варианты — без комиссии для клиента.',
  },
  {
    q: 'Кто имеет доступ к боксу?',
    a: 'Только вы. У сотрудников нет дубликата ключа — мы видим только периметр и общие коридоры по камерам.',
  },
  {
    q: 'Можно ли продлить аренду?',
    a: 'Да, продление онлайн в личном кабинете в любой момент. Никаких визитов и переподписаний.',
  },
];

export default function IndividualStoragePage() {
  const schemeRef = useRef(null);

  const scrollToBooking = useCallback(() => {
    document.getElementById('booking-scheme')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <ServiceShell>
      <PageSeo
        title={PAGE_SEO.individualStorage.title}
        description={PAGE_SEO.individualStorage.description}
        path={PAGE_SEO.individualStorage.path}
        hreflang={RU_KK_HREFLANG.individualStorage}
        ogLocale="ru_KZ"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Индивидуальное хранение', path: PAGE_SEO.individualStorage.path },
          ]),
          buildFaqPageJsonLd(FAQ_ITEMS),
        ]}
        jsonLdId="individual"
      />

      <ServiceHero
        badge="Индивидуальное хранение"
        title="Аренда бокса в Алматы — индивидуальное хранение"
        description="Личный бокс 3, 6 или 7 м² с охраной. Доступ 24/7 только у вас. Для дома и бизнеса, от 1 месяца."
        ctaLabel="Подобрать бокс"
        onCtaClick={scrollToBooking}
        videoSrc="/videos/individualnoe-hranenie.mp4"
        videoPoster="/videos/individualnoe-hranenie-poster.jpg"
        videoTitle="Индивидуальное хранение в боксе — Extra Space"
      />

      <InlineBookingScheme ref={schemeRef} format="INDIVIDUAL" />

      <OtherFormatsBlock exclude="INDIVIDUAL" />

      <section id="ceny" className="w-full bg-white py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl">Цены</h2>
            <p className="mt-3 text-sm text-[#555A65]">
              Нижний ярус — 8 000 ₸ за м² в месяц, верхний — 6 000 ₸.
            </p>
          </header>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#e5e9ed]">
            <div className="grid grid-cols-3 bg-[#F7FAF9] text-sm font-semibold text-[#273655]">
              <div className="p-4">Размер</div>
              <div className="p-4">Нижний ярус</div>
              <div className="p-4">Верхний ярус</div>
            </div>
            {PRICE_ROWS.map((row) => (
              <div key={row.size} className="grid grid-cols-3 border-t border-[#e5e9ed] text-sm text-[#374151]">
                <div className="p-4 font-medium">{row.size}</div>
                <div className="p-4">{row.lower}</div>
                <div className="p-4">{row.upper}</div>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-4 max-w-3xl text-center text-sm text-[#555A65]">
            Скидка при разовой оплате: за полгода — 10%, за год — 15%.
          </p>
        </div>
      </section>

      <UsefulGrid
        id="kak-rabotaet"
        title="Как работает"
        subtitle="Никаких визитов в офис и подписей на бумаге — всё онлайн, занимает 5 минут."
        items={STEPS}
        columns={4}
        background="bg-[#F7FAF9]"
        ordered
      />

      <UsefulGrid
        id="komu"
        title="Кому подходит"
        subtitle="Сценариев применения несколько, все они подходят под аренду от 1 месяца."
        items={USE_CASES}
        columns={4}
        background="bg-white"
      />

      <UsefulGrid
        id="preimuschestva"
        title="Что входит в стоимость"
        items={ADVANTAGES}
        columns={2}
        background="bg-[#F7FAF9]"
      />

      <FAQAccordion
        items={FAQ_ITEMS}
        title="Частые вопросы про индивидуальное хранение"
        subtitle="Если не нашли ответ — оставьте контакт выше, и мы перезвоним."
      />

    </ServiceShell>
  );
}
