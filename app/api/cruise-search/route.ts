// Public proxy for the filter-based cruise search (no AI): /cruises page -> this route ->
// `public-cruise-search` edge function -> CruiseFeed. Keeps AGENT_SECRET server-side,
// validates input and rate limits by IP (CruiseFeed bills per result).
import { NextRequest, NextResponse } from 'next/server';
import { getRealIp } from '@/lib/logPaymentIp';

export const maxDuration = 30;

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) { hits.set(ip, recent); return true; }
  recent.push(now); hits.set(ip, recent); return false;
}

const str = (v: unknown, max = 80) => (typeof v === 'string' ? v.replace(/[\x00-\x1F\x7F]/g, '').trim().slice(0, max) : '');
const int = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 365 ? (v as number) : null);

export async function POST(req: NextRequest) {
  const triton = process.env.TRITON_URL;
  const secret = process.env.AGENT_SECRET;
  const url = process.env.CRUISE_SEARCH_URL || (triton ? triton.replace('triton-cruise-search', 'public-cruise-search') : '');
  if (!url || !secret) {
    console.error('cruise-search route: missing CRUISE_SEARCH_URL/TRITON_URL or AGENT_SECRET');
    return NextResponse.json({ error: 'search unavailable' }, { status: 502 });
  }
  if (limited(getRealIp(req) || 'unknown')) {
    return NextResponse.json({ error: 'You’ve reached the search limit for now — please try again in a bit, or request a quote and an advisor will help.' }, { status: 429 });
  }
  let b: any;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }

  const payload = {
    destination: str(b?.destination), cruise_line: str(b?.cruise_line), port: str(b?.port),
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(b?.month ?? '') ? b.month : null,
    nights_min: int(b?.nights_min), nights_max: int(b?.nights_max),
  };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-agent-secret': secret }, body: JSON.stringify(payload), signal: ctrl.signal });
    if (r.status === 400) return NextResponse.json({ error: 'Choose at least one filter.' }, { status: 400 });
    if (!r.ok) { console.error('cruise-search route: upstream', r.status); return NextResponse.json({ error: 'search unavailable' }, { status: 502 }); }
    return NextResponse.json(await r.json());
  } catch (e) {
    console.error('cruise-search route: failed', e);
    return NextResponse.json({ error: 'search unavailable' }, { status: 502 });
  } finally { clearTimeout(t); }
}
