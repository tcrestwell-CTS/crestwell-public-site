// Client-safe formatting helpers (no Node imports).
export const money = (n: number | null | undefined, cur = 'USD') =>
  n == null ? null : new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);

export const fmtDate = (d: string | null | undefined, opts: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric' }) =>
  d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', opts) : null;

export const nights = (a: string | null, b: string | null) =>
  a && b ? Math.round((+new Date(b + 'T12:00:00') - +new Date(a + 'T12:00:00')) / 86400000) : null;
