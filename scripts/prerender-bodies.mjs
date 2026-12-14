/**
 * Полные HTML-тела страниц для пререндера (видимый текст без JS).
 * Источник фактов: src/shared/seo/siteContent.js + тексты ТЗ 07.12.
 */
import {
  BOX_PRICE_ROWS,
  BOX_PRICE_NOTE,
  HOME_PRICE_SUMMARY,
  HOME_FAQ,
  CLOUD_PRICE_TIERS,
  CLOUD_PRICE_EXAMPLE,
  CLOUD_WAREHOUSE_NOTE,
  SERVICE_FACTS_BLOCK,
  INDIVIDUAL_FAQ_EXTRA,
  CLOUD_FAQ_EXTRA,
  CLOUD_PICKUP_FAQ,
  STORAGE_ROOM_FAQ_EXTRA,
  KLADOVKA_FAQ_EXTRA,
  SHINY_FAQ_EXTRA,
  MEBEL_FAQ_EXTRA,
  PEREEZD_FAQ_EXTRA,
  BIZNES_FAQ_EXTRA,
  MEBEL_PRICE_LINE,
  SHINY_PRICE_EXAMPLE,
} from '../src/shared/seo/siteContent.js';
import {
  OFFER_TITLE,
  OFFER_SUBTITLE,
  OFFER_SECTIONS,
} from '../src/pages/public-offer/offerContent.js';
import { BLOG_POSTS } from '../src/pages/blog/posts.js';
import { ABOUT_FAQ_ITEMS } from '../src/shared/seo/pageMeta.js';

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function offerHtml() {
  const sections = OFFER_SECTIONS.map((section) => {
    const blocks = (section.blocks || [])
      .map((block) => {
        if (block.type === 'ul' && Array.isArray(block.items)) {
          return `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
        }
        return `<p>${esc(block.text || '')}</p>`;
      })
      .join('\n');
    return `
      <section>
        <h2>${esc(section.num)}. ${esc(section.title)}</h2>
        ${blocks}
      </section>`;
  }).join('\n');

  const toc = `
    <nav aria-label="Оглавление оферты">
      <h2>Оглавление</h2>
      <ol>
        ${OFFER_SECTIONS.map(
          (s) => `<li>${esc(s.num)}. ${esc(s.title)}</li>`,
        ).join('')}
      </ol>
    </nav>`;

  return `
    <h1>${esc(OFFER_TITLE)}</h1>
    <p>${esc(OFFER_SUBTITLE)}</p>
    ${toc}
    ${sections}
  `;
}

function blogBlocksHtml(post) {
  if (post.blocks?.length) {
    return post.blocks
      .map((block) => {
        if (block.type === 'h2') return `<h2>${esc(block.text)}</h2>`;
        if (block.type === 'ul' && block.items?.length) {
          return `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
        }
        if (block.type === 'ol' && block.items?.length) {
          return `<ol>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ol>`;
        }
        return `<p>${esc(block.text || '')}</p>`;
      })
      .join('\n');
  }
  return (post.content || []).map((p) => `<p>${esc(p)}</p>`).join('\n');
}

function blogLinksHtml(post) {
  if (!post.links?.length) return '';
  return `
    <nav aria-label="Связанные страницы">
      <h2>Полезные ссылки</h2>
      <ul>
        ${post.links.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}
      </ul>
    </nav>`;
}

function blogPostHtml(slug) {
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return `<h1>Блог</h1>`;
  return `
    <h1>${esc(post.title)}</h1>
    <p><time datetime="${esc(post.date)}">${esc(post.date)}</time></p>
    ${blogBlocksHtml(post)}
    ${blogLinksHtml(post)}
    ${faqHtml(post.faq)}
    ${factsHtml()}
  `;
}

function faqHtml(items) {
  if (!items?.length) return '';
  return `
    <section>
      <h2>Частые вопросы</h2>
      ${items
        .map(
          (item) => `
      <h3>${esc(item.q)}</h3>
      <p>${esc(item.a)}</p>`,
        )
        .join('')}
    </section>`;
}

function boxPricesHtml() {
  return `
    <section>
      <h2>Цены на боксы</h2>
      <p>${esc(BOX_PRICE_NOTE)}</p>
      <table>
        <thead><tr><th>Размер</th><th>Нижний ярус</th><th>Верхний ярус</th></tr></thead>
        <tbody>
          ${BOX_PRICE_ROWS.map(
            (row) =>
              `<tr><td>${esc(row.size)}</td><td>${esc(row.lower)}</td><td>${esc(row.upper)}</td></tr>`,
          ).join('')}
        </tbody>
      </table>
    </section>`;
}

function cloudPricesHtml() {
  return `
    <section>
      <h2>Цены облачного хранения</h2>
      <p>${esc(CLOUD_PRICE_EXAMPLE)}</p>
      <table>
        <thead><tr><th>Объём</th><th>Цена</th></tr></thead>
        <tbody>
          ${CLOUD_PRICE_TIERS.map(
            (row) =>
              `<tr><td>${esc(row.volume)}</td><td>${esc(row.price)}</td></tr>`,
          ).join('')}
        </tbody>
      </table>
      <p>${esc(CLOUD_WAREHOUSE_NOTE)}</p>
    </section>`;
}

function factsHtml() {
  return `<p>${esc(SERVICE_FACTS_BLOCK)}</p>`;
}

const INDIVIDUAL_BASE_FAQ = [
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

const CLOUD_BASE_FAQ = [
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

const STORAGE_ROOM_BASE_FAQ = [
  {
    q: 'На какой срок можно оставить вещи?',
    a: 'От 1 дня до 2 недель. Для более долгого срока подойдут бокс или облачное хранение.',
  },
  {
    q: 'Что можно хранить в камере?',
    a: 'Чемоданы, сумки, коробки и небольшие вещи. Скоропорт и опасные вещества — нельзя.',
  },
];

/** path → { bodyHtml, faq } */
export const PAGE_BODIES = {
  '/': {
    faq: HOME_FAQ,
    bodyHtml: `
      <h1>Аренда боксов и хранение вещей в Алматы</h1>
      <p>Аренда индивидуальных боксов, облачное хранение и камера хранения в Алматы. Extra Space — склад с охраной, доступ 24/7. Склад в ${esc(
        'ЖК «Комфорт Сити», проспект Серкебаева, 146',
      )}.</p>
      <section>
        <h2>Цены на хранение вещей в Алматы</h2>
        <table>
          <thead><tr><th>Формат</th><th>Цена</th></tr></thead>
          <tbody>
            ${HOME_PRICE_SUMMARY.map(
              (row) =>
                `<tr><td><a href="${esc(row.href)}">${esc(row.format)}</a></td><td>${esc(row.price)}</td></tr>`,
            ).join('')}
          </tbody>
        </table>
        <p>Подробнее: <a href="/individual-storage">индивидуальное хранение</a>, <a href="/cloud-storage">облачное хранение</a>, <a href="/storage-room">камера хранения</a>.</p>
      </section>
      <section>
        <h2>Не нужен постоянный доступ к вещам</h2>
        <p>Подойдет облачное хранение — вещи размещаются на складе Extra Space без аренды отдельного бокса и выдаются по вашему запросу.</p>
      </section>
      ${boxPricesHtml()}
      ${cloudPricesHtml()}
      ${faqHtml(HOME_FAQ)}
      ${factsHtml()}
    `,
  },
  '/individual-storage': {
    faq: [...INDIVIDUAL_FAQ_EXTRA, ...INDIVIDUAL_BASE_FAQ],
    bodyHtml: `
      <h1>Аренда бокса — индивидуальное хранение в Алматы</h1>
      <p>Аренда бокса для хранения вещей в Алматы: личный бокс 3, 6 или 7 м² на складе в ЖК «Комфорт Сити», доступ 24/7. Для дома и бизнеса, от 1 месяца.</p>
      ${boxPricesHtml()}
      <section>
        <h2>Как работает</h2>
        <ol>
          <li>Бронируете онлайн — 5 минут, без визита.</li>
          <li>Подписываете договор по СМС.</li>
          <li>Оплачиваете онлайн.</li>
          <li>Заезжаете 24/7 — доступ только у вас.</li>
        </ol>
      </section>
      ${faqHtml([...INDIVIDUAL_FAQ_EXTRA, ...INDIVIDUAL_BASE_FAQ])}
      ${factsHtml()}
    `,
  },
  '/cloud-storage': {
    faq: [...CLOUD_FAQ_EXTRA, ...CLOUD_BASE_FAQ],
    bodyHtml: `
      <h1>Облачное хранение вещей в Алматы</h1>
      <p>Храним вещи без аренды отдельного бокса. Платите за объём: от 10 000 ₸ за 1 м³ в месяц, чем больше объём — тем дешевле. Минимальный объём — 1 м³.</p>
      ${cloudPricesHtml()}
      ${faqHtml([...CLOUD_FAQ_EXTRA, ...CLOUD_BASE_FAQ])}
      ${factsHtml()}
    `,
  },
  '/storage-room': {
    faq: [...STORAGE_ROOM_FAQ_EXTRA, ...STORAGE_ROOM_BASE_FAQ],
    bodyHtml: `
      <h1>Камера хранения в Алматы — от 1 дня</h1>
      <p>Камера хранения в городе, а не на вокзале или в аэропорту: склад в ЖК «Комфорт Сити», проспект Серкебаева, 146. Краткосрочное хранение чемоданов, сумок и коробок: от 1 дня до 2 недель. 4 000 ₸ в сутки за 1 м².</p>
      ${faqHtml([...STORAGE_ROOM_FAQ_EXTRA, ...STORAGE_ROOM_BASE_FAQ])}
      ${factsHtml()}
    `,
  },
  '/arenda-kladovki': {
    faq: [
      ...KLADOVKA_FAQ_EXTRA,
      {
        q: 'Чем кладовка отличается от бокса?',
        a: 'По сути это одно и то же: индивидуальное закрытое помещение на складе Extra Space. В разговорной речи часто говорят «кладовка», в договоре — бокс.',
      },
      { q: 'Какой минимальный срок?', a: 'От 1 месяца с возможностью продления онлайн.' },
    ],
    bodyHtml: `
      <h1>Аренда кладовки в Алматы</h1>
      <p>Аренда кладовки в Алматы без покупки: бокс 3, 6 или 7 м² на складе Extra Space, оплата помесячно, от 1 месяца.</p>
      ${boxPricesHtml()}
      ${faqHtml([
        ...KLADOVKA_FAQ_EXTRA,
        {
          q: 'Чем кладовка отличается от бокса?',
          a: 'По сути это одно и то же: индивидуальное закрытое помещение на складе Extra Space.',
        },
      ])}
      ${factsHtml()}
    `,
  },
  '/hranenie-shin': {
    faq: [
      ...SHINY_FAQ_EXTRA,
      { q: 'Можно хранить шины с дисками?', a: 'Да. Укажите это в заявке — мы учтём объём.' },
      {
        q: 'Сколько стоит хранение шин?',
        a: 'Отдельного тарифа нет. Шины храним в облачном формате по тарифам за м³ (от 10 000 ₸ за 1 м³ в месяц) или в боксе вместе с другими вещами.',
      },
      { q: 'На какой срок?', a: 'Обычно на сезон (от 1 месяца) с продлением.' },
    ],
    bodyHtml: `
      <h1>Хранение шин в Алматы</h1>
      <p>Сезонное хранение шин и колёс в Алматы: охрана, можно с дисками. Облачное хранение или бокс.</p>
      <p><strong>Безопасное хранение</strong> — склад под охраной, видеонаблюдение.</p>
      <p>${esc(SHINY_PRICE_EXAMPLE)}</p>
      ${faqHtml([
        ...SHINY_FAQ_EXTRA,
        {
          q: 'Сколько стоит хранение шин?',
          a: 'Отдельного тарифа нет. Шины храним в облачном формате по тарифам за м³ (от 10 000 ₸ за 1 м³ в месяц) или в боксе.',
        },
      ])}
      ${factsHtml()}
    `,
  },
  '/hranenie-mebeli': {
    faq: [
      ...MEBEL_FAQ_EXTRA,
      { q: 'Нужно ли разбирать мебель?', a: 'Крупную мебель лучше разобрать — так проще привезти и разместить на складе.' },
      {
        q: 'Есть ли страхование?',
        a: 'Нет. Страхование вещей договором не предусмотрено. Ответственность склада описана в разделе 10 публичной оферты.',
      },
    ],
    bodyHtml: `
      <h1>Хранение мебели в Алматы</h1>
      <p>Диваны, шкафы, техника — на время ремонта, аренды или переезда. Храним на складе — в боксе или в облачном формате.</p>
      <p>${esc(MEBEL_PRICE_LINE)}</p>
      ${boxPricesHtml()}
      ${faqHtml(MEBEL_FAQ_EXTRA)}
      ${factsHtml()}
    `,
  },
  '/hranenie-pri-pereezde': {
    faq: [
      ...PEREEZD_FAQ_EXTRA,
      { q: 'Можно только хранение без переезда?', a: 'Да, оформите бокс или облачное хранение.' },
      {
        q: 'Как быстро можно забрать вещи?',
        a: 'Из бокса — в любое время 24/7. Из облачного хранения — по договорённости после заявки.',
      },
    ],
    bodyHtml: `
      <h1>Хранение вещей при переезде</h1>
      <p>Храните вещи между старой и новой квартирой: бокс от 1 месяца или облачное хранение с оплатой за объём.</p>
      <p><strong>Гибкий срок:</strong> бокс и облачное хранение — от 1 месяца, продлеваете онлайн. На несколько дней — камера хранения.</p>
      ${faqHtml(PEREEZD_FAQ_EXTRA)}
      ${factsHtml()}
    `,
  },
  '/hranenie-dlya-biznesa': {
    faq: [
      ...BIZNES_FAQ_EXTRA,
      { q: 'Работаете с ТОО и ИП?', a: 'Да. Оформляем договор и закрывающие документы.' },
      {
        q: 'Можно ли хранить товар для маркетплейса?',
        a: 'Да, если товар не относится к запрещённым категориям. Уточняйте объём и оборачиваемость при заявке.',
      },
    ],
    bodyHtml: `
      <h1>Хранение для бизнеса в Алматы</h1>
      <p>Для бизнеса: боксы 3, 6 и 7 м² и облачное хранение за м³ для небольших запасов товара; договор и закрывающие документы для ТОО и ИП.</p>
      ${faqHtml(BIZNES_FAQ_EXTRA)}
      ${factsHtml()}
    `,
  },
  '/about-warehouse-rental': {
    faq: ABOUT_FAQ_ITEMS,
    bodyHtml: `
      <h1>Аренда склада для хранения вещей в Алматы</h1>
      <p>Когда дома или в офисе заканчивается место, удобнее не складировать вещи на балконе, а арендовать склад для хранения вещей. Extra Space — современный склад индивидуального хранения в Алматы: охрана, видеонаблюдение и доступ к боксу 24/7.</p>
      <p>Склад один — в ЖК «Комфорт Сити», проспект Серкебаева, 146, Бостандыкский район. Подходит частным клиентам и малому бизнесу.</p>
      <h2>Форматы хранения</h2>
      <ul>
        <li>Индивидуальный бокс 3, 6 или 7 м² — доступ 24/7</li>
        <li>Облачное хранение — от 10 000 ₸ за 1 м³ в месяц</li>
        <li>Камера хранения — 4 000 ₸ в сутки за 1 м²</li>
      </ul>
      <h2>Цены на аренду склада</h2>
      <ul>
        <li>Бокс 3 м² — 24 000 ₸/мес (нижний ярус), 18 000 ₸/мес (верхний)</li>
        <li>Бокс 6 м² — 48 000 ₸/мес (нижний), 36 000 ₸/мес (верхний)</li>
        <li>Бокс 7 м² — 56 000 ₸/мес (нижний), 42 000 ₸/мес (верхний)</li>
        <li>Облачное хранение — от 10 000 ₸ за 1 м³ в месяц</li>
        <li>Камера хранения — 4 000 ₸ в сутки за 1 м²</li>
      </ul>
      <p>При разовой оплате за 6 месяцев — скидка 10%, за 12 месяцев — 15%.</p>
      <h2>Условия аренды</h2>
      <ul>
        <li>Минимальный срок аренды бокса — 1 месяц, договор до 12 месяцев</li>
        <li>Доступ к боксу 24/7 по электронному ключу</li>
        <li>Охрана и видеонаблюдение круглосуточно</li>
        <li>Страхование договором не предусмотрено — ответственность склада в разделе 10 оферты</li>
        <li>Безналичная оплата и закрывающие документы для ТОО и ИП</li>
      </ul>
      <h2>Как арендовать склад</h2>
      <ol>
        <li>Выберите формат и размер на сайте или по телефону</li>
        <li>Оформите заявку онлайн или через менеджера</li>
        <li>Подпишите договор и внесите оплату</li>
        <li>Получите доступ и завезите вещи — сами или с нашей доставкой</li>
      </ol>
      <h2>Наш склад</h2>
      <p>Один склад в Алматы — ЖК «Комфорт Сити», проспект Серкебаева, 146. Работает круглосуточно.</p>
      ${factsHtml()}
      ${faqHtml(ABOUT_FAQ_ITEMS)}
    `,
  },
  '/blog': {
    faq: [],
    bodyHtml: `
      <h1>Блог Extra Space</h1>
      <p>Практические материалы про хранение вещей, переезд и аренду бокса в Алматы.</p>
      <ul>
        ${BLOG_POSTS.map(
          (p) => `<li><a href="/blog/${esc(p.slug)}">${esc(p.title)}</a></li>`,
        ).join('')}
      </ul>
      ${factsHtml()}
    `,
  },
  '/katalogi': {
    faq: [],
    bodyHtml: `
      <h1>Где нас найти</h1>
      <p>Склад Extra Space в ЖК «Комфорт Сити» в Алматы — карта и контакты в 2ГИС и Яндекс.Картах.</p>
      ${factsHtml()}
    `,
  },
  '/kk': {
    faq: [],
    bodyHtml: `
      <h1>Алматыда заттарды сақтау қорабын жалға алу</h1>
      <p>Жеке қорап, бұлтты сақтау немесе қысқа мерзімді камера — Extra Space қоймасында. ЖК «Комфорт Сити», Серкебаева, 146.</p>
    `,
  },
  '/kk/individual-storage': {
    faq: [],
    bodyHtml: `
      <h1>Алматыда жеке сақтау қорабы</h1>
      <p>Күзеті бар жеке қорап 3, 6 немесе 7 м². Тек сізде тәулік бойы қолжетімділік. 1 айдан бастап.</p>
    `,
  },
  '/kk/cloud-storage': {
    faq: [],
    bodyHtml: `
      <h1>Бұлтты сақтау</h1>
      <p>Заттарды қоймада сақтаймыз, сұраныс бойынша қайтарамыз. Көлем бойынша төлем, 1 м³-ден бастап.</p>
    `,
  },
  '/kk/storage-room': {
    faq: [],
    bodyHtml: `
      <h1>Алматыда сақтау камерасы</h1>
      <p>Қысқа мерзім: 1 күннен 2 аптаға дейін. Чемодан мен қораптарға ыңғайлы. 4 000 ₸ / тәулік / м².</p>
    `,
  },
  '/public-offer': {
    faq: [],
    bodyHtml: offerHtml(),
  },
  '/privacy-policy': {
    faq: [],
    bodyHtml: `
      <h1>Политика конфиденциальности</h1>
      <p>Как ТОО «Valar Group» (Extra Space) собирает, хранит и защищает персональные данные клиентов.</p>
    `,
  },
  '/online-payment': {
    faq: [],
    bodyHtml: `
      <h1>Информация об онлайн-оплате</h1>
      <p>Безопасная онлайн-оплата и возврат. Реквизиты ТОО «Valar Group».</p>
    `,
  },
};

for (const post of BLOG_POSTS) {
  PAGE_BODIES[`/blog/${post.slug}`] = {
    faq: post.faq || [],
    bodyHtml: blogPostHtml(post.slug),
  };
}
