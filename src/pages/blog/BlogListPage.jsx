import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ServiceShell from '../services/components/ServiceShell.jsx';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import { buildBreadcrumbJsonLd } from '../../shared/seo/pageMeta.js';
import { getLocalizedPosts } from './getLocalizedPost.js';
import BlogCover from './BlogCover.jsx';
import { useLocale } from '../../shared/context/LocaleContext.jsx';
import { INFO_PAGE_BG, InfoContainer } from '../../shared/ui/info/InfoBlocks.jsx';

/** Soyuz Grotesk: clearer Latin t/r only. */
function withClearTr(text) {
  return String(text)
    .split(/([tTrR])/)
    .map((part, i) =>
      /^[tTrR]$/.test(part) ? (
        <span key={i} className="font-['Montserrat'] font-bold">
          {part}
        </span>
      ) : (
        part
      ),
    );
}

export default function BlogListPage() {
  const { t, locale } = useLocale();
  const posts = getLocalizedPosts(locale);
  const dateLocale = locale === 'kk' ? 'kk-KZ' : 'ru-KZ';
  const blogTitle = t('blog.title');

  return (
    <ServiceShell>
      <PageSeo
        title={t('blog.metaTitle')}
        description={t('blog.metaDescription')}
        path="/blog"
        jsonLd={buildBreadcrumbJsonLd([
          { name: t('service.home'), path: '/' },
          { name: t('nav.blog'), path: '/blog' },
        ])}
        jsonLdId="blog-list"
      />

      <div className={INFO_PAGE_BG}>
        <section className="w-full pb-7 pt-10 sm:pt-14 lg:pb-12 lg:pt-20">
          <InfoContainer>
            <h1 className="max-w-3xl font-soyuz-grotesk text-[40px] font-bold leading-[1.02] text-[#202422] sm:text-[52px] lg:text-[64px]">
              {withClearTr(blogTitle)}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5C625F] sm:text-lg">
              {t('blog.lead')}
            </p>
          </InfoContainer>
        </section>

        <section className="w-full pb-14 pt-7 lg:pb-24 lg:pt-12">
          <InfoContainer>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {posts.map((post) => (
                <li key={post.slug} className="min-w-0">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-[#E3E8E5] bg-white transition-shadow hover:shadow-[0_12px_32px_rgba(32,36,34,0.08)]">
                    <BlogCover post={post} className="aspect-[16/10] w-full" />
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        {post.tags?.[0] && (
                          <span className="rounded-full bg-[#EEF5F2] px-2.5 py-1 text-[12px] font-semibold text-[#31876D]">
                            {post.tags[0]}
                          </span>
                        )}
                        <time className="text-[13px] text-[#6B7270]" dateTime={post.date}>
                          {new Date(post.date).toLocaleDateString(dateLocale, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </time>
                      </div>
                      <h2 className="mt-3 text-lg font-bold leading-snug text-[#202422] [overflow-wrap:anywhere]">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="after:absolute after:inset-0 group-hover:text-[#31876D]"
                        >
                          {post.title}
                        </Link>
                      </h2>
                      <p className="mt-2 line-clamp-3 flex-1 text-[14px] leading-relaxed text-[#5C625F]">
                        {post.excerpt}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#31876D]">
                        {t('blog.read').replace(/\s*→$/, '')}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </InfoContainer>
        </section>
      </div>
    </ServiceShell>
  );
}
