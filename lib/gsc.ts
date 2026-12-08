import crypto from 'crypto';

// Pulls real Google Search Console queries (read-only) to steer blog topics toward searches
// where the site already shows up but ranks below the top results.
// Needs GSC_SITE_URL (e.g. "sc-domain:crestwellgetaways.com" or "https://crestwellgetaways.com/") plus ONE of:
//  - GSC_OAUTH_CLIENT_ID + GSC_OAUTH_CLIENT_SECRET + GSC_OAUTH_REFRESH_TOKEN (sign in as a Google user with
//    Search Console access; works even while Google blocks adding new service accounts), or
//  - GSC_SERVICE_ACCOUNT_JSON (service-account key JSON, added as a user in Search Console).
// Returns null if not configured or on any failure, so the blog falls back to its default topics.

export type KeywordIdea = { query: string; impressions: number; position: number };

const b64url = (b: Buffer | string) =>
  Buffer.from(b).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

async function accessToken(clientEmail: string, privateKey: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3000,
  }));
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${claim}`).sign(privateKey);
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${head}.${claim}.${b64url(sig)}`,
    }),
  });
  const j = await res.json();
  if (!res.ok || !j.access_token) throw new Error(`Google auth ${res.status}: ${j.error_description || j.error || 'failed'}`);
  return j.access_token;
}

async function oauthAccessToken(clientId: string, clientSecret: string, refreshToken: string): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
  });
  const j = await res.json();
  if (!res.ok || !j.access_token) throw new Error(`Google OAuth ${res.status}: ${j.error_description || j.error || 'failed'}`);
  return j.access_token;
}

const ymd = (d: Date) => d.toISOString().slice(0, 10);

export async function getKeywordIdeas(): Promise<{ ideas: KeywordIdea[] | null; note: string }> {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON;
  const site = process.env.GSC_SITE_URL;
  const { GSC_OAUTH_CLIENT_ID: cid, GSC_OAUTH_CLIENT_SECRET: csec, GSC_OAUTH_REFRESH_TOKEN: rtok } = process.env;
  const useOauth = !!(cid && csec && rtok);
  if (!site || (!useOauth && !raw)) return { ideas: null, note: 'GSC not configured' };
  try {
    let token: string;
    if (useOauth) {
      token = await oauthAccessToken(cid!, csec!, rtok!);
    } else {
      const creds = JSON.parse(raw!);
      token = await accessToken(creds.client_email, String(creds.private_key).replace(/\\n/g, '\n'));
    }
    const end = new Date(Date.now() - 3 * 86400000); // GSC data lags ~2-3 days
    const start = new Date(end.getTime() - 90 * 86400000);
    const res = await fetch(
      `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate: ymd(start), endDate: ymd(end), dimensions: ['query'], rowLimit: 500 }),
      }
    );
    const j = await res.json();
    if (!res.ok) throw new Error(`Search Console ${res.status}: ${j?.error?.message || 'failed'}`);
    const ideas: KeywordIdea[] = (j.rows || [])
      .map((r: { keys: string[]; impressions: number; position: number }) => ({
        query: String(r.keys?.[0] || '').toLowerCase().trim(),
        impressions: Math.round(r.impressions || 0),
        position: Math.round((r.position || 0) * 10) / 10,
      }))
      // skip brand searches and queries we already rank well for; keep ones with room to grow
      .filter((i: KeywordIdea) => i.query.length >= 10 && !/crestwell/.test(i.query) && i.impressions >= 2 && i.position >= 4 && i.position <= 40)
      .sort((a: KeywordIdea, b: KeywordIdea) => b.impressions - a.impressions)
      .slice(0, 30);
    return { ideas, note: ideas.length ? `${ideas.length} queries` : 'no qualifying queries yet' };
  } catch (e) {
    console.error('gsc failed', e);
    return { ideas: null, note: e instanceof Error ? e.message : 'failed' };
  }
}
