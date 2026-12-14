import { SAME_AS } from './siteContent.js';

/** SEO meta for public marketing pages (from SEO audit 29.07.2026). */
export const SITE_ORIGIN = 'https://extraspace.kz';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/Frame51.png`;

export const PAGE_SEO = {
  home: {
    title: 'Аренда боксов для хранения вещей в Алматы — Extra Space',
    description:
      'Аренда боксов 3, 6 и 7 м², облачное хранение и камера хранения в Алматы. Склад в ЖК «Комфорт Сити» на Серкебаева, 146, работает круглосуточно. Бронирование онлайн.',
    path: '/',
    h1: 'Аренда боксов и хранение вещей в Алматы',
  },
  individualStorage: {
    title: 'Аренда бокса в Алматы — индивидуальное хранение · Extra Space',
    description:
      'Личный бокс 3, 6 или 7 м² с охраной. Доступ 24/7 только у вас. Для дома и бизнеса, от 1 месяца. Цены и бронь онлайн.',
    path: '/individual-storage',
  },
  cloudStorage: {
    title: 'Облачное хранение вещей в Алматы — оплата за м³ · Extra Space',
    description:
      'Храним вещи без аренды отдельного бокса. Платите за объём: от 10 000 ₸ за 1 м³ в месяц, чем больше объём — тем дешевле. Минимальный объём — 1 м³.',
    path: '/cloud-storage',
  },
  storageRoom: {
    title: 'Камера хранения в Алматы — от 1 дня · Extra Space',
    description:
      'Краткосрочное хранение чемоданов, сумок и коробок: от 1 дня до 2 недель. 4 000 ₸ в сутки за 1 м². Склад в ЖК «Комфорт Сити», бронь онлайн.',
    path: '/storage-room',
  },
  moving: {
    title: 'Хранение вещей при переезде в Алматы · Extra Space',
    description:
      'Храните вещи между старой и новой квартирой: бокс 3, 6 или 7 м² или облачное хранение за м³.',
    path: '/moving',
  },
  about: {
    title: 'Аренда склада для хранения вещей в Алматы | Extra Space',
    description:
      'Склад Extra Space в Алматы: боксы 3, 6 и 7 м², облачное хранение и камера хранения. Цены, условия аренды, охрана и доступ 24/7. Проспект Серкебаева, 146.',
    path: '/about-warehouse-rental',
  },
  notFound: {
    title: 'Страница не найдена — Extra Space',
    description: 'Запрашиваемая страница не существует или была перемещена.',
    path: null,
    robots: 'noindex, follow',
  },
};

export function absoluteUrl(path) {
  if (!path || path === '/') return `${SITE_ORIGIN}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_ORIGIN}${normalized.replace(/\/$/, '')}`;
}

/** RU ↔ KK alternate links for bilingual marketing pages. */
export function buildRuKkHreflang(ruPath, kkPath) {
  return {
    'ru-KZ': ruPath,
    'kk-KZ': kkPath,
    'x-default': ruPath,
  };
}

export const RU_KK_HREFLANG = {
  home: buildRuKkHreflang('/', '/kk'),
  individualStorage: buildRuKkHreflang('/individual-storage', '/kk/individual-storage'),
  cloudStorage: buildRuKkHreflang('/cloud-storage', '/kk/cloud-storage'),
  storageRoom: buildRuKkHreflang('/storage-room', '/kk/storage-room'),
  moving: buildRuKkHreflang('/moving', '/kk/moving'),
};

export function buildSelfStorageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SelfStorage',
    name: 'Extra Space',
    url: `${SITE_ORIGIN}/`,
    telephone: '+7 778 391 1425',
    sameAs: SAME_AS,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'проспект Серкебаева, 146',
      addressLocality: 'Алматы',
      postalCode: '050060',
      addressCountry: 'KZ',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 43.201302,
      longitude: 76.900575,
    },
    openingHours: 'Mo-Su 00:00-23:59',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '00:00',
      closes: '23:59',
    },
    priceRange: 'от 18 000 ₸/мес',
  };
}

export function buildBreadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * FAQPage schema. Pass [{ q, a }] or [{ question, answer }].
 */
export function buildFaqPageJsonLd(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q || item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a || item.answer,
      },
    })),
  };
}

/** About-page FAQ for schema + accordion UI (SEO 14.12.2026). */
export const ABOUT_FAQ_ITEMS = [
  {
    q: 'Есть ли охрана и видеонаблюдение?',
    a: 'Да: круглосуточная охрана и видеонаблюдение на территории склада Extra Space.',
  },
  {
    q: 'Есть ли страхование?',
    a: 'Нет. Страхование вещей договором не предусмотрено. Ответственность склада описана в разделе 10 публичной оферты.',
  },
  {
    q: 'Сколько стоит аренда склада для хранения вещей?',
    a: 'Бокс 3 м² — 24 000 ₸ в месяц на нижнем ярусе и 18 000 ₸ на верхнем; 6 м² — 48 000 и 36 000 ₸; 7 м² — 56 000 и 42 000 ₸. Облачное хранение — от 10 000 ₸ за м³ в месяц, камера хранения — 4 000 ₸ в сутки за 1 м².',
  },
  {
    q: 'Где находится склад?',
    a: 'ЖК «Комфорт Сити», проспект Серкебаева, 146, Алматы, Бостандыкский район. Склад один, работает круглосуточно.',
  },
  {
    q: 'На какой срок можно арендовать бокс?',
    a: 'От 1 месяца, договор — до 12 месяцев. При разовой оплате за полгода — скидка 10%, за год — 15%.',
  },
  {
    q: 'Можно арендовать склад для бизнеса?',
    a: 'Да: боксы 3, 6 и 7 м² и облачное хранение за м³ подходят для небольших запасов товара. Для юрлиц — безналичная оплата по договору и закрывающие документы для ТОО и ИП.',
  },
  {
    q: 'Есть ли доставка вещей?',
    a: 'Да, есть платная доставка. Стоимость и условия уточняйте у менеджера по телефону или в WhatsApp +7 778 391 1425. Можно привезти вещи и самим.',
  },
];
