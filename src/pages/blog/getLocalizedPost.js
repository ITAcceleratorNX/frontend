import { BLOG_POSTS } from './posts.js';
import { BLOG_POSTS_KK } from './postsKk.js';

function localizePost(post, locale) {
  if (locale !== 'kk') return post;
  const override = BLOG_POSTS_KK[post.slug];
  return override ? { ...post, ...override } : post;
}

export function getLocalizedPosts(locale) {
  return BLOG_POSTS.map((post) => localizePost(post, locale));
}

export function getLocalizedPostBySlug(slug, locale) {
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return null;
  return localizePost(post, locale);
}
