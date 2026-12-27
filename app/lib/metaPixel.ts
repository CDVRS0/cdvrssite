// Browser-only marketing consent and narrowly scoped Meta events.
export type MarketingChoice = "unset" | "accepted" | "rejected";
const KEY = "cdvrs-marketing-consent-v2";
const CHANGE = "cdvrs-marketing-consent-change";
const PIXEL_ID = "626387466889721";
const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
let temporary: MarketingChoice = "unset";

type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: (...args: unknown[]) => void;
  loaded: boolean;
  version: string;
};
type PixelWindow = Window & { fbq?: Pixel; _fbq?: Pixel };
let active = false;
let pageTracked = false;
let initialized = false;
export function getMarketingChoice(): MarketingChoice {
  if (typeof window === "undefined") return "unset";
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return temporary;
    const parsed = JSON.parse(raw);
    if (typeof parsed.expires !== "number" || parsed.expires <= Date.now()) return "unset";
    return parsed.choice === "accepted" || parsed.choice === "rejected" ? parsed.choice : "unset";
  } catch { return temporary; }
}
export function subscribeMarketingChoice(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}
function clearMarketingCookies() {
  for (const name of ["_fbp", "_fbc"]) {
    const value = name + "=; Max-Age=0; Path=/; SameSite=Lax";
    document.cookie = value;
    if (location.hostname === "cdvrswrld.com" || location.hostname.endsWith(".cdvrswrld.com")) {
      document.cookie = value + "; Domain=.cdvrswrld.com";
    }
  }
}
export function setMarketingChoice(choice: "accepted" | "rejected") {
  temporary = choice;
  // Server-side advertising events require the same explicit opt-in.
  document.cookie = `${KEY}=${choice}; Max-Age=${SIX_MONTHS / 1000}; Path=/; SameSite=Lax; Secure`;
  try { localStorage.setItem(KEY, JSON.stringify({ choice, expires: Date.now() + SIX_MONTHS })); } catch { /* Session choice still applies. */ }
  if (choice === "rejected") {
    suspendMetaPixel();
    clearMarketingCookies();
  }
  window.dispatchEvent(new Event(CHANGE));
}
export function suspendMetaPixel() {
  const w = window as PixelWindow;
  if (active && w.fbq) w.fbq("consent", "revoke");
  active = false;
  pageTracked = false;
}
function initializePixel() {
  if (initialized) return;
  const w = window as PixelWindow;
  if (!w.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }) as Pixel;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    w.fbq = fbq;
    w._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    script.id = "cdvrs-meta-pixel";
    document.head.appendChild(script);
  }
  w.fbq("consent", "grant");
  w.fbq("set", "autoConfig", false, PIXEL_ID);
  w.fbq("init", PIXEL_ID);
  initialized = true;
  active = true;
}
function isNoPressurePage() {
  return (location.hostname === "www.cdvrswrld.com" || location.hostname === "cdvrswrld.com") && location.pathname.replace(/\/$/, "") === "/no-pressure";
}
export function syncMetaPixel() {
  if (getMarketingChoice() !== "accepted" || !isNoPressurePage()) {
    suspendMetaPixel();
    if (getMarketingChoice() !== "accepted") clearMarketingCookies();
    return;
  }
  initializePixel();
  const fbq = (window as PixelWindow).fbq;
  if (!active) {
    fbq?.("consent", "grant");
    active = true;
  }
  if (!pageTracked) {
    fbq?.("trackSingle", PIXEL_ID, "PageView");
    pageTracked = true;
  }
}
// Never transmit the form payload, fields, email, name, age or submission ID.
export function trackNoPressureLead() {
  if (getMarketingChoice() !== "accepted" || !isNoPressurePage()) return;
  syncMetaPixel();
  (window as PixelWindow).fbq?.("trackSingle", PIXEL_ID, "Lead");
}
