// Stripe publishable key for client payments on crestwellgetaways.com. Required: set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in Vercel.
// There is deliberately no fallback, so a missing or wrong-shaped key disables the card form instead of silently using another account.
const raw = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';
export const STRIPE_PK: string = /^pk_(live|test)_[A-Za-z0-9]+$/.test(raw) ? raw : '';
if (!STRIPE_PK && typeof window !== 'undefined') console.error('[stripe] NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing or invalid; card payments are disabled.');
