import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getKeywordIdeas } from '@/lib/gsc';
import { getAutocompleteIdeas } from '@/lib/autocomplete';

// Auto-publishes one travel/destination article to the website blog.
// Triggered by Vercel Cron (see vercel.json). Protected by CRON_SECRET.
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

const MODEL = process.env.BLOG_MODEL || 'claude-sonnet-5-5';

const THEMES = [
  'Caribbean and Bahamas cruise destinations and port days',
  'Alaska, Canada/New England and Europe cruise planning',
  'First-time cruiser tips and what to pack',
  'Cruise ports of call: what to do on a budget or with limited time',
  'Cruises from southeastern ports (Miami, Port Canaveral, Tampa, Charleston, Galveston)',
  'All-inclusive resorts and beach destinations',
  'Luxury, river and small-ship cruising',
  'Family, multigenerational and group travel planning',
  'Solo travel and travel for couples',
  'Veterans and military family travel',
  'Rail vacations and scenic train journeys',
  'Europe and bucket-list destinations',
  'Travel insurance, booking timing, deposits and how to choose a travel advisor',
  'Seasonal travel: best time to visit popular destinations',
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

async function claude(system: string, user: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 9000, system, messages: [{ role: 'user', content: user }] }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  return (j.content || []).map((c: { text?: string }) => c.text || '').join('');
}

function extractJson(text: string) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('No JSON in model output');
  return JSON.parse(text.slice(start, end + 1));
}

// Strip anything that could execute in the browser; the article renders via dangerouslySetInnerHTML.
function sanitizeHtml(html: string) {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|form)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|form)[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/javascript:/gi, '');
}


type Photo = { url: string; alt: string; credit: string; creditUrl: string };

// Finds a landscape photo on Unsplash, confirms the image URL loads, and pings the
// download endpoint as required by Unsplash API guidelines. Returns null on any failure
// (the article still publishes without a hero image).
async function findPhoto(query: string): Promise<Photo | null> {
  const ak = process.env.UNSPLASH_ACCESS_KEY;
  if (!ak || !query) return null;
  try {
    const r = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high&per_page=8`,
      { headers: { Authorization: `Client-ID ${ak}`, 'Accept-Version': 'v1' } }
    );
    if (!r.ok) return null;
    const results = (await r.json()).results || [];
    for (const p of results) {
      const url: string | undefined = p?.urls?.raw ? `${p.urls.raw}&w=1600&h=900&fit=crop&q=80&auto=format` : p?.urls?.regular;
      if (!url || p.width < 1600) continue;
      const head = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-1023' } });
      if (!head.ok || !(head.headers.get('content-type') || '').startsWith('image/')) continue;
      if (p.links?.download_location) {
        fetch(`${p.links.download_location}`, { headers: { Authorization: `Client-ID ${ak}` } }).catch(() => {});
      }
      const utm = '?utm_source=crestwell_getaways&utm_medium=referral';
      return {
        url,
        alt: String(p.alt_description || p.description || query).slice(0, 200),
        credit: String(p.user?.name || 'Unsplash'),
        creditUrl: `${p.user?.links?.html || 'https://unsplash.com'}${utm}`,
      };
    }
  } catch (e) {
    console.error('unsplash failed', e);
  }
  return null;
}

// Posts the article link to the Crestwell Facebook Page. Never throws: a Facebook failure
// must not affect the already-published article. Needs FACEBOOK_PAGE_ID + FACEBOOK_PAGE_TOKEN.
async function postToFacebook(title: string, description: string, articleUrl: string) {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_TOKEN;
  if (!pageId || !token) return { skipped: 'FACEBOOK_PAGE_ID / FACEBOOK_PAGE_TOKEN not set' };
  try {
    let caption = description;
    try {
      const c = await claude(
        'You write short, friendly Facebook captions for Crestwell Travel Services, a boutique travel agency. 1-2 sentences, under 220 characters, warm and inviting, at most one emoji, no hashtags, no prices or promises, no links. Return only the caption text.',
        `Article title: ${title}\nSummary: ${description}`
      );
      const cleaned = c.trim().replace(/^["']|["']$/g, '');
      if (cleaned.length > 20 && cleaned.length < 400) caption = cleaned;
    } catch (e) {
      console.error('facebook caption fallback', e);
    }
    const version = process.env.FACEBOOK_GRAPH_VERSION || 'v27.0';
    const res = await fetch(`https://graph.facebook.com/${version}/${pageId}/feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: caption, link: articleUrl, access_token: token }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('facebook post failed', res.status, j?.error?.message);
      return { error: `Facebook ${res.status}: ${j?.error?.message || 'failed'}` };
    }
    return { ok: true, post_id: j.id as string };
  } catch (e) {
    console.error('facebook post error', e);
    return { error: e instanceof Error ? e.message : 'failed' };
  }
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: 'ANTHROPIC_API_KEY missing' }, { status: 500 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hookToken = process.env.BLOG_WEBHOOK_TOKEN;
  if (!url || !anon) return NextResponse.json({ error: 'Supabase public env missing' }, { status: 500 });
  if (!hookToken) return NextResponse.json({ error: 'BLOG_WEBHOOK_TOKEN missing' }, { status: 500 });
  // Read-only client (blog_posts is publicly readable). Writes go through the receive-article webhook.
  const sb = createClient(url, anon);

  // ?dry=1 generates but does not save, for testing.
  const dry = req.nextUrl.searchParams.get('dry') === '1';

  // ?fbonly=1 re-posts the most recent existing article to Facebook (test) without publishing a new one.
  if (req.nextUrl.searchParams.get('fbonly') === '1') {
    const { data: latest, error: latestErr } = await sb
      .from('blog_posts').select('title, slug, meta_description').order('published_at', { ascending: false }).limit(1).single();
    if (latestErr || !latest) return NextResponse.json({ error: 'No article found' }, { status: 500 });
    const fb = await postToFacebook(latest.title, latest.meta_description || latest.title, `https://crestwellgetaways.com/blog/${latest.slug}`);
    return NextResponse.json({ fbonly: true, article: latest.slug, facebook: fb });
  }

  try {
    const { data: recent, error: recentErr } = await sb
      .from('blog_posts').select('title, slug').order('published_at', { ascending: false }).limit(80);
    if (recentErr) throw new Error(`Could not read existing posts: ${recentErr.message}`);
    const existingTitles = (recent || []).map((p: { title: string }) => p.title);
    const existingSlugs = new Set((recent || []).map((p: { slug: string }) => p.slug));
    const themeIndex = Math.floor(Date.now() / 86400000) % THEMES.length;
    const theme = THEMES[themeIndex];
    const month = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

    const system = `You write blog articles for Crestwell Travel Services (crestwellgetaways.com), a boutique travel agency in Chattanooga, TN serving travelers across the Southeast. Tone: warm, knowledgeable, practical, first-person plural ("we"). Audience: everyday travelers planning cruises, resorts, group and bucket-list trips.
Rules:
- Genuinely useful, original, 1400-1800 words. Concrete tips, structure, and real insight. Open with a short hook paragraph (2 short paragraphs max), then 4-6 sections, each an <h2> followed by paragraphs and, where it helps, an <h3> sub-section or list.
- Never invent prices, specific sailing dates, promotions, statistics, awards, or quotes. Avoid claims that change often (current fares, itineraries, ship names tied to specific years, visa/entry rules) or phrase them generally and tell readers to confirm with an advisor.
- No medical, legal, or guaranteed-savings claims.
- Write evergreen content. Never refer to today's date, the current month, season or year, or phrases like "right now", "this time of year" or "since you're reading this in", unless the theme is explicitly seasonal.
- Only mention other Crestwell articles or pages by name if given in the prompt; otherwise do not claim a separate article exists.
- End with a short, natural call to action to contact Crestwell for a free quote at /request-quote.
- Include 5 or more natural internal links inside the body using ONLY these real pages: /request-quote, /destinations, /cruises, /cruise-lines, /excursions, /group-travel, /all-inclusive, /luxury-cruises, /plan, /faq, /contact, /about. Link relevant phrases (for example "our group travel services" -> /group-travel). Never invent other URLs.
- HTML only in content_html: <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>, <a href="/...">. No <h1>, no scripts, no images, and do not write a Key Takeaways box, table of contents or FAQ section inside content_html (they are added separately).
Return ONLY a JSON object with keys: primary_keyword (the main search phrase this article targets), image_query (2-4 words for a stock photo search describing a real scene that matches the destination or subject, such as "Santorini sunset", "cruise ship ocean" or "tropical beach resort"; never an object or concept like "suitcase", "camera" or "checklist"), image_alt (a plain-English description of what the photo should show, under 110 chars, mentioning the destination or subject), title (under 70 chars), meta_description (140-155 chars), tags (comma-separated string, 4-6 tags), key_takeaways (array of 3-5 short sentences summarizing the article's main points), content_html (string), faq (array of 5-6 {question, answer} objects with concise, factual answers).`;

    const gsc = await getKeywordIdeas();
    const auto = await getAutocompleteIdeas(themeIndex);
    const parts: string[] = [];
    if (gsc.ideas?.length) {
      parts.push(`Real Google searches where our site already appears but ranks below the top results (query | impressions | average position):\n${gsc.ideas.map((i) => `${i.query} | ${i.impressions} | ${i.position}`).join('\n')}`);
    }
    if (auto.length) {
      parts.push(`Phrases people actually type into Google for this theme:\n${auto.join('\n')}`);
    }
    const keywordBlock = parts.length
      ? `\n\n${parts.join('\n\n')}\nIf one of these fits the theme and is not already covered by an existing title, make it the primary keyword: use the exact phrase naturally in the title, the first paragraph and one heading. Prefer the Search Console queries when one fits. Otherwise choose your own topic within the theme. Never put a year or date in the title unless the phrase is clearly date-specific.`
      : '';

    const user = `Today is ${month}. Theme for this article: ${theme}.
Pick a specific, search-worthy topic within that theme. It must NOT duplicate or closely overlap any of these existing titles:
${existingTitles.join('\n') || '(none yet)'}${keywordBlock}`;

    const out = extractJson(await claude(system, user));
    if (!out.title || !out.content_html || !out.meta_description) throw new Error('Incomplete article from model');

    const photo = await findPhoto(String(out.image_query || out.title));
    let content_html = sanitizeHtml(String(out.content_html));
    const words = content_html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    if (words < 1000) throw new Error(`Article too short (${words} words), not published`);

    // Add ids to every <h2> so the table of contents can link to them.
    const toc: { id: string; text: string }[] = [];
    const used = new Set<string>();
    content_html = content_html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, _attrs, inner) => {
      const text = String(inner).replace(/<[^>]+>/g, '').trim();
      let id = slugify(text).slice(0, 60) || `section-${toc.length + 1}`;
      while (used.has(id)) id = `${id}-${toc.length + 1}`;
      used.add(id);
      toc.push({ id, text });
      return `<h2 id="${id}">${inner}</h2>`;
    });
    const escH = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const takeaways = (Array.isArray(out.key_takeaways) ? out.key_takeaways : []).map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 5);
    const firstH2 = content_html.search(/<h2[\s>]/i);
    const extras =
      (takeaways.length >= 3 ? `<div class="key-takeaways"><h2 id="key-takeaways">Key Takeaways</h2><ul>${takeaways.map((t: string) => `<li>${escH(t)}</li>`).join('')}</ul></div>` : '') +
      (toc.length >= 3 ? `<div class="table-of-contents" role="navigation" aria-label="Table of Contents"><h2 id="table-of-contents">Table of Contents</h2><ul>${toc.map((t) => `<li><a href="#${t.id}">${escH(t.text)}</a></li>`).join('')}</ul></div>` : '');
    if (extras) content_html = firstH2 > 0 ? content_html.slice(0, firstH2) + extras + content_html.slice(firstH2) : extras + content_html;

    if (photo) {
      const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
      content_html += `<p><small>Photo by <a href="${esc(photo.creditUrl)}" target="_blank" rel="noopener noreferrer">${esc(photo.credit)}</a> on <a href="https://unsplash.com/?utm_source=crestwell_getaways&amp;utm_medium=referral" target="_blank" rel="noopener noreferrer">Unsplash</a></small></p>`;
    }

    let slug = slugify(out.title);
    if (existingSlugs.has(slug)) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const now = new Date().toISOString();

    const row = {
      slug,
      title: String(out.title).slice(0, 120),
      meta_description: String(out.meta_description).slice(0, 170),
      meta_keywords: Array.from(new Set([out.primary_keyword, ...String(out.tags || '').split(',')].map((k) => String(k || '').trim()).filter(Boolean))).join(', ').slice(0, 300),
      tags: String(out.tags || ''),
      content_html,
      faq_schema: Array.isArray(out.faq) ? out.faq.slice(0, 6) : [],
      reading_time: Math.max(1, Math.round(words / 220)),
      hero_image_url: photo?.url ?? null,
      hero_image_alt: photo ? String(out.image_alt || photo.alt || out.title).slice(0, 125) : null,
      infographic_url: null,
      published_at: now,
    };

    if (dry) return NextResponse.json({ dry: true, words, hero: photo, keyword_source: { search_console: gsc.note, autocomplete: auto.length }, primary_keyword: out.primary_keyword ?? null, ...row });
    const res = await fetch(`${url}/functions/v1/receive-article`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${hookToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: row.title,
        slug: row.slug,
        content_html: row.content_html,
        metaDescription: row.meta_description,
        metaKeywords: row.meta_keywords,
        tags: row.tags,
        faqSchema: row.faq_schema,
        heroImageUrl: row.hero_image_url,
        heroImageAlt: row.hero_image_alt,
        publishedAt: row.published_at,
      }),
    });
    const hook = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Publish webhook ${res.status}: ${hook.error || 'failed'}`);
    const articleUrl: string = hook.url || `https://crestwellgetaways.com/blog/${row.slug}`;
    const facebook = req.nextUrl.searchParams.get('fb') === '0'
      ? { skipped: 'fb=0' }
      : await postToFacebook(row.title, row.meta_description, articleUrl);
    return NextResponse.json({ ok: true, id: hook.id, url: articleUrl, facebook });
  } catch (e) {
    console.error('blog cron failed', e);
    return NextResponse.json({ error: e instanceof Error ? e.message : 'failed' }, { status: 500 });
  }
}
