import type { Metadata } from 'next';

// The article page is a client component (content loads in the browser), so crawlers and
// social scrapers would only see the generic /blog metadata. This layout supplies
// per-article title, description, canonical and share image in the server-rendered HTML.
const SITE = 'https://crestwellgetaways.com';

type Post = {
  title: string;
  meta_description: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  published_at: string | null;
  updated_at: string | null;
  tags: string | null;
};

async function getPost(slug: string): Promise<Post | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/blog_posts?slug=eq.${encodeURIComponent(slug)}&select=title,meta_description,hero_image_url,hero_image_alt,published_at,updated_at,tags&limit=1`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows?.[0] ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const canonical = `${SITE}/blog/${slug}`;
  const description = post.meta_description || undefined;
  const image = post.hero_image_url || `${SITE}/images/og-crestwell.png`;
  return {
    title: `${post.title} | Crestwell Travel Services`,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      title: post.title,
      description,
      siteName: 'Crestwell Travel Services',
      images: [{ url: image, alt: post.hero_image_alt || post.title }],
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || post.published_at || undefined,
      tags: post.tags ? post.tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
    },
    twitter: { card: 'summary_large_image', title: post.title, description, images: [image] },
  };
}

export default function BlogArticleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
