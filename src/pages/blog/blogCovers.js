import boxPhoto from '@/assets/komfort-city/display/20260226-IMG_5218.webp';
import corridorPhoto from '@/assets/komfort-city/display/20260226-IMG_5213.webp';
import tireImage from '@/assets/cloud-tariffs/shina.png';

/**
 * Обложки статей из имеющихся фото сайта — по теме связанной услуги
 * (ТЗ §3.5: единые пропорции, без случайных изображений).
 * `contain` — предметное фото на светлом фоне.
 */
const COVERS = {
  '/hranenie-shin': { src: tireImage, contain: true },
  '/storage-room': { src: '/images/formats/03.webp' },
  '/arenda-kladovki': { src: boxPhoto },
  '/individual-storage': { src: boxPhoto },
  '/hranenie-mebeli': { src: corridorPhoto },
  '/hranenie-pri-pereezde': { src: '/images/formats/02.webp' },
  '/hranenie-dlya-biznesa': { src: '/images/formats/02.webp' },
  '/cloud-storage': { src: '/images/formats/02.webp' },
};

export function getBlogCover(post) {
  return COVERS[post?.relatedTo] ?? null;
}
