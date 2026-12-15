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

function PostBlocks({ blocks = [], content = [] }) {
  if (blocks.length > 0) {
    return (
      <div className="space-y-4 text-sm leading-relaxed text-[#374151] sm:text-base sm:leading-7">
        {blocks.map((block, i) => {
          if (block.type === 'h2') {
            return (
              <h2
                key={`h2-${i}`}
                className="font-soyuz-grotesk pt-4 text-xl font-bold text-[#202422] sm:text-2xl"
              >
                {block.text}
              </h2>
            );
          }
          if (block.type === 'ul' && block.items?.length) {
            return (
              <ul key={`ul-${i}`} className="list-disc space-y-1.5 pl-5">
                {block.items.map((item) => (
                  <li key={item.slice(0, 40)}>{item}</li>
                ))}
              </ul>
            );
          }
          if (block.type === 'ol' && block.items?.length) {
            return (
              <ol key={`ol-${i}`} className="list-decimal space-y-1.5 pl-5">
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
    <div className="space-y-4 text-sm leading-relaxed text-[#374151] sm:text-base sm:leading-7">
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

      <article className="w-full bg-white">
        <header className="bg-stone-50">
          <div className="container mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            <Link
              to="/blog"
              className="text-sm font-semibold text-[#31876D] hover:underline"
            >
              {t('blog.all')}
            </Link>
            {post.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#31876D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#31876D]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <h1 className="mt-4 font-soyuz-grotesk text-3xl font-bold leading-tight text-[#202422] sm:text-4xl">
              {post.title}
            </h1>
            <time className="mt-3 block text-sm text-[#6B7280]" dateTime={post.date}>
              {new Date(post.date).toLocaleDateString(dateLocale, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          </div>
        </header>

        <div className="container mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <PostBlocks blocks={post.blocks} content={post.content} />

          {post.links?.length > 0 && (
            <nav className="mt-10 border-t border-gray-100 pt-8" aria-label={t('blog.relatedNav')}>
              <p className="mb-3 text-sm font-semibold text-[#273655]">{t('blog.links')}</p>
              <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {post.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="inline-flex items-center gap-1 text-sm font-medium text-[#31876D] hover:underline"
                    >
                      {link.label}
                      <ChevronRight size={14} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="mt-10 rounded-2xl border border-gray-200 bg-[#F7FAF9] p-5 sm:p-6">
            <p className="mb-4 text-sm text-[#5C625F]">{t('blog.ctaLead')}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={scrollToCallback}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#31876D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2a7260]"
              >
                {t('blog.leaveLead')}
              </button>
              {post.relatedTo && (
                <Link
                  to={post.relatedTo}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#31876D] px-6 text-sm font-semibold text-[#31876D] transition-colors hover:bg-white"
                >
                  {t('blog.toService')}
                  <ChevronRight size={16} aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>

      {post.faq?.length > 0 && (
        <FAQAccordion items={post.faq} title={t('faq.title')} defaultOpenIndex={0} />
      )}

      <CallbackRequestSection />
    </ServiceShell>
  );
}
