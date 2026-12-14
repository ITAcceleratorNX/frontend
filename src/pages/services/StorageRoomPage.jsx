import React, { useCallback, useRef } from 'react';
import {
  Plane,
  Briefcase,
  Home,
  PartyPopper,
  Luggage,
  Box,
  Package,
  Backpack,
} from 'lucide-react';

import ServiceShell from './components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { PAGE_SEO, buildBreadcrumbJsonLd, buildFaqPageJsonLd, RU_KK_HREFLANG } from '../../shared/seo/pageMeta.js';
import ServiceHero from './components/ServiceHero.jsx';
import UsefulGrid from './components/UsefulGrid.jsx';
import OtherFormatsBlock from './components/OtherFormatsBlock.jsx';
import InlineBookingScheme from './components/InlineBookingScheme.jsx';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import ServiceFactsBlock from '../../shared/seo/ServiceFactsBlock.jsx';
import { STORAGE_ROOM_FAQ_EXTRA } from '../../shared/seo/siteContent.js';

const USE_CASES = [
  {
    Icon: Plane,
    title: 'Туристам',
    text: 'Оставьте чемодан до заселения в отель или после выселения — гуляйте по городу налегке.',
  },
  {
    Icon: Briefcase,
    title: 'В командировке',
    text: 'Между встречами не нужно таскать сумки — оставьте у нас на час, день или неделю.',
  },
  {
    Icon: Home,
    title: 'Между квартирами',
    text: 'Переезжаете и не хотите забивать машину коробками? Сдайте часть вещей до новой квартиры.',
  },
  {
    Icon: PartyPopper,
    title: 'Для мероприятий',
    text: 'Реквизит, оборудование, костюмы — храним между мероприятиями посуточно.',
  },
];

const STORE_ITEMS = [
  { Icon: Luggage, title: 'Чемоданы' },
  { Icon: Backpack, title: 'Сумки и рюкзаки' },
  { Icon: Box, title: 'Коробки' },
  { Icon: Package, title: 'Личные вещи' },
];

const STEPS = [
  {
    num: '1',
    title: 'Привозите вещи на склад',
    text: 'Привозите вещи на склад в ЖК «Комфорт Сити», проспект Серкебаева, 146. Бронь места можно сделать заранее.',
  },
  {
    num: '2',
    title: 'Сотрудник принимает и выдаёт код',
    text: 'Маркируем ваши вещи, выдаём чек и одноразовый код для забора.',
  },
  {
    num: '3',
    title: 'Забираете когда нужно',
    text: 'По коду — без очередей и доплат. От 1 дня до 2 недель.',
  },
];

const FAQ_ITEMS = [
  ...STORAGE_ROOM_FAQ_EXTRA,
  { q: 'Какой минимальный срок?', a: 'От 1 дня (24 часа). Стоимость считаем посуточно.' },
  {
    q: 'Какой максимум?',
    a: 'До 2 недель. Если нужно дольше — переходите на индивидуальный бокс от 1 месяца, выйдет дешевле.',
  },
  {
    q: 'Что нельзя сдавать?',
    a: 'Скоропортящиеся продукты, легковоспламеняющиеся жидкости, оружие, наркотические вещества и живые организмы. Полный список — в договоре.',
  },
  {
    q: 'Как оплатить?',
    a: 'На месте при сдаче — картой или наличными. Юр.лицам — безналичный расчёт по договору.',
  },
  {
    q: 'Можно ли продлить хранение?',
    a: 'Да, в любой момент по телефону или непосредственно на складе. Доплата только за дополнительные сутки.',
  },
];

export default function StorageRoomPage() {
  const schemeRef = useRef(null);

  const scrollToBooking = useCallback(() => {
    document.getElementById('booking-scheme')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <ServiceShell>
      <PageSeo
        title={PAGE_SEO.storageRoom.title}
        description={PAGE_SEO.storageRoom.description}
        path={PAGE_SEO.storageRoom.path}
        hreflang={RU_KK_HREFLANG.storageRoom}
        ogLocale="ru_KZ"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Камера хранения', path: PAGE_SEO.storageRoom.path },
          ]),
          buildFaqPageJsonLd(FAQ_ITEMS),
        ]}
        jsonLdId="storage-room"
      />

      <ServiceHero
        badge="Камера хранения"
        title="Камера хранения в Алматы — от 1 дня"
        description="Камера хранения в городе, а не на вокзале или в аэропорту: склад в ЖК «Комфорт Сити», проспект Серкебаева, 146. Краткосрочное хранение чемоданов, сумок и коробок: от 1 дня до 2 недель. 4 000 ₸ в сутки за 1 м²."
        ctaLabel="Забронировать"
        onCtaClick={scrollToBooking}
        videoSrc="/videos/kamera-hraneniya.mp4"
        videoPoster="/videos/kamera-hraneniya-poster.jpg"
        videoTitle="Камера хранения — Extra Space"
      />

      <InlineBookingScheme ref={schemeRef} format="LOCKERS" />

      <OtherFormatsBlock exclude="LOCKERS" />

      <UsefulGrid
        id="kak-rabotaet"
        title="Как работает"
        subtitle="Привезли — сдали — забрали по коду. Всё в 3 шага."
        items={STEPS}
        columns={3}
        background="bg-[#F7FAF9]"
        ordered
      />

      <UsefulGrid
        id="komu"
        title="Кому подходит"
        items={USE_CASES}
        columns={4}
        background="bg-white"
      />

      <UsefulGrid
        id="chto-hranit"
        title="Что можно сдать на хранение"
        items={STORE_ITEMS}
        columns={4}
        background="bg-[#F7FAF9]"
        iconOnly
      />

      <FAQAccordion
        items={FAQ_ITEMS}
        title="Частые вопросы про камеру хранения"
        subtitle="Если не нашли ответ — оставьте контакт выше, и мы перезвоним."
      />

      <ServiceFactsBlock />
    </ServiceShell>
  );
}
