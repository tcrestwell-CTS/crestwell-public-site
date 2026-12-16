"use client";
import { useEffect, useRef } from "react";

// Cloudflare Turnstile checkbox. Each form passes a stable `action`, which the server checks on verification.
// onToken gets the one-time token, or "" when it expires or errors. Change `resetSignal` to get a fresh token
// (tokens are single use, so call this after every submit attempt).
type Api = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id?: string) => void };
declare global { interface Window { turnstile?: Api } }

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
// Public site key for the existing Cloudflare widget (safe to ship; the secret key stays on the server).
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAGx8uRCBXah6MYDF";

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    const s = existing ?? Object.assign(document.createElement("script"), { src: SRC, async: true, defer: true });
    s.addEventListener("load", () => resolve());
    s.addEventListener("error", () => reject(new Error("Turnstile failed to load")));
    if (!existing) document.head.appendChild(s);
  });
}

export default function TurnstileWidget({ onToken, action, resetSignal = 0 }: { onToken: (t: string) => void; action: string; resetSignal?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useEffect(() => {
    if (!SITE_KEY) return;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !box.current || !window.turnstile) return;
      id.current = window.turnstile.render(box.current, {
        sitekey: SITE_KEY,
        action,
        "response-field": false,
        callback: (t: string) => cb.current(t),
        "expired-callback": () => cb.current(""),
        "error-callback": () => cb.current(""),
      });
    }).catch(() => cb.current(""));
    return () => { cancelled = true; if (id.current && window.turnstile) window.turnstile.remove(id.current); id.current = null; };
  }, [action]);

  useEffect(() => {
    if (resetSignal > 0 && id.current && window.turnstile) { cb.current(""); window.turnstile.reset(id.current); }
  }, [resetSignal]);

  if (!SITE_KEY) return null;
  return <div ref={box} className="my-4 flex justify-center" />;
}
