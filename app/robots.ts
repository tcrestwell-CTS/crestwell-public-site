import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Private, token-based pages: payment links, proposals and qualification links.
        disallow: ['/api/', '/pay', '/proposal', '/qualify/'],
      },
    ],
    sitemap: 'https://crestwellgetaways.com/sitemap.xml',
  };
}
