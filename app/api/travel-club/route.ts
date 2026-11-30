// app/api/travel-club/route.ts
// Crestwell Travel Club signup: saves a consented member with preferences + attribution,
// then sends a plain welcome email. Requires the travel_club_members table.
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const INTERESTS = ['cruise', 'resort', 'international', 'luxury', 'group'];
const TRAVELER_TYPES = ['solo', 'couples', 'family', 'friends'];
const BUDGETS = ['budget', 'moderate', 'luxury'];
const CONSENT_TEXT =
  'I agree to receive emails from Crestwell Travel Services about new trips, offers and travel ideas. I can unsubscribe at any time.';

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '') || null;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }

  const email = str(body.email, 254)?.toLowerCase() || '';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (body.marketing_consent !== true) {
    return NextResponse.json({ error: 'Please confirm you would like to receive emails.' }, { status: 400 });
  }
  // honeypot
  if (str(body.website)) return NextResponse.json({ success: true });

  const first_name = str(body.first_name, 80);
  const interests = Array.isArray(body.travel_interests)
    ? (body.travel_interests as unknown[]).filter((i): i is string => typeof i === 'string' && INTERESTS.includes(i))
    : [];
  const traveler = str(body.traveler_type, 20);
  const budget = str(body.budget_style, 20);

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { error } = await supabase.from('travel_club_members').insert([{
    email,
    first_name,
    last_name: str(body.last_name, 80),
    phone: str(body.phone, 40),
    travel_interests: interests,
    traveler_type: traveler && TRAVELER_TYPES.includes(traveler) ? traveler : null,
    budget_style: budget && BUDGETS.includes(budget) ? budget : null,
    preferred_destinations: str(body.preferred_destinations, 300),
    travel_timeframe: str(body.travel_timeframe, 100),
    marketing_consent: true,
    consent_text: CONSENT_TEXT,
    source: str(body.source, 60) || 'travel-club-page',
    landing_page: str(body.landing_page, 300),
    referrer: str(body.referrer, 200),
    utm_source: str(body.utm_source, 100),
    utm_medium: str(body.utm_medium, 100),
    utm_campaign: str(body.utm_campaign, 150),
    gclid: str(body.gclid, 200),
  }]);

  // 23505 = already a member: treat as success without revealing membership or re-emailing
  if (error && error.code === '23505') return NextResponse.json({ success: true, existing: true });
  if (error) {
    console.error('[travel-club] insert failed:', error);
    return NextResponse.json(
      { error: 'We could not save your signup. Please try again or call us at 888.508.6893.' },
      { status: 500 },
    );
  }

  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: 'Tim Crestwell <send@crestwellgetaways.com>',
      to: email,
      reply_to: 'info@crestwellgetaways.com',
      subject: 'Welcome to the Crestwell Travel Club',
      html: `
        <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#0d1b2a;">
          <div style="background:#0d1b2a;padding:28px;text-align:center;">
            <h1 style="color:#c9a84c;font-weight:300;font-size:1.6rem;margin:0;">Crestwell Travel Club</h1>
          </div>
          <div style="padding:36px 28px;background:#faf8f3;font-family:sans-serif;font-size:0.95rem;line-height:1.7;color:#334155;">
            <p>Hi ${esc(first_name || 'there')},</p>
            <p>You're on the list. You'll hear from us first when we announce new trips and departures, along with destination ideas and offers when we have them.</p>
            <p>Planning something now? <a href="https://crestwellgetaways.com/request-quote?source=travel-club-welcome" style="color:#0d1b2a;font-weight:600;">Request a free quote</a> or reply to this email and tell us where you'd like to go.</p>
            <p>Tim Crestwell<br/>Crestwell Travel Services · 888.508.6893</p>
          </div>
          <div style="padding:16px 28px;text-align:center;font-family:sans-serif;font-size:0.75rem;color:#94a3b8;">
            You're receiving this because you joined the Crestwell Travel Club. To unsubscribe, reply with "unsubscribe".
          </div>
        </div>`,
    });
  } catch (err) {
    console.error('[travel-club] welcome email failed:', err); // signup is saved; email is best-effort
  }

  return NextResponse.json({ success: true });
}
