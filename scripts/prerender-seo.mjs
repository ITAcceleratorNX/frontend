/**
 * Post-build SEO prerender for SPA.
 * Copies dist/index.html into route folders and injects title/description/canonical/H1/JSON-LD
 * so crawlers see content without executing JavaScript.
 *
 * Hosting must prefer static files over SPA rewrite (Netlify/Render do this when files exist).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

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
    h1: 'Аренда боксов и хранение вещей в Алматы',
    text: 'Аренда индивидуальных боксов, облачное хранение и камера хранения в Алматы. Extra Space — склад с охраной, доступ 24/7.',
    hreflang: { 'ru-KZ': '/', 'kk-KZ': '/kk', 'x-default': '/' },
  },
  {
    path: '/individual-storage',
    file: 'individual-storage/index.html',
    title: 'Аренда бокса в Алматы — индивидуальное хранение · Extra Space',
    description:
      'Личный бокс 3, 6 или 7 м² с охраной. Доступ 24/7 только у вас. Для дома и бизнеса, от 1 месяца. Цены и бронь онлайн.',
    h1: 'Аренда бокса — индивидуальное хранение в Алматы',
    text: 'Личный бокс 3, 6 или 7 м² с охраной. Доступ 24/7 только у вас. От 1 месяца, бронь онлайн.',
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
    h1: 'Облачное хранение вещей в Алматы',
    text: 'Храним вещи без отдельного бокса. Платите за объём — от 10 000 ₸ за 1 м³ в месяц. Минимальный объём — 1 м³. От 2 м³ — 8 000 ₸, от 3 м³ — 6 000 ₸, от 5 м³ — 5 000 ₸, от 15 м³ — 4 000 ₸. Привозите вещи сами. Перевозку мы не делаем: по запросу дадим контакты грузчиков. FAQ: Как забрать вещи обратно? — Вещи можно забрать на складе.',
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
    h1: 'Камера хранения в Алматы — от 1 дня',
    text: 'Краткосрочное хранение чемоданов, сумок и коробок. От 1 дня до 2 недель, бронь онлайн.',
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
    h1: 'Склад индивидуального хранения Extra Space в Алматы',
    text: 'Охрана, видеонаблюдение и доступ 24/7 на складе Extra Space в ЖК «Комфорт Сити», Алматы.',
  },
  {
    path: '/arenda-kladovki',
    file: 'arenda-kladovki/index.html',
    title: 'Аренда кладовки в Алматы — боксы для хранения · Extra Space',
    description:
      'Аренда кладовки и мини-склада в Алматы: боксы 3, 6 и 7 м², охрана, доступ 24/7. Склад в ЖК «Комфорт Сити», проспект Серкебаева, 146. Бронь онлайн от 1 месяца.',
    h1: 'Аренда кладовки в Алматы',
    text: 'Личная кладовка на складе Extra Space — охрана, доступ 24/7, бронь онлайн.',
  },
  {
    path: '/hranenie-shin',
    file: 'hranenie-shin/index.html',
    title: 'Хранение шин в Алматы — сезонное хранение колёс · Extra Space',
    description:
      'Сезонное хранение шин и колёс в Алматы: охрана, можно с дисками. Облачное хранение или бокс. Привозите комплект на склад. От 1 месяца.',
    h1: 'Хранение шин в Алматы',
    text: 'Сезонное хранение шин на складе — с дисками или без, в облачном формате или в боксе.',
  },
  {
    path: '/hranenie-mebeli',
    file: 'hranenie-mebeli/index.html',
    title: 'Хранение мебели в Алматы — бокс или облако · Extra Space',
    description:
      'Хранение мебели в Алматы на время ремонта или переезда: охрана, бокс с доступом 24/7 или облачное хранение за м³.',
    h1: 'Хранение мебели в Алматы',
    text: 'Хранение мебели на складе Extra Space — в боксе или в облачном формате.',
  },
  {
    path: '/hranenie-pri-pereezde',
    file: 'hranenie-pri-pereezde/index.html',
    title: 'Хранение вещей при переезде в Алматы · Extra Space',
    description:
      'Храните вещи между старой и новой квартирой: бокс 3, 6 или 7 м² или облачное хранение за м³. Перевозку не делаем — дадим контакты грузчиков.',
    h1: 'Хранение вещей при переезде',
    text: 'Временное хранение вещей при переезде в Алматы — бокс или облако на складе Extra Space.',
  },
  {
    path: '/hranenie-dlya-biznesa',
    file: 'hranenie-dlya-biznesa/index.html',
    title: 'Хранение для бизнеса в Алматы — склад, договор, безнал · Extra Space',
    description:
      'Ответственное хранение товаров, архивов и оборудования для бизнеса в Алматы. Договор, безнал, акты. Боксы и облачное хранение.',
    h1: 'Хранение для бизнеса в Алматы',
    text: 'Ответственное хранение для бизнеса: договор, безнал, склад Extra Space в Алматы.',
  },
  {
    path: '/blog',
    file: 'blog/index.html',
    title: 'Блог Extra Space — хранение вещей в Алматы',
    description:
      'Советы по аренде бокса, хранению шин и мебели, переезду и складу для бизнеса в Алматы.',
    h1: 'Блог Extra Space',
    text: 'Практические материалы про хранение вещей, переезд и аренду бокса в Алматы.',
  },
  {
    path: '/katalogi',
    file: 'katalogi/index.html',
    title: 'Где найти Extra Space — каталоги и карты Алматы',
    description:
      'Склад Extra Space в ЖК «Комфорт Сити» в Алматы на картах и в справочниках.',
    h1: 'Где нас найти',
    text: 'Склад Extra Space в ЖК «Комфорт Сити» в Алматы — карта и контакты в 2ГИС.',
  },
  {
    path: '/kk',
    file: 'kk/index.html',
    title: 'Алматыда заттарды сақтау қорабын жалға алу — Extra Space',
    description:
      'Алматыдағы жеке қораптар, бұлтты сақтау және сақтау камерасы. Күзет, тәулік бойы қолжетімділік.',
    h1: 'Алматыда заттарды сақтау қорабын жалға алу',
    text: 'Жеке қорап, бұлтты сақтау немесе қысқа мерзімді камера — Extra Space қоймасында.',
    hreflang: { 'ru-KZ': '/', 'kk-KZ': '/kk', 'x-default': '/' },
  },
  {
    path: '/kk/individual-storage',
    file: 'kk/individual-storage/index.html',
    title: 'Алматыда қорапты жалға алу — жеке сақтау · Extra Space',
    description:
      'Күзеті бар жеке қорап. Тек сізде тәулік бойы қолжетімділік. 1 айдан бастап.',
    h1: 'Алматыда жеке сақтау қорабы',
    text: 'Өз кілтіңіз, тәулік бойы қолжетімділік.',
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
    h1: 'Бұлтты сақтау',
    text: 'Заттарды қоймада сақтаймыз, сұраныс бойынша қайтарамыз.',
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
    h1: 'Алматыда сақтау камерасы',
    text: 'Қысқа мерзім: 1 күннен 2 аптаға дейін. Чемодан мен қораптарға ыңғайлы.',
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
    h1: 'Публичная оферта',
    text: 'Условия хранения вещей в Extra Space. ТОО «Valar Group».',
  },
  {
    path: '/privacy-policy',
    file: 'privacy-policy/index.html',
    title: 'Политика конфиденциальности · Extra Space',
    description:
      'Как ТОО «Valar Group» (Extra Space) собирает, хранит и защищает персональные данные клиентов.',
    h1: 'Политика конфиденциальности',
    text: 'Защита персональных данных клиентов Extra Space. Файлы cookie — только после согласия.',
  },
  {
    path: '/online-payment',
    file: 'online-payment/index.html',
    title: 'Оплата и возврат · Extra Space',
    description:
      'Как оплатить хранение в Extra Space онлайн и как вернуть деньги. Реквизиты ТОО «Valar Group».',
    h1: 'Информация об онлайн-оплате',
    text: 'Безопасная онлайн-оплата и возврат. Реквизиты ТОО «Valar Group».',
  },
  {
    path: '/blog/kak-vybrat-boks-dlya-hraneniya',
    file: 'blog/kak-vybrat-boks-dlya-hraneniya/index.html',
    title: 'Как выбрать бокс для хранения — гид Extra Space',
    description:
      'Размер бокса, срок аренды, индивидуальное или облачное хранение: краткий гид, как подобрать склад Extra Space в Алматы.',
    h1: 'Как выбрать бокс для хранения вещей в Алматы',
    text: 'Боксы 3, 6 и 7 м²: что учесть при аренде кладовки и когда лучше облачное хранение.',
  },
  {
    path: '/blog/hranenie-shin-na-sezon',
    file: 'blog/hranenie-shin-na-sezon/index.html',
    title: 'Хранение шин на сезон в Алматы — советы Extra Space',
    description:
      'Куда убрать зимнюю или летнюю резину: условия хранения, шины с дисками, облачное хранение или бокс на складе Extra Space.',
    h1: 'Хранение шин на сезон: где держать комплект в Алматы',
    text: 'Резину лучше хранить без солнца и резких перепадов температуры — на складе.',
  },
  {
    path: '/blog/hranenie-mebeli-pri-remonte',
    file: 'blog/hranenie-mebeli-pri-remonte/index.html',
    title: 'Хранение мебели при ремонте в Алматы — Extra Space',
    description:
      'Куда деть диван и шкаф на время ремонта: бокс или облачное хранение на складе Extra Space в Алматы.',
    h1: 'Хранение мебели на время ремонта',
    text: 'Ремонт без мебели в центре комнаты: разместим вещи на складе.',
  },
  {
    path: '/blog/pereezd-i-vremennoe-hranenie',
    file: 'blog/pereezd-i-vremennoe-hranenie/index.html',
    title: 'Переезд + временное хранение в Алматы — Extra Space',
    description:
      'Хранение между квартирами, ожидание ключей и переезд без хаоса.',
    h1: 'Переезд и временное хранение вещей',
    text: 'Между старой и новой квартирой вещи могут подождать на складе.',
  },
  {
    path: '/blog/sklad-dlya-biznesa-i-marketplace',
    file: 'blog/sklad-dlya-biznesa-i-marketplace/index.html',
    title: 'Склад для бизнеса в Алматы — Extra Space',
    description:
      'Ответственное хранение для ИП и ТОО: договор, безнал, архивы, сток маркетплейса на складе Extra Space.',
    h1: 'Склад для бизнеса и товарных остатков',
    text: 'Бокс или облачное хранение под товар и архивы для малого бизнеса.',
  },
  {
    path: '/blog/kamera-hraneniya-na-korotkiy-srok',
    file: 'blog/kamera-hraneniya-na-korotkiy-srok/index.html',
    title: 'Камера хранения в Алматы от 1 дня — Extra Space',
    description:
      'Куда сдать чемодан или коробки на несколько дней: камера хранения Extra Space от 1 дня до 2 недель.',
    h1: 'Камера хранения на короткий срок',
    text: 'Командировка, пересадка, короткий ремонт — хранение посуточно без долгого договора.',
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

function injectSeo(html, route) {
  const canonical = canonicalFor(route.path);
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

  const seoBlock = `
    <noscript>
      <div id="seo-prerender" style="max-width:720px;margin:2rem auto;padding:1rem;font-family:system-ui,sans-serif;color:#202422">
        <h1>${escapeHtml(route.h1)}</h1>
        <p>${escapeHtml(route.text)}</p>
        <p><a href="${ORIGIN}/">Extra Space — хранение вещей в Алматы</a></p>
      </div>
    </noscript>
    <div id="seo-prerender-bot" hidden>
      <h1>${escapeHtml(route.h1)}</h1>
      <p>${escapeHtml(route.text)}</p>
    </div>`;

  if (out.includes('<div id="root"></div>')) {
    out = out.replace('<div id="root"></div>', `${seoBlock}\n    <div id="root"></div>`);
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

  for (const route of ROUTES) {
    const target = join(DIST, route.file);
    mkdirSync(dirname(target), { recursive: true });
    const html = injectSeo(template, route);
    writeFileSync(target, html, 'utf8');
    console.log(`✓ prerender ${route.path} → ${route.file}`);
  }

  // Static 404 for Netlify/Render (HTTP 404 status via _redirects / routes)
  const notFound = injectSeo(template, {
    path: '/404',
    title: 'Страница не найдена — Extra Space',
    description: 'Запрашиваемая страница не существует или была перемещена.',
    h1: 'Страница не найдена',
    text: 'Такой страницы нет или она была перемещена. Вернитесь на главную extraspace.kz.',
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
