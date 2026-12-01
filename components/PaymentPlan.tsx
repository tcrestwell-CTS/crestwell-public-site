'use client';
import { useState } from 'react';
import { buildPaymentSchedule, finalPaymentDate } from '@/lib/payment-schedule';

type Opt = { id: string; name: string; price: number; sold_out: boolean };

const money = (n: number, c: string) => new Intl.NumberFormat('en-US', { style: 'currency', currency: c, minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
const day = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// Illustrative schedule for "if you reserved today", using the same rules as the booking flow:
// deposit now, equal monthly payments, final balance due 30 days before departure.
export default function PaymentPlan({ options, taxes, deposit, departDate, currency }: {
  options: Opt[]; taxes: number; deposit: number; departDate: string; currency: string;
}) {
  const open = options.filter((o) => !o.sold_out);
  const [id, setId] = useState(open[0]?.id ?? '');
  const sel = open.find((o) => o.id === id) ?? open[0];
  if (!sel) return null;
  const total = sel.price + taxes;
  const today = new Date().toISOString().slice(0, 10);
  const sched = buildPaymentSchedule(total, deposit, departDate, today, 'monthly');
  const final = finalPaymentDate(departDate);
  const installments = sched.filter((s) => s.payment_type !== 'deposit');
  const monthly = installments.length > 1 ? installments[0].amount : null;

  return (
    <div>
      {open.length > 1 && (
        <label style={{ display: 'block', marginBottom: 14 }}>
          <span style={{ fontSize: 13, color: 'var(--slate)' }}>Accommodation</span>
          <select value={sel.id} onChange={(e) => setId(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 4, padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(13,27,42,.2)', fontSize: 15 }}>
            {open.map((o) => <option key={o.id} value={o.id}>{o.name} — {money(o.price + taxes, currency)} pp</option>)}
          </select>
        </label>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: 12 }}><div style={{ fontSize: 12, color: 'var(--slate)' }}>Reserve today</div><div style={{ fontSize: 22, fontWeight: 700, color: 'var(--navy)' }}>{money(deposit, currency)}</div></div>
        <div style={{ background: '#fff', borderRadius: 10, padding: 12 }}><div style={{ fontSize: 12, color: 'var(--slate)' }}>{monthly ? 'Then about / month' : 'Balance due'}</div><div style={{ fontSize: 22, fontWeight: 700, color: 'var(--navy)' }}>{money(monthly ?? Math.max(total - deposit, 0), currency)}</div></div>
      </div>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {sched.map((s, i) => (
          <li key={i}>{s.payment_type === 'deposit' ? 'Today' : day(s.due_date)}: <strong>{money(s.amount, currency)}</strong>{s.payment_type === 'final_balance' ? ' (final balance)' : ''}</li>
        ))}
      </ul>
      <p style={{ fontSize: 13, color: 'var(--slate)', margin: '12px 0 0' }}>
        Per person, if you reserve today. Final payment is due {day(final)} (30 days before departure). Your exact schedule is confirmed when you register; dates shift with your sign-up day.
      </p>
    </div>
  );
}
