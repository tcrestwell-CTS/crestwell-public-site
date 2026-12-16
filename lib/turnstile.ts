import { NextRequest, NextResponse } from 'next/server';

// Cloudflare Turnstile verification for public forms. The secret is TURNSTILE_SECRET_KEY on the server, never in the
// browser or the repo. Until a secret is set the check is skipped so forms keep working; once it is set, anything that
// is not a verified token for the expected action and an allowed hostname is refused with 403, including when
// Cloudflare cannot be reached (fail closed).
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const DEFAULT_HOSTNAMES = ['crestwellgetaways.com', 'www.crestwellgetaways.com'];

function allowedHostnames(): string[] {
  const env = (process.env.TURNSTILE_HOSTNAMES ?? '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
  return (env.length ? env : DEFAULT_HOSTNAMES).filter((h) => h !== 'localhost' && h !== '127.0.0.1');
}

const deny = (msg: string) => NextResponse.json({ error: msg }, { status: 403 });

export async function requireHuman(
  req: NextRequest | Request,
  body: Record<string, unknown>,
  action: string,
  headers?: Record<string, string>,
): Promise<NextResponse | null> {
  const token = typeof body.cf_turnstile_token === 'string' ? body.cf_turnstile_token : '';
  delete body.cf_turnstile_token; // never let it reach a database insert or an email
  const secret = process.env.TURNSTILE_SECRET_KEY ?? process.env.TURNSTILE_SECRET;
  if (!secret) return null;
  const refuse = (msg: string) => { const r = deny(msg); for (const [k, v] of Object.entries(headers ?? {})) r.headers.set(k, v); return r; };
  if (!token) return refuse('Please complete the security check and try again.');
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim();
    const form = new URLSearchParams({ secret, response: token });
    if (ip) form.set('remoteip', ip);
    const res = await fetch(VERIFY_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return refuse('Security check unavailable. Please try again in a moment.');
    const out = (await res.json()) as { success?: boolean; action?: string; hostname?: string; metadata?: { result_with_testing_key?: boolean } };
    if (out.success !== true) return refuse('Security check failed. Please refresh and try again.');
    // Cloudflare's documented test keys return no action and the hostname example.com; accept them only when explicitly allowed (local testing).
    if (out.metadata?.result_with_testing_key === true && process.env.TURNSTILE_ALLOW_TEST_KEYS === '1') return null;
    if (out.action !== action) return refuse('Security check failed. Please refresh and try again.');
    if (!allowedHostnames().includes((out.hostname ?? '').toLowerCase())) return refuse('Security check failed. Please refresh and try again.');
    return null;
  } catch (e) {
    console.error('[turnstile] verification request failed:', e instanceof Error ? e.message : e);
    return refuse('Security check unavailable. Please try again in a moment.');
  }
}
