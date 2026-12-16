import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ServiceShell from '../services/components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd } from '../../shared/seo/pageMeta.js';
import FAQAccordion from '../lp/components/FAQAccordion.jsx';
import CallbackRequestSection from '../../shared/components/CallbackRequestSection.jsx';
import NotFoundPage from '../not-found/index.jsx';
import { buildBlogPostingJsonLd } from './posts.js';
import { getLocalizedPostBySlug } from './getLocalizedPost.js';
import { useLocale } from '../../shared/context/LocaleContext.jsx';
import BlogCover from './BlogCover.jsx';
import {
  INFO_BTN_OUTLINE,
  INFO_BTN_PRIMARY,
  INFO_PAGE_BG,
} from '../../shared/ui/info/InfoBlocks.jsx';

function PostBlocks({ blocks = [], content = [] }) {
  if (blocks.length > 0) {
    return (
      <div className="space-y-5 text-[16px] leading-[1.7] text-[#2E3431] sm:text-[17px]">
        {blocks.map((block, i) => {
          if (block.type === 'h2') {
            return (
              <h2
                key={`h2-${i}`}
                className="!mt-10 font-soyuz-grotesk text-[24px] font-bold leading-tight text-[#202422] sm:text-[30px]"
              >
                {block.text}
              </h2>
            );
          }
          if (block.type === 'ul' && block.items?.length) {
            return (
              <ul key={`ul-${i}`} className="space-y-2 pl-1 [&>li]:relative [&>li]:pl-6 [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:top-[0.7em] [&>li]:before:h-2 [&>li]:before:w-2 [&>li]:before:rounded-full [&>li]:before:bg-[#31876D]">
                {block.items.map((item) => (
                  <li key={item.slice(0, 40)}>{item}</li>
                ))}
              </ul>
            );
          }
          if (block.type === 'ol' && block.items?.length) {
            return (
              <ol key={`ol-${i}`} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-[#31876D]">
                {block.items.map((item) => (
                  <li key={item.slice(0, 40)}>{item}</li>
                ))}
              </ol>
            );
          }
          return <p key={`p-${i}`}>{block.text}</p>;
        })}
      </div>
    );
  }

  return (
    <div className="space-y-5 text-[16px] leading-[1.7] text-[#2E3431] sm:text-[17px]">
      {content.map((paragraph) => (
        <p key={paragraph.slice(0, 24)}>{paragraph}</p>
      ))}
    </div>
  );
}

export default function BlogArticlePage() {
  const { slug } = useParams();
  const { t, locale } = useLocale();
  const post = getLocalizedPostBySlug(slug, locale);
  const dateLocale = locale === 'kk' ? 'kk-KZ' : 'ru-KZ';

  if (!post) return <NotFoundPage />;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: t('service.home'), path: '/' },
      { name: t('nav.blog'), path: '/blog' },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
    buildBlogPostingJsonLd(post),
  ];
  if (post.faq?.length) {
    jsonLd.push(buildFaqPageJsonLd(post.faq));
  }

  const scrollToCallback = () => {
    document.getElementById('callback-request-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <ServiceShell>
      <PageSeo
        title={post.metaTitle}
        description={post.metaDescription}
        path={`/blog/${post.slug}`}
        jsonLd={jsonLd}
        jsonLdId={`blog-${post.slug}`}
      />

      <div className={INFO_PAGE_BG}>
        <article className="w-full">
          <header className="w-full pt-8 sm:pt-12 lg:pt-16">
            <div className="mx-auto w-full max-w-[880px] px-4 sm:px-6">
              <Link
                to="/blog"
                className="inline-flex items-center text-sm font-semibold text-[#31876D] hover:underline"
              >
                {t('blog.all')}
              </Link>
              {post.tags?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#EEF5F2] px-2.5 py-1 text-[12px] font-semibold text-[#31876D]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="mt-4 font-soyuz-grotesk text-[32px] font-bold leading-[1.08] text-[#202422] [overflow-wrap:anywhere] sm:text-[44px] lg:text-[52px]">
                {post.title}
              </h1>
              <time className="mt-4 block text-sm text-[#6B7270]" dateTime={post.date}>
                {new Date(post.date).toLocaleDateString(dateLocale, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
              <BlogCover post={post} className="mt-8 aspect-[16/8] w-full rounded-[24px] sm:rounded-[32px]" />
            </div>
          </header>

          <div className="mx-auto w-full max-w-[880px] px-4 pb-7 pt-10 sm:px-6 lg:pb-12 lg:pt-12">
            <div className="max-w-[720px]">
              <PostBlocks blocks={post.blocks} content={post.content} />
            </div>

            {post.links?.length > 0 && (
              <nav className="mt-12 border-t border-[#E3E8E5] pt-8" aria-label={t('blog.relatedNav')}>
                <p className="mb-4 text-sm font-semibold text-[#202422]">{t('blog.links')}</p>
                <ul className="flex flex-wrap gap-2">
                  {post.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        to={link.href}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D5E4DE] bg-white px-4 py-2 text-sm font-semibold text-[#31876D] transition-colors hover:border-[#31876D]"
                      >
                        {link.label}
                        <ChevronRight size={14} aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="mt-10 flex flex-col gap-5 rounded-[24px] bg-[#EEF5F2] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-[420px] text-[15px] leading-relaxed text-[#2E3431]">{t('blog.ctaLead')}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={scrollToCallback} className={INFO_BTN_PRIMARY}>
                  {t('blog.leaveLead')}
                </button>
                {post.relatedTo && (
                  <Link to={post.relatedTo} className={INFO_BTN_OUTLINE}>
                    {t('blog.toService')}
                    <ChevronRight size={16} aria-hidden />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </article>

        {post.faq?.length > 0 && (
          <FAQAccordion
            items={post.faq}
            title={t('faq.title')}
            defaultOpenIndex={0}
            variant="split"
          />
        )}

        <CallbackRequestSection variant="dark" />
        <div className="pb-7 lg:pb-12" />
      </div>
    </ServiceShell>
  );
}
