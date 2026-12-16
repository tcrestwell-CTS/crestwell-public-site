# Cloudflare Turnstile on public forms

The widget already exists in Cloudflare. Its public site key (`0x4AAAAAAGx8uRCBXah6MYDF`) is the default in `components/TurnstileWidget.tsx`; set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel only to override it. The widget must list `crestwellgetaways.com` and `www.crestwellgetaways.com` as domains.

Secret key: add it in Vercel as `TURNSTILE_SECRET_KEY` (server only, never `NEXT_PUBLIC_`), then redeploy. Do not paste it into chat, code or git. Until it is set the server check is skipped (the box still shows), so forms keep working during rollout.

Optional env: `TURNSTILE_HOSTNAMES` (comma separated; default `crestwellgetaways.com,www.crestwellgetaways.com`; localhost is never allowed). `TURNSTILE_ALLOW_TEST_KEYS=1` is for local testing with Cloudflare's test keys only; never set it in production.

## What is protected (form -> route -> action)
| Form | Route | Action |
|---|---|---|
| /contact | /api/contact | contact |
| /request-quote, /plan, /veterans, /journey-of-honor | /api/quote | quote |
| /signature-experiences | /api/signature-request | signature_request |
| /travel-club | /api/travel-club | travel_club |
| /win | /api/win-entry | win_entry |
| Newsletter section, LeadMagnetForm | /api/lead-magnet | lead_magnet |
| /vacations-by-rail brochure | /api/rail-brochure | rail_brochure |
| /the-circle | /api/circle-join | circle_join |
| /car-rental | /api/car-rental | car_rental |
| /pay (card) | /api/pay/intent | pay |

The server accepts a token only if Cloudflare says `success`, the `action` matches the route, and the hostname is allowed. Any failure, including a Cloudflare outage, returns 403 (fail closed). Tokens are single use, so each form resets its widget after a submit.

## Not covered
- Payment pages (/pay, /payment) and search forms (cruise, excursions, Amtrak, Triton): not lead forms, and payments go through Stripe.
- `/api/newsletter` (accepts plain form posts) and the native city-page form that posts to `/api/lead-magnet`: no widget in them yet.
- `/api/quote` lets a request with no token through when its Origin is a `*.crestwelltravels.com` storefront, because those pages do not render the widget yet. Origin can be faked by a script, so add the widget to the storefronts and remove that branch.
