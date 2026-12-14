import React, { useCallback, useRef } from 'react';
import {
  CloudUpload,
  Truck,
  Camera,
  Package,
  Home,
  Building2,
  Shirt,
  Baby,
  Archive,
  Boxes,
  Disc,
  Bike,
  Ruler,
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
import {
  CLOUD_FAQ_EXTRA,
  CLOUD_PICKUP_FAQ,
  CLOUD_PRICE_EXAMPLE,
  CLOUD_WAREHOUSE_NOTE,
  CLOUD_VOLUME_EXAMPLES,
  DELIVERY_HOW_ANSWER,
} from '../../shared/seo/siteContent.js';
import CloudPriceTiers from '../home/components/order/CloudPriceTiers.jsx';

const VOLUME_EXAMPLE_ICONS = [Package, Disc, Bike, Ruler];

const STEPS = [
  {
    num: '1',
    Icon: CloudUpload,
    title: 'Оформляете заявку на сайте',
    text: 'Указываете ориентировочный объём вещей, менеджер уточняет детали хранения.',
  },
  {
    num: '2',
    Icon: Truck,
    title: 'Передаёте вещи на хранение',
    text: DELIVERY_HOW_ANSWER,
  },
  {
    num: '3',
    Icon: Camera,
    title: 'Маркируем и фотографируем',
    text: 'Каждая коробка с QR-меткой и фото — видно в приложении в любой момент.',
  },
  {
    num: '4',
    Icon: Package,
    title: 'Получаете вещи обратно по запросу',
    text: 'Получаете вещи по запросу — забираете на складе или заказываете платную доставку Extra Space.',
  },
];

const WHO_FITS = [
  { Icon: Home, title: 'Для дома', text: 'Маленькая квартира, мало свободного места или вещи нужны только время от времени — храните их на складе без аренды отдельного бокса.' },
  { Icon: Building2, title: 'Для бизнеса', text: 'Интернет-магазины, маркетплейсы, офисы, event-агентства — платите только за объём.' },
];

const WHAT_TO_STORE = [
  { Icon: Shirt, title: 'Сезонная одежда', text: 'Зимние и летние вещи, обувь — на полгода, без шкафов.' },
  { Icon: Baby, title: 'Детские вещи', text: 'Коляски, кроватки, одежда «на вырост» — освободите комнату.' },
  { Icon: Archive, title: 'Архивы и документы', text: 'Редко нужны, но выбросить жалко — маркируем и выдадим по запросу.' },
  { Icon: Boxes, title: 'Товарные остатки', text: 'Маркетплейсы и интернет-магазины: товар, упаковка, возвраты.' },
];

const FAQ_ITEMS = [
  ...CLOUD_FAQ_EXTRA,
  { q: 'Минимальный срок?', a: 'От 1 месяца. Дальше — гибкое продление с любого числа месяца.' },
  {
    q: 'Как платить — картой или безналом?',
    a: 'Физлица — картой онлайн или СМС-подтверждением. Юр.лица — безналом по счёту, договор и акт высылаем сразу после приёма вещей на склад.',
  },
  {
    q: 'Что нельзя сдавать?',
    a: 'Скоропортящиеся продукты, легковоспламеняющиеся жидкости, оружие, наркотические вещества, живые растения и животные. Полный список — в договоре.',
  },
  {
    q: 'Я могу приехать на склад и забрать сам?',
    a: 'Нет, в облачном формате доступ только у сотрудников. Если нужен прямой доступ — выбирайте индивидуальное хранение от 1 месяца.',
  },
  CLOUD_PICKUP_FAQ,
  {
    q: 'Есть ли договор для юр.лиц?',
    a: 'Да: договор, счёт и акт. Подключение «как офис» — только безнал.',
  },
];

export default function CloudStoragePage() {
  const schemeRef = useRef(null);

  const scrollToBooking = useCallback(() => {
    document.getElementById('booking-scheme')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <ServiceShell>
      <PageSeo
        title={PAGE_SEO.cloudStorage.title}
        description={PAGE_SEO.cloudStorage.description}
        path={PAGE_SEO.cloudStorage.path}
        hreflang={RU_KK_HREFLANG.cloudStorage}
        ogLocale="ru_KZ"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Облачное хранение', path: PAGE_SEO.cloudStorage.path },
          ]),
          buildFaqPageJsonLd(FAQ_ITEMS),
        ]}
        jsonLdId="cloud"
      />

      <ServiceHero
        badge="Облачное хранение"
        title="Облачное хранение вещей в Алматы"
        description="Храним вещи без аренды отдельного бокса. Платите за объём: от 10 000 ₸ за 1 м³ в месяц, чем больше объём — тем дешевле. Минимальный объём — 1 м³."
        ctaLabel="Рассчитать стоимость"
        onCtaClick={scrollToBooking}
        videoSrc="/videos/oblachnoe-hranenie.mp4"
        videoPoster="/videos/oblachnoe-hranenie-poster.jpg"
        videoTitle="Облачное хранение — Extra Space"
      />

      <section id="primery-obyoma" className="w-full bg-[#F7FAF9] py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-soyuz-grotesk mb-2 text-center text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
            Примеры объёма
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-[#5C625F]">
            Ориентиры для расчёта. Точную стоимость покажет калькулятор ниже.
          </p>
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {CLOUD_VOLUME_EXAMPLES.map((item, index) => {
              const Icon = VOLUME_EXAMPLE_ICONS[index] || PackageIcon;
              return (
                <article
                  key={item.title}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-[#e5e9ed] bg-white p-5 text-center shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#31876D]/10 text-[#31876D]">
                    <Icon size={22} aria-hidden />
                  </div>
                  <p className="text-sm font-semibold text-[#273655]">{item.title}</p>
                  <p className="text-lg font-bold text-[#31876D]">{item.volume}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="ceny-oblako" className="w-full bg-white py-14 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-3xl text-center">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] sm:text-3xl md:text-4xl">
              Цены облачного хранения
            </h2>
            <p className="mt-3 text-sm text-[#5C625F]">{CLOUD_PRICE_EXAMPLE}</p>
          </header>
          <div className="mx-auto max-w-4xl rounded-3xl border border-[#e5e9ed] bg-[#F7FAF9] p-5 sm:p-7">
            <CloudPriceTiers />
            <p className="mt-4 text-center text-sm text-[#5C625F]">{CLOUD_WAREHOUSE_NOTE}</p>
          </div>
        </div>
      </section>

      <InlineBookingScheme ref={schemeRef} format="CLOUD" />

      <OtherFormatsBlock exclude="CLOUD" />

      <UsefulGrid
        id="kak-rabotaet"
        title="Как работает"
        subtitle="Удобный сервис хранения: заявка, размещение вещей, фото-каталог в приложении и получение по запросу."
        items={STEPS}
        columns={4}
        background="bg-[#F7FAF9]"
        ordered
        showIconWithStep
      />

      <UsefulGrid
        id="komu"
        title="Кому подходит"
        items={WHO_FITS}
        columns={2}
        background="bg-white"
      />

      <UsefulGrid
        id="chto-hranit"
        title="Что удобно хранить"
        items={WHAT_TO_STORE}
        columns={4}
        background="bg-[#F7FAF9]"
      />

      <FAQAccordion
        items={FAQ_ITEMS}
        title="Частые вопросы про облачное хранение"
        subtitle="Если не нашли ответ — оставьте контакт выше, и мы перезвоним."
      />

      <ServiceFactsBlock />
    </ServiceShell>
  );
}
