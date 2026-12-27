"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { trackNoPressureLead } from "../lib/metaPixel";
import { trackTikTokLead } from "../lib/tiktokPixel";

const FORM_ID = "MekVWl";
const FORM_URL = "https://tally.so/r/MekVWl";
const EMBED_URL = "https://tally.so/embed/MekVWl?alignLeft=1&dynamicHeight=1";
const CAMPAIGN_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export default function NoPressureApplication() {
  const frame = useRef<HTMLIFrameElement>(null);
  const seen = useRef(new Set<string>());
  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    function onMessage(event: MessageEvent) {
      if (event.origin !== "https://tally.so" || event.source !== iframe?.contentWindow) return;
      let message: { event?: string; payload?: { formId?: string; id?: string; height?: number } | number };
      try { message = typeof event.data === "string" ? JSON.parse(event.data) : event.data; } catch { return; }
      if (!message || typeof message !== "object") return;
      const payload = message.payload;
      if (message.event === "Tally.FormHeight") {
        const height = typeof payload === "number" ? payload : payload?.height;
        if (typeof height === "number" && Number.isFinite(height) && height >= 150 && height <= 5000) {
          iframe!.style.height = Math.ceil(height) + "px";
        }
      }
      if (message.event !== "Tally.FormSubmitted" || !payload || typeof payload !== "object" || payload.formId !== FORM_ID || typeof payload.id !== "string" || !payload.id || seen.current.has(payload.id)) return;
      seen.current.add(payload.id);
      // Deliberately discard every answer: only a generic Lead event leaves this site.
      trackNoPressureLead();
      try { trackTikTokLead(); } catch { /* Advertising must never disrupt a successful application. */ }
    }
    window.addEventListener("message", onMessage);
    const url = new URL(EMBED_URL);
    const params = new URLSearchParams(window.location.search);
    // Forward campaign labels only, never fbclid, names, emails or other query data.
    for (const key of CAMPAIGN_PARAMS) {
      const value = params.get(key);
      if (value && /^[a-z0-9_. -]{1,100}$/i.test(value)) url.searchParams.set(key, value);
    }
    iframe.src = url.toString();
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <section id="apply" aria-labelledby="no-mic-heading" className="scroll-mt-28 border-t border-[rgb(var(--foreground))]/10 px-6 py-16 sm:px-10 md:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div className="lg:sticky lg:top-32">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[rgb(var(--accent))]">No Pressure presents</p>
          <h2 id="no-mic-heading" className="mt-4 font-mono text-5xl font-black uppercase leading-none sm:text-7xl">NO MIC.</h2>
          <p className="mt-6 text-xl font-bold">Your sound. Your identity.</p>
          <p className="mt-4 max-w-md leading-8 text-[rgb(var(--muted))]">We&apos;re looking for emerging artists to create an original record and showcase their sound through our performance platform.</p>
          <p className="mt-4 max-w-md leading-8 text-[rgb(var(--muted))]">Apply to be part of the next No Pressure session. Tell us about yourself, your sound and where we can hear your music.</p>
          <p className="mt-8 text-xs leading-6 text-[rgb(var(--muted))]">We use your details to review your application and contact you about it. You can apply without accepting optional marketing cookies. Read our <Link href="/privacy" className="underline underline-offset-4">privacy notice</Link>.</p>
        </div>
        <div className="min-w-0 overflow-hidden border border-neutral-300 bg-white text-black">
          <iframe ref={frame} title="No Pressure artist application — Tally form" width="100%" height="1300" loading="lazy" referrerPolicy="no-referrer" className="block w-full border-0 bg-white" />
          <p className="border-t border-neutral-200 p-4 text-center text-xs text-neutral-700">Form not loading? <a className="font-bold underline underline-offset-2" href={FORM_URL} target="_blank" rel="noopener noreferrer">Open the application in Tally ↗</a></p>
        </div>
      </div>
    </section>
  );
}
