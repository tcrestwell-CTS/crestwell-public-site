// Welcome email for new Crestwell Travel Club members.
// Table-based, inline-styled, 600px: renders consistently in Gmail, Outlook and Apple Mail.

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

const NAVY = '#0d1b2a';
const GOLD = '#c9a84c';
const INK = '#1f2937';
const MUTED = '#6b7280';
const LINE = '#e8e4d8';
const BASE = 'https://crestwellgetaways.com';
const utm = 'utm_source=travel-club&utm_medium=email&utm_campaign=welcome';

export function travelClubWelcomeHtml(firstName?: string | null): string {
  const name = esc((firstName || '').trim() || 'there');
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

  const perk = (title: string, body: string) => `
    <tr>
      <td style="padding:14px 0;border-top:1px solid ${LINE};font-family:${font};">
        <div style="font-size:15px;font-weight:600;color:${NAVY};line-height:1.3;">${title}</div>
        <div style="font-size:14px;color:${MUTED};line-height:1.55;padding-top:3px;">${body}</div>
      </td>
    </tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>Welcome to the Crestwell Travel Club</title>
</head>
<body style="margin:0;padding:0;background:#f4f2ec;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">You're in. First notice of new trips, plus ideas for where to go next.&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec;">
    <tr><td align="center" style="padding:28px 14px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;">
        <tr><td style="background:${NAVY};padding:22px 32px;font-family:Georgia,'Times New Roman',serif;">
          <span style="color:${GOLD};font-size:20px;letter-spacing:0.04em;">Crestwell</span>
          <span style="color:#ffffff;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;padding-left:10px;opacity:0.75;">Travel Club</span>
        </td></tr>
        <tr><td style="height:3px;line-height:3px;font-size:0;background:${GOLD};">&nbsp;</td></tr>

        <tr><td style="padding:40px 32px 8px;font-family:${font};">
          <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:30px;line-height:1.2;color:${NAVY};">Welcome aboard, ${name}.</h1>
          <p style="margin:16px 0 0;font-size:16px;line-height:1.65;color:${INK};">You're now part of the Crestwell Travel Club. We'll keep this short and useful: new trips and departures first, then ideas worth saving.</p>
        </td></tr>

        <tr><td style="padding:20px 32px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${perk('First notice of new trips', 'Hear about new departures and group trips before they reach everyone else.')}
            ${perk('Destination ideas', 'Cruise, resort and international inspiration matched to how you like to travel.')}
            ${perk('Offers, when we have them', 'Promotions from our supplier partners, sent only when they&rsquo;re worth your time.')}
            <tr><td style="border-top:1px solid ${LINE};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr>
          </table>
        </td></tr>

        <tr><td align="left" style="padding:20px 32px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="background:${NAVY};border-radius:2px;">
              <a href="${BASE}/trips?${utm}" style="display:inline-block;padding:14px 28px;font-family:${font};font-size:14px;font-weight:600;letter-spacing:0.04em;color:#ffffff;text-decoration:none;">Explore featured trips &rarr;</a>
            </td>
          </tr></table>
        </td></tr>

        <tr><td style="padding:16px 32px 36px;font-family:${font};font-size:15px;line-height:1.65;color:${INK};">
          Already have a trip in mind? <a href="${BASE}/request-quote?source=travel-club-welcome&${utm}" style="color:${NAVY};font-weight:600;text-decoration:underline;">Request a free quote</a> or just reply to this email and tell us where you'd like to go.
          <p style="margin:24px 0 0;">Tim Crestwell<br><span style="color:${MUTED};">Crestwell Travel Services &middot; 888.508.6893</span></p>
        </td></tr>

        <tr><td style="background:#faf8f3;padding:20px 32px;font-family:${font};font-size:12px;line-height:1.6;color:${MUTED};">
          You're receiving this because you joined the Crestwell Travel Club at crestwellgetaways.com. To stop receiving emails, just reply with &ldquo;unsubscribe&rdquo;.<br>Questions? <a href="mailto:info@crestwellgetaways.com" style="color:${MUTED};text-decoration:underline;">info@crestwellgetaways.com</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
