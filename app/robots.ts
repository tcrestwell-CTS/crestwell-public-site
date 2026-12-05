import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Private, token-based pages: payment links, proposals and qualification links.
        disallow: ['/api/', '/payment', '/pay', '/proposal', '/rental-payment', '/qualify/'],
      },
    ],
    sitemap: 'https://crestwellgetaways.com/sitemap.xml',
    host: 'https://crestwellgetaways.com',
  };
}
