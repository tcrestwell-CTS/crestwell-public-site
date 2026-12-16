import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { requireHuman } from '@/lib/turnstile';

// Public card payments for /pay, created entirely on this site (no CRM token, no CRM backend).
// The amount is validated and the card fee is added here on the server; the browser never decides the total.
// Needs STRIPE_SECRET_KEY (client account; a restricted key with PaymentIntents write is enough).
const STRIPE_FEE_RATE = 0.032;
const STRIPE_FIXED = 30;
const MIN_CENTS = Number(process.env.PAY_MIN_CENTS) || 100;
const MAX_CENTS = Number(process.env.PAY_MAX_CENTS) || 2_500_000;

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    console.error('[pay/intent] STRIPE_SECRET_KEY is not set');
    return NextResponse.json({ error: 'Payments are temporarily unavailable.' }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }

  const blocked = await requireHuman(req, body, 'pay');
  if (blocked) return blocked;

  const base = Number(body.amount_cents);
  if (!Number.isInteger(base) || base < MIN_CENTS || base > MAX_CENTS) {
    return NextResponse.json({ error: `Amount must be between $${(MIN_CENTS / 100).toFixed(2)} and $${(MAX_CENTS / 100).toLocaleString('en-US')}.` }, { status: 400 });
  }
  const name = clip(body.customer_name, 120);
  const email = clip(body.customer_email, 200);
  if (!name || !EMAIL_RE.test(email)) return NextResponse.json({ error: 'Name and a valid email are required.' }, { status: 400 });

  const total = base + Math.round(base * STRIPE_FEE_RATE) + STRIPE_FIXED;
  try {
    const stripe = new Stripe(secret);
    const intent = await stripe.paymentIntents.create({
      amount: total,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      receipt_email: email,
      description: `Crestwell Travel Services payment${clip(body.booking_ref, 60) ? ` — ref ${clip(body.booking_ref, 60)}` : ''}`,
      metadata: {
        source: 'crestwellgetaways.com/pay',
        customer_name: name,
        customer_email: email,
        customer_phone: clip(body.customer_phone, 40),
        booking_ref: clip(body.booking_ref, 60),
        trip_name: clip(body.trip_name, 120),
        base_amount_cents: String(base),
        notes: clip(body.notes, 200),
      },
    });
    return NextResponse.json({ clientSecret: intent.client_secret });
  } catch (e) {
    console.error('[pay/intent] Stripe error:', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'Could not start the payment. Please try again.' }, { status: 502 });
  }
}
