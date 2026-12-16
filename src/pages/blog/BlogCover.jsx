import { getBlogCover } from './blogCovers.js';

/** Обложка статьи в едином соотношении сторон. */
export default function BlogCover({ post, className = '' }) {
  const cover = getBlogCover(post);
  if (!cover) {
    return <div className={`bg-[#EEF5F2] ${className}`} aria-hidden />;
  }
  return (
    <div className={`overflow-hidden ${cover.contain ? 'bg-[#EEF5F2]' : 'bg-[#E7ECE9]'} ${className}`}>
      <img
        src={cover.src}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className={
          cover.contain
            ? 'h-full w-full object-contain p-6 mix-blend-multiply'
            : 'h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]'
        }
      />
    </div>
  );
}
