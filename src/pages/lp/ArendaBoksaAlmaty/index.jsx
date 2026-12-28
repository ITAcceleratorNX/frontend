import React, { useCallback, useState } from 'react';
import {
  ShieldCheck,
  MapPin,
  Thermometer,
  ChevronRight,
  Check,
  Hammer,
  Truck,
  Sun,
  Briefcase,
  Star,
} from 'lucide-react';

import LpLayout from '../components/LpLayout.jsx';
import LpHelmet from '../components/LpHelmet.jsx';
import PhoneGatingModal from '../components/PhoneGatingModal.jsx';
import LpPromoNote from '../components/LpPromoNote.jsx';
import WhatsAppLeadModal from '../components/WhatsAppLeadModal.jsx';
import {
  BookingCtaButton,
  WhatsAppButton,
} from '../components/CtaButtons.jsx';
import MiniFormSection from '../components/MiniFormSection.jsx';
import Branches from '../components/Branches.jsx';
import FAQAccordion from '../components/FAQAccordion.jsx';
import LpVideo from '../components/LpVideo.jsx';

import heroBg from '@/assets/komfort-city/20260226-IMG_5207.webp';

const SERVICE_TYPE = 'individual';
const CANONICAL = 'https://extraspace.kz/';

const TRUST = [
  { Icon: ShieldCheck, label: 'Охрана 24/7', sub: 'Видеонаблюдение и контроль доступа' },
  { Icon: MapPin, label: 'В черте города', sub: 'ЖК «Комфорт Сити», Серкебаева, 146' },
  { Icon: Thermometer, label: 'Тёплый склад', sub: 'Круглый год комнатная температура, от 16 °C' },
];

const USE_CASES = [
  {
    anchor: 'remont',
    Icon: Hammer,
    title: 'Ремонт квартиры',
    text: 'Освободите комнаты от мебели и коробок на время ремонта — от 1 месяца, удобный заезд и забор вещей.',
  },
  {
    anchor: 'pereezd',
    Icon: Truck,
    title: 'Переезд между квартирами',
    text: 'Храните вещи между съёмными квартирами или продажей-покупкой жилья — оплата по дням не нужна.',
  },
  {
    anchor: 'shiny',
    Icon: Sun,
    title: 'Сезонные вещи',
    text: 'Шины, велосипед, лыжи, садовый инвентарь — освободите балкон, кладовку и багажник.',
  },
  {
    anchor: 'biznes',
    Icon: Briefcase,
    title: 'Бизнес-товары',
    text: 'Остатки товаров, оборудование, документы — без своего склада и аренды коммерческого помещения.',
  },
];

const BOXES = [
  {
    size: '3 м²',
    sizeKey: '3-lower',
    price: '24 000 ₸',
    note: 'нижний ярус',
    fits: '8 000 ₸ за м² в месяц',
  },
  {
    size: '3 м²',
    sizeKey: '3-upper',
    price: '18 000 ₸',
    note: 'верхний ярус',
    fits: '6 000 ₸ за м² в месяц',
  },
  {
    size: '6 м²',
    sizeKey: '6-lower',
    price: '48 000 ₸',
    note: 'нижний ярус',
    fits: '8 000 ₸ за м² в месяц',
    badge: 'Популярное',
  },
  {
    size: '6 м²',
    sizeKey: '6-upper',
    price: '36 000 ₸',
    note: 'верхний ярус',
    fits: '6 000 ₸ за м² в месяц',
  },
  {
    size: '7 м²',
    sizeKey: '7-lower',
    price: '56 000 ₸',
    note: 'нижний ярус',
    fits: '8 000 ₸ за м² в месяц',
  },
  {
    size: '7 м²',
    sizeKey: '7-upper',
    price: '42 000 ₸',
    note: 'верхний ярус',
    fits: '6 000 ₸ за м² в месяц',
  },
];

const STEPS = [
  { num: '1', title: 'Бронируете онлайн', text: '5 минут, без визита — выбираете размер и срок.' },
  { num: '2', title: 'Подписываете договор по СМС', text: 'Электронный договор приходит на телефон.' },
  { num: '3', title: 'Оплачиваете онлайн', text: 'Картой, СМС-подтверждением, или безналом для юр.лиц.' },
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
    q: 'Застрахованы ли мои вещи?',
    a: 'Нет. Страхование вещей договором не предусмотрено. Ответственность склада описана в разделе 10 публичной оферты.',
  },
  {
    q: 'Кто имеет доступ к боксу?',
    a: 'Только вы. У сотрудников нет дубликата ключа — мы видим только периметр и общие коридоры по камерам.',
  },
  {
    q: 'Можно ли продлить аренду?',
    a: 'Да, продление онлайн в личном кабинете в любой момент. Никаких визитов и переподписаний.',
  },
  {
    q: 'Склад отапливается?',
    a: 'Да. Круглый год поддерживаем комнатную температуру, от 16 °C.',
  },
  {
    q: 'Есть ли доставка вещей на склад?',
    a: 'Да, есть платная доставка. Стоимость и условия уточняйте у менеджера. Можно привезти вещи и самим. Грузчиков мы не предоставляем: по запросу дадим их контакты, с ними вы договариваетесь напрямую.',
  },
];

export default function ArendaBoksaAlmatyPage() {
  const [gateOpen, setGateOpen] = useState(false);
  const [waLeadOpen, setWaLeadOpen] = useState(false);

  const handleBooking = useCallback(() => setGateOpen(true), []);
  const openWaLead = useCallback(() => setWaLeadOpen(true), []);

  return (
    <LpLayout
      bookingServiceType={SERVICE_TYPE}
      onHeaderCta={handleBooking}
      ctaLabel="Забронировать"
      adsTracking
    >
      <LpHelmet
        title="Аренда бокса в Алматы от 6 000 ₸/м² · ExtraSpace"
        description="Свой бокс 3, 6 или 7 м² с охраной 24/7. Склад в ЖК «Комфорт Сити», Серкебаева, 146. От 1 месяца, бронь онлайн."
        canonical={CANONICAL}
        ogImage="/og/lp-arenda-boksa.png"
        ogImageAlt="Аренда бокса в Алматы — ExtraSpace"
      />

      <section className="lp-hero-min-h relative isolate flex flex-col overflow-hidden">
        <img
          src={heroBg}
          alt=""
          aria-hidden
          loading="eager"
          fetchpriority="high"
          decoding="async"
          width="1920"
          height="1280"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" aria-hidden />

        <div className="container relative z-10 mx-auto flex flex-1 flex-col px-4 pb-8 pt-0 sm:px-6 sm:pb-12 lg:px-8 lg:pb-16">
          <div className="grid flex-1 grid-cols-1 grid-rows-[1fr_auto] items-center text-center">
            <div className="flex flex-col items-center justify-center -mt-10 sm:-mt-16 lg:-mt-20">
              <h1 className="font-soyuz-grotesk text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                Аренда бокса в Алматы
              </h1>
              <p className="mt-2 font-soyuz-grotesk text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                от 6 000 ₸/м²
              </p>
              <LpPromoNote variant="hero" className="mt-4" />
              <p className="mt-5 max-w-xl text-sm text-white/85 sm:mt-6 sm:text-base md:text-lg">
                Свой ключ · доступ 24/7 · в черте города. От 1 месяца, бронь онлайн без визита.
              </p>
            </div>

            <div className="mb-8 flex w-full flex-col items-center gap-3 sm:mb-12 sm:w-auto sm:flex-row sm:justify-center">
              <BookingCtaButton
                section="hero"
                serviceType={SERVICE_TYPE}
                onClick={handleBooking}
                variant="primary"
                className="w-full max-w-[22rem] sm:w-auto sm:min-w-[15rem]"
              >
                Забронировать бокс
                <ChevronRight size={16} strokeWidth={2.5} aria-hidden />
              </BookingCtaButton>
              <WhatsAppButton
                section="hero"
                serviceType={SERVICE_TYPE}
                variant="secondary"
                requireLeadForm
                onLeadFormOpen={openWaLead}
                className="w-full max-w-[22rem] sm:w-auto sm:min-w-[15rem]"
              />
            </div>
          </div>
        </div>
      </section>

      <LpVideo
        src="/videos/individualnoe-hranenie.mp4"
        poster="/videos/individualnoe-hranenie-poster.jpg"
        title="Индивидуальное хранение в боксе — ExtraSpace"
      />

      <section className="border-y border-[#e5e9ed] bg-white py-8 sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="mx-auto grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {TRUST.map(({ Icon, label, sub }) => (
              <li
                key={label}
                className="flex flex-col items-center gap-2 text-center sm:flex-row sm:items-start sm:text-left"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#31876D]/10 text-[#31876D]">
                  <Icon size={20} aria-hidden />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#202422] sm:text-[15px]">{label}</p>
                  <p className="text-xs text-[#6b7280]">{sub}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="w-full bg-[#F7FAF9] py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] xs:text-3xl sm:text-4xl lg:text-5xl">
              Кому подходит индивидуальное хранение
            </h2>
            <p className="mt-3 text-sm text-[#555A65] sm:text-base">
              ExtraSpace — это «вторая кладовка» в черте города. Сценариев применения несколько, все они подходят под аренду от 1 месяца.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {USE_CASES.map((card) => (
              <article
                id={card.anchor}
                key={card.anchor}
                className="group flex flex-col gap-3 rounded-3xl border border-[#e5e9ed] bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#31876D]/10 text-[#31876D]">
                  <card.Icon size={22} aria-hidden />
                </div>
                <h3 className="text-lg font-bold text-[#273655]">{card.title}</h3>
                <p className="text-sm leading-relaxed text-[#4b5563]">{card.text}</p>
                <BookingCtaButton
                  section={`use_case_${card.anchor}`}
                  serviceType={SERVICE_TYPE}
                  enableBookingAnalytics={false}
                  variant="outline"
                  onClick={handleBooking}
                  className="mt-auto"
                >
                  Подобрать бокс
                  <ChevronRight size={14} aria-hidden />
                </BookingCtaButton>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="ceny" className="w-full bg-white py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] xs:text-3xl sm:text-4xl lg:text-5xl">
              Размеры боксов и цены
            </h2>
            <p className="mt-3 text-sm text-[#555A65] sm:text-base">
              Три размера: 3, 6 и 7 м². Нижний ярус — 8 000 ₸ за м² в месяц, верхний — 6 000 ₸.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BOXES.map((box) => (
              <article
                key={box.sizeKey}
                className={`relative flex flex-col gap-3 rounded-3xl border bg-white p-6 shadow-sm transition hover:shadow-md ${
                  box.badge ? 'border-[#31876D] ring-1 ring-[#31876D]/30' : 'border-[#e5e9ed]'
                }`}
              >
                {box.badge && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[#31876D] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                    <Star size={12} className="fill-white" aria-hidden /> {box.badge}
                  </span>
                )}

                <div className="flex items-baseline justify-between">
                  <span className="font-soyuz-grotesk text-3xl font-bold text-[#202422]">
                    {box.size}
                  </span>
                  <span className="text-xs uppercase tracking-wide text-[#6b7280]">{box.note}</span>
                </div>

                <p className="text-2xl font-bold text-[#31876D]">{box.price}</p>
                <p className="text-sm text-[#4b5563]">{box.fits}</p>

                <BookingCtaButton
                  section="box_sizes"
                  serviceType={SERVICE_TYPE}
                  boxSize={box.size}
                  variant="outline"
                  onClick={handleBooking}
                  className="mt-auto"
                >
                  Забронировать {box.size}
                </BookingCtaButton>
              </article>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-[#555A65]">
            Скидка при разовой оплате: за полгода — 10%, за год — 15%. Минимальный срок — 1 месяц.
          </p>
        </div>
      </section>

      <section id="kak-rabotaet" className="w-full bg-[#F7FAF9] py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <h2 className="font-soyuz-grotesk text-2xl font-bold text-[#202422] xs:text-3xl sm:text-4xl lg:text-5xl">
              Как работает
            </h2>
            <p className="mt-3 text-sm text-[#555A65] sm:text-base">
              Никаких визитов в офис и подписей на бумаге — всё онлайн, занимает 5 минут.
            </p>
          </header>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li
                key={step.num}
                className="flex flex-col gap-2 rounded-3xl border border-[#e5e9ed] bg-white p-6 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#31876D] font-soyuz-grotesk text-base font-bold text-white">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#273655]">{step.title}</h3>
                <p className="text-sm text-[#4b5563]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Branches hidePhone />

      <MiniFormSection
        serviceType={SERVICE_TYPE}
        title="Хотите подобрать бокс? Перезвоним за 15 минут"
        description="Заполните форму — менеджер ExtraSpace перезвонит, поможет с подбором размера и забронирует бокс на удобную дату."
      />

      <FAQAccordion
        items={FAQ_ITEMS}
        title="Частые вопросы про аренду бокса"
        subtitle="Если не нашли ответ — оставьте контакт ниже, и мы перезвоним."
      />

      <section className="relative isolate w-full overflow-hidden bg-[#202422] py-12 text-white sm:py-16 lg:py-24">
        <div className="absolute inset-0 bg-black/40" aria-hidden />
        <div className="container relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-soyuz-grotesk text-2xl font-bold leading-tight text-white xs:text-3xl sm:text-4xl lg:text-5xl">
            Бронируйте бокс онлайн — это занимает 5 минут
          </h2>
          <p className="mt-4 text-sm text-white/80 sm:text-base">
            Без визита на склад. Цена и доступный размер — сразу на экране. Не подойдёт — отменим без комиссии.
          </p>

          <ul className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {['Бронь онлайн', 'Договор по СМС', 'Доступ 24/7'].map((point) => (
              <li
                key={point}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white sm:py-2 sm:text-base"
              >
                <Check size={18} className="shrink-0 text-[#31876D]" aria-hidden />
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
            <BookingCtaButton
              section="final_cta"
              serviceType={SERVICE_TYPE}
              variant="big"
              onClick={handleBooking}
            >
              Забронировать бокс
              <ChevronRight size={18} strokeWidth={2.5} aria-hidden />
            </BookingCtaButton>
            <WhatsAppButton
              serviceType={SERVICE_TYPE}
              section="final_cta"
              variant="secondary"
              requireLeadForm
              onLeadFormOpen={openWaLead}
            />
          </div>
        </div>
      </section>

      <PhoneGatingModal
        open={gateOpen}
        onOpenChange={setGateOpen}
        serviceType={SERVICE_TYPE}
        pageSection="phone_gating"
        title="Оставьте заявку на бронь"
        description="Менеджер перезвонит в течение 15 минут, подберет место и ответит на вопросы."
        submitLabel="Отправить заявку"
      />
      <WhatsAppLeadModal
        open={waLeadOpen}
        onOpenChange={setWaLeadOpen}
        serviceType={SERVICE_TYPE}
        pageSection="whatsapp"
      />
    </LpLayout>
  );
}
