"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getMarketingChoice, setMarketingChoice, subscribeMarketingChoice, syncMetaPixel } from "../lib/metaPixel";
import { syncTikTokPixel } from "../lib/tiktokPixel";
const OPEN = "cdvrs-open-cookie-settings";

export function CookieSettingsButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN))} className="cursor-pointer text-left underline underline-offset-4">Cookie settings</button>;
}

export default function CookieConsent() {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribeMarketingChoice, getMarketingChoice, () => "unset" as const);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const sync = () => { syncMetaPixel(); syncTikTokPixel(); };
    sync();
    window.addEventListener("focus", sync);
    const timer = window.setInterval(sync, 30_000);
    return () => { window.removeEventListener("focus", sync); window.clearInterval(timer); };
  }, [choice, pathname, ready]);

  if (!ready || (!open && choice !== "unset")) return null;
  function choose(value: "accepted" | "rejected") {
    setMarketingChoice(value);
    setOpen(false);
  }
  return (
    <section aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-[1000] mx-auto max-w-4xl border border-white/20 bg-[#111111] px-5 py-4 text-white shadow-2xl sm:bottom-5 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <h2 className="text-sm font-bold">Your privacy choices</h2>
          <p className="mt-2 text-xs leading-5 text-neutral-300">We use optional Meta and TikTok marketing cookies to measure advertising, including No Pressure applications. TikTok measures visits across this site. You can reject them and still apply. <Link className="underline underline-offset-2" href="/privacy">Privacy &amp; cookies</Link>.</p>
          {open && choice !== "unset" && <p className="mt-2 text-xs text-neutral-300">Current choice: {choice === "accepted" ? "marketing allowed" : "marketing rejected"}.</p>}
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2 sm:min-w-[300px]">
          <button type="button" onClick={() => choose("rejected")} className="border border-white bg-white px-3 py-3 text-xs font-bold text-black hover:bg-neutral-200">Reject optional</button>
          <button type="button" onClick={() => choose("accepted")} className="border border-white bg-white px-3 py-3 text-xs font-bold text-black hover:bg-neutral-200">Accept optional</button>
          {open && choice !== "unset" && <button type="button" onClick={() => setOpen(false)} className="col-span-2 py-1 text-xs underline">Close settings</button>}
        </div>
      </div>
    </section>
  );
}
