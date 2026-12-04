'use client';
import { OPEN_SETTINGS_EVENT } from '@/lib/consent';

// Withdrawal / change control, shown in the footer on every page.
export default function CookieSettingsLink({ style }: { style?: React.CSSProperties }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', textDecoration: 'none', ...style }}>
      Cookie Settings
    </button>
  );
}
