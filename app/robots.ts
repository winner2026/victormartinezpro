import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/admin-login', '/gracias'],
    },
    sitemap: 'https://victormartinezpro.com/sitemap.xml',
  };
}
