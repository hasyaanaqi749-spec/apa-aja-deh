import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/siteConfig';

const PUBLIC_ROUTES = [
  { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
  { path: '/about', priority: 0.9, changeFrequency: 'monthly' as const },
  { path: '/favorites', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/moodboard', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/music', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/memories', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/fun-facts', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/currently', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/timeline', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/quiz', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/letters', priority: 0.8, changeFrequency: 'daily' as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}