/** Kazakh locale marketing copy for /kk routes. */
export const KK_PAGES = {
  home: {
    path: '/kk',
    ruPath: '/',
    metaTitle: 'Алматыда заттарды сақтау қорабын жалға алу — Extra Space',
    metaDescription:
      'Алматыдағы жеке қораптар, бұлтты сақтау және сақтау камерасы. Күзет, тәулік бойы қолжетімділік. Онлайн брондау.',
    h1: 'Алматыда заттарды сақтау қорабын жалға алу',
    lead: 'Жеке қорап, бұлтты сақтау немесе қысқа мерзімді камера — Extra Space қоймасында.',
    formatsTitle: 'Сақтау форматтары',
    formats: [
      { to: '/kk/individual-storage', title: 'Жеке сақтау', text: 'Тәулік бойы қолжетімді жеке қорап.' },
      { to: '/kk/cloud-storage', title: 'Бұлтты сақтау', text: 'М³ бойынша төлем.' },
      { to: '/kk/storage-room', title: 'Сақтау камерасы', text: '1 күннен бастап қысқа мерзім.' },
    ],
    cta: 'Қорапты таңдау',
    ctaTo: '/kk/individual-storage',
  },
  individual: {
    path: '/kk/individual-storage',
    ruPath: '/individual-storage',
    metaTitle: 'Алматыда қорапты жалға алу — жеке сақтау · Extra Space',
    metaDescription:
      'Күзеті бар жеке қорап. Тек сізде тәулік бойы қолжетімділік. 1 айдан бастап, онлайн брондау.',
    h1: 'Алматыда жеке сақтау қорабы',
    lead: 'Өз кілтіңіз, тәулік бойы қолжетімділік. Үйге де, бизнеске де.',
    cta: 'Қорапты брондау',
    ctaTo: '/individual-storage',
    points: [
      '3, 6 және 7 м²',
      'Күзет және бейнебақылау',
      'Онлайн шарт және төлем',
      '1 айдан бастап',
    ],
  },
  cloud: {
    path: '/kk/cloud-storage',
    ruPath: '/cloud-storage',
    metaTitle: 'Алматыда бұлтты сақтау — Extra Space',
    metaDescription:
      'Қоймада сақтаймыз, сұраныс бойынша қайтарамыз. Көлем бойынша төлем, 1 айдан бастап.',
    h1: 'Бұлтты сақтау',
    lead: 'Заттарды қоймада сақтаймыз, сұраныс бойынша қайтарамыз.',
    cta: 'Құнын есептеу',
    ctaTo: '/cloud-storage',
    points: [
      'М³ бойынша төлем',
      'Сұраныс бойынша қайтару',
      '1 айдан бастап',
      'Минималды көлем — 1 м³',
    ],
  },
  room: {
    path: '/kk/storage-room',
    ruPath: '/storage-room',
    metaTitle: 'Алматыда сақтау камерасы — 1 күннен · Extra Space',
    metaDescription:
      'Чемодан, сөмке және қораптарды қысқа мерзімге сақтау: 1 күннен 2 аптаға дейін. Қоймада онлайн брондау.',
    h1: 'Алматыда сақтау камерасы',
    lead: 'Қысқа мерзім: 1 күннен 2 аптаға дейін. Чемодан мен қораптарға ыңғайлы.',
    cta: 'Камераны қарау',
    ctaTo: '/storage-room',
    points: [
      '1 күннен бастап',
      '2 аптаға дейін',
      'Қоймада қабылдау',
      'Кодпен алу',
    ],
  },
  moving: {
    path: '/kk/moving',
    ruPath: '/moving',
    metaTitle: 'Алматыда зат сақтау — Extra Space',
    metaDescription: 'Қоймада уақытша сақтау. Бокс немесе бұлтты формат.',
    h1: 'Қоймада зат сақтау',
    lead: 'Көшу кезінде заттарды қоймада сақтауға болады.',
    cta: 'Қорапты таңдау',
    ctaTo: '/individual-storage',
    points: ['Бокс 3, 6 және 7 м²', 'Бұлтты сақтау', 'Тәулік бойы қолжетімділік', 'Онлайн брондау'],
  },
};

Object.values(KK_PAGES).forEach((page) => {
  page.hreflang = {
    'kk-KZ': page.path,
    'ru-KZ': page.ruPath,
    'x-default': page.ruPath,
  };
});