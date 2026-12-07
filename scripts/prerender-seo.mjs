/**
 * Post-build SEO prerender for SPA (ТЗ §1.1).
 * Статические HTML для всех адресов sitemap: полный видимый текст, цены, FAQ,
 * JSON-LD FAQPage + SelfStorage — без выполнения JavaScript.
 *
 * Хостинг должен отдавать готовые файлы (Vercel: dist/<path>/index.html).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { PAGE_BODIES } from './prerender-bodies.mjs';
import { SAME_AS } from '../src/shared/seo/siteContent.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, '..', 'dist');
const ORIGIN = 'https://extraspace.kz';

const ROUTES = [
  {
    path: '/',
    file: 'index.html',
    title: 'Аренда боксов для хранения вещей в Алматы — Extra Space',
    description:
      'Аренда боксов 3, 6 и 7 м², облачное хранение и камера хранения в Алматы. Склад в ЖК «Комфорт Сити» на Серкебаева, 146, работает круглосуточно. Бронирование онлайн.',
    hreflang: { 'ru-KZ': '/', 'kk-KZ': '/kk', 'x-default': '/' },
  },
  {
    path: '/individual-storage',
    file: 'individual-storage/index.html',
    title: 'Аренда бокса в Алматы — индивидуальное хранение · Extra Space',
    description:
      'Личный бокс 3, 6 или 7 м² с охраной. Доступ 24/7 только у вас. Для дома и бизнеса, от 1 месяца. Цены и бронь онлайн.',
    hreflang: {
      'ru-KZ': '/individual-storage',
      'kk-KZ': '/kk/individual-storage',
      'x-default': '/individual-storage',
    },
  },
  {
    path: '/cloud-storage',
    file: 'cloud-storage/index.html',
    title: 'Облачное хранение вещей в Алматы — оплата за м³ · Extra Space',
    description:
      'Храним вещи без аренды отдельного бокса. Платите за объём: от 10 000 ₸ за 1 м³ в месяц, чем больше объём — тем дешевле. Минимальный объём — 1 м³.',
    hreflang: {
      'ru-KZ': '/cloud-storage',
      'kk-KZ': '/kk/cloud-storage',
      'x-default': '/cloud-storage',
    },
  },
  {
    path: '/storage-room',
    file: 'storage-room/index.html',
    title: 'Камера хранения в Алматы — от 1 дня · Extra Space',
    description:
      'Краткосрочное хранение чемоданов, сумок и коробок: от 1 дня до 2 недель. 4 000 ₸ в сутки за 1 м². Склад в ЖК «Комфорт Сити», бронь онлайн.',
    hreflang: {
      'ru-KZ': '/storage-room',
      'kk-KZ': '/kk/storage-room',
      'x-default': '/storage-room',
    },
  },
  {
    path: '/about-warehouse-rental',
    file: 'about-warehouse-rental/index.html',
    title: 'Склад индивидуального хранения в Алматы — о компании',
    description:
      'Охрана, видеонаблюдение и доступ 24/7 на складе Extra Space в ЖК «Комфорт Сити», Алматы.',
  },
  {
    path: '/arenda-kladovki',
    file: 'arenda-kladovki/index.html',
    title: 'Аренда кладовки в Алматы — боксы для хранения · Extra Space',
    description:
      'Аренда кладовки и мини-склада в Алматы: боксы 3, 6 и 7 м², охрана, доступ 24/7. Склад в ЖК «Комфорт Сити», проспект Серкебаева, 146. Бронь онлайн от 1 месяца.',
  },
  {
    path: '/hranenie-shin',
    file: 'hranenie-shin/index.html',
    title: 'Хранение шин в Алматы — сезонное хранение колёс · Extra Space',
    description:
      'Сезонное хранение шин и колёс в Алматы: охрана, можно с дисками. Облачное хранение или бокс. Привозите комплект на склад. От 1 месяца.',
  },
  {
    path: '/hranenie-mebeli',
    file: 'hranenie-mebeli/index.html',
    title: 'Хранение мебели в Алматы — бокс или облако · Extra Space',
    description:
      'Хранение мебели в Алматы на время ремонта или переезда: охрана, бокс с доступом 24/7 или облачное хранение за м³.',
  },
  {
    path: '/hranenie-pri-pereezde',
    file: 'hranenie-pri-pereezde/index.html',
    title: 'Хранение вещей при переезде в Алматы · Extra Space',
    description:
      'Храните вещи между старой и новой квартирой: бокс 3, 6 или 7 м² или облачное хранение за м³.',
  },
  {
    path: '/hranenie-dlya-biznesa',
    file: 'hranenie-dlya-biznesa/index.html',
    title: 'Хранение для бизнеса в Алматы — склад, договор, безнал · Extra Space',
    description:
      'Хранение товаров, архивов и оборудования для бизнеса в Алматы. Договор, безнал. Боксы и облачное хранение.',
  },
  {
    path: '/blog',
    file: 'blog/index.html',
    title: 'Блог Extra Space — хранение вещей в Алматы',
    description:
      'Советы по аренде бокса, хранению шин и мебели, переезду и складу для бизнеса в Алматы.',
  },
  {
    path: '/katalogi',
    file: 'katalogi/index.html',
    title: 'Где найти Extra Space — каталоги и карты Алматы',
    description:
      'Склад Extra Space в ЖК «Комфорт Сити» в Алматы на картах и в справочниках.',
  },
  {
    path: '/kk',
    file: 'kk/index.html',
    title: 'Алматыда заттарды сақтау қорабын жалға алу — Extra Space',
    description:
      'Алматыдағы жеке қораптар, бұлтты сақтау және сақтау камерасы. Күзет, тәулік бойы қолжетімділік.',
    hreflang: { 'ru-KZ': '/', 'kk-KZ': '/kk', 'x-default': '/' },
  },
  {
    path: '/kk/individual-storage',
    file: 'kk/individual-storage/index.html',
    title: 'Алматыда қорапты жалға алу — жеке сақтау · Extra Space',
    description:
      'Күзеті бар жеке қорап. Тек сізде тәулік бойы қолжетімділік. 1 айдан бастап.',
    hreflang: {
      'ru-KZ': '/individual-storage',
      'kk-KZ': '/kk/individual-storage',
      'x-default': '/individual-storage',
    },
  },
  {
    path: '/kk/cloud-storage',
    file: 'kk/cloud-storage/index.html',
    title: 'Алматыда бұлтты сақтау — Extra Space',
    description:
      'Қоймада сақтаймыз, сұраныс бойынша қайтарамыз. Көлем бойынша төлем, 1 айдан бастап.',
    hreflang: {
      'ru-KZ': '/cloud-storage',
      'kk-KZ': '/kk/cloud-storage',
      'x-default': '/cloud-storage',
    },
  },
  {
    path: '/kk/storage-room',
    file: 'kk/storage-room/index.html',
    title: 'Алматыда сақтау камерасы — 1 күннен · Extra Space',
    description:
      'Чемодан, сөмке және қораптарды қысқа мерзімге сақтау: 1 күннен 2 аптаға дейін.',
    hreflang: {
      'ru-KZ': '/storage-room',
      'kk-KZ': '/kk/storage-room',
      'x-default': '/storage-room',
    },
  },
  {
    path: '/public-offer',
    file: 'public-offer/index.html',
    title: 'Публичная оферта · Extra Space',
    description:
      'Условия хранения вещей в Extra Space: договор, оплата, сроки и ответственность сторон. ТОО «Valar Group».',
  },
  {
    path: '/privacy-policy',
    file: 'privacy-policy/index.html',
    title: 'Политика конфиденциальности · Extra Space',
    description:
      'Как ТОО «Valar Group» (Extra Space) собирает, хранит и защищает персональные данные клиентов.',
  },
  {
    path: '/online-payment',
    file: 'online-payment/index.html',
    title: 'Оплата и возврат · Extra Space',
    description:
      'Как оплатить хранение в Extra Space онлайн и как вернуть деньги. Реквизиты ТОО «Valar Group».',
  },
  {
    path: '/blog/kak-vybrat-boks-dlya-hraneniya',
    file: 'blog/kak-vybrat-boks-dlya-hraneniya/index.html',
    title: 'Как выбрать бокс для хранения — гид Extra Space',
    description:
      'Размер бокса, срок аренды, индивидуальное или облачное хранение: краткий гид, как подобрать склад Extra Space в Алматы.',
  },
  {
    path: '/blog/hranenie-shin-na-sezon',
    file: 'blog/hranenie-shin-na-sezon/index.html',
    title: 'Хранение шин на сезон в Алматы — советы Extra Space',
    description:
      'Куда убрать зимнюю или летнюю резину: условия хранения, шины с дисками, облачное хранение или бокс на складе Extra Space.',
  },
  {
    path: '/blog/hranenie-mebeli-pri-remonte',
    file: 'blog/hranenie-mebeli-pri-remonte/index.html',
    title: 'Хранение мебели при ремонте в Алматы — Extra Space',
    description:
      'Куда деть диван и шкаф на время ремонта: бокс или облачное хранение на складе Extra Space в Алматы.',
  },
  {
    path: '/blog/pereezd-i-vremennoe-hranenie',
    file: 'blog/pereezd-i-vremennoe-hranenie/index.html',
    title: 'Переезд + временное хранение в Алматы — Extra Space',
    description:
      'Хранение между квартирами, ожидание ключей и переезд без хаоса.',
  },
  {
    path: '/blog/sklad-dlya-biznesa-i-marketplace',
    file: 'blog/sklad-dlya-biznesa-i-marketplace/index.html',
    title: 'Склад для бизнеса в Алматы — Extra Space',
    description:
      'Ответственное хранение для ИП и ТОО: договор, безнал, архивы, сток маркетплейса на складе Extra Space.',
  },
  {
    path: '/blog/kamera-hraneniya-na-korotkiy-srok',
    file: 'blog/kamera-hraneniya-na-korotkiy-srok/index.html',
    title: 'Камера хранения в Алматы от 1 дня — Extra Space',
    description:
      'Куда сдать чемодан или коробки на несколько дней: камера хранения Extra Space от 1 дня до 2 недель.',
  },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function canonicalFor(path) {
  if (!path || path === '/') return `${ORIGIN}/`;
  return `${ORIGIN}${path}`;
}

function buildFaqJsonLd(items = []) {
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

function buildSelfStorageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SelfStorage',
    name: 'Extra Space',
    url: `${ORIGIN}/`,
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

function injectSeo(html, route) {
  const canonical = canonicalFor(route.path);
  const body = PAGE_BODIES[route.path] || {
    bodyHtml: `<h1>${escapeHtml(route.title)}</h1><p>${escapeHtml(route.description)}</p>`,
    faq: [],
  };
  let out = html;

  out = out.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  if (/<meta\s+name=["']description["']/i.test(out)) {
    out = out.replace(
      /<meta\s+name=["']description["'][^>]*>/i,
      `<meta name="description" content="${escapeHtml(route.description)}" />`,
    );
  } else {
    out = out.replace(
      /<\/title>/i,
      `</title>\n  <meta name="description" content="${escapeHtml(route.description)}" />`,
    );
  }

  if (/<link\s+rel=["']canonical["']/i.test(out)) {
    out = out.replace(
      /<link\s+rel=["']canonical["'][^>]*>/i,
      `<link rel="canonical" href="${canonical}" />`,
    );
  } else {
    out = out.replace(
      /<meta name="description"[^>]*>/i,
      (m) => `${m}\n  <link rel="canonical" href="${canonical}" />`,
    );
  }

  if (route.hreflang) {
    const links = Object.entries(route.hreflang)
      .map(
        ([lang, path]) =>
          `<link rel="alternate" hreflang="${lang}" href="${canonicalFor(path)}" />`,
      )
      .join('\n  ');
    out = out.replace(
      /<link\s+rel=["']canonical["'][^>]*>/i,
      (m) => `${m}\n  ${links}`,
    );
  }

  out = out.replace(
    /<meta\s+property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${canonical}" />`,
  );
  out = out.replace(
    /<meta\s+property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
  );
  out = out.replace(
    /<meta\s+property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:url["'][^>]*>/i,
    `<meta name="twitter:url" content="${canonical}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
  );
  out = out.replace(
    /<meta\s+name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`,
  );

  // SelfStorage sameAs (Яндекс + Instagram + 2ГИС) в статическом HTML
  const selfStorageLd = JSON.stringify(buildSelfStorageJsonLd());
  if (/<script type="application\/ld\+json">[\s\S]*?"@type":\s*"SelfStorage"[\s\S]*?<\/script>/i.test(out)) {
    out = out.replace(
      /<script type="application\/ld\+json">[\s\S]*?"@type":\s*"SelfStorage"[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">\n${selfStorageLd}\n  </script>`,
    );
  } else {
    out = out.replace('</head>', `  <script type="application/ld+json">${selfStorageLd}</script>\n</head>`);
  }

  const faqLd = buildFaqJsonLd(body.faq || []);
  if (faqLd) {
    out = out.replace(
      '</head>',
      `  <script type="application/ld+json" id="prerender-faq-jsonld">${JSON.stringify(faqLd)}</script>\n</head>`,
    );
  }

  // Полный текст в HTML ответа сервера (не hidden): боты видят без JS.
  // Для людей блок скрывается, когда #root уже отрисован React.
  const seoBlock = `
    <main id="seo-prerender" data-seo-prerender="true" style="max-width:720px;margin:0 auto;padding:1.5rem 1rem;font-family:system-ui,sans-serif;color:#202422;line-height:1.55">
      ${body.bodyHtml}
      <p><a href="${ORIGIN}/">Extra Space — хранение вещей в Алматы</a></p>
    </main>
    <style>
      /* После гидрации React #root не пустой — прячем SEO-блок от пользователя */
      #root:not(:empty) ~ #seo-prerender,
      #root:not(:empty) + #seo-prerender { display: none !important; }
      body:has(#root:not(:empty)) #seo-prerender { display: none !important; }
    </style>`;

  if (out.includes('<div id="root"></div>')) {
    out = out.replace(
      '<div id="root"></div>',
      `<div id="root"></div>\n${seoBlock}`,
    );
  } else {
    out = out.replace('</body>', `${seoBlock}\n</body>`);
  }

  return out;
}

function main() {
  const templatePath = join(DIST, 'index.html');
  if (!existsSync(templatePath)) {
    console.error('prerender-seo: dist/index.html not found. Run vite build first.');
    process.exit(1);
  }

  const template = readFileSync(templatePath, 'utf8');
  const missingBodies = [];

  for (const route of ROUTES) {
    if (!PAGE_BODIES[route.path]) missingBodies.push(route.path);
    const target = join(DIST, route.file);
    mkdirSync(dirname(target), { recursive: true });
    const html = injectSeo(template, route);
    writeFileSync(target, html, 'utf8');
    const chars = (PAGE_BODIES[route.path]?.bodyHtml || '').replace(/<[^>]+>/g, '').length;
    console.log(`✓ prerender ${route.path} → ${route.file} (~${chars} chars text)`);
  }

  if (missingBodies.length) {
    console.warn('⚠ missing PAGE_BODIES for:', missingBodies.join(', '));
  }

  const notFound = injectSeo(template, {
    path: '/404',
    title: 'Страница не найдена — Extra Space',
    description: 'Запрашиваемая страница не существует или была перемещена.',
  });
  const notFoundWithRobots = notFound.includes('name="robots"')
    ? notFound.replace(
        /<meta\s+name=["']robots["'][^>]*>/i,
        '<meta name="robots" content="noindex, follow" />',
      )
    : notFound.replace(
        /<meta name="description"[^>]*>/i,
        (m) => `${m}\n  <meta name="robots" content="noindex, follow" />`,
      );
  writeFileSync(join(DIST, '404.html'), notFoundWithRobots, 'utf8');
  console.log('✓ prerender /404 → 404.html');
}

main();
