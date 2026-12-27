// TikTok advertising measurement: explicit opt-in, production site only.
import { getMarketingChoice } from "./metaPixel";

const PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
const HOSTS = new Set(["www.cdvrswrld.com", "cdvrswrld.com"]);
const METHODS = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"] as const;
type Queue = unknown[][] & Record<string, unknown>;
type TikTok = Queue & Record<(typeof METHODS)[number], (...args: unknown[]) => void>;
type TikTokWindow = Window & { TiktokAnalyticsObject?: string; ttq?: TikTok };
let active = false;
let lastPath = "";
let initialized = false;
const noPressure = () => location.pathname.replace(/\/$/, "") === "/no-pressure";
const allowed = () => typeof window !== "undefined" && !!PIXEL_ID && HOSTS.has(location.hostname) && getMarketingChoice() === "accepted";
const pixel = () => (window as TikTokWindow).ttq;
function clearCookies() {
  for (const name of ["_ttp", "_tt_enable_cookie", "ttclid", "_ttclid"]) {
    const cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";
    document.cookie = cookie;
    if (HOSTS.has(location.hostname)) document.cookie = cookie + "; Domain=.cdvrswrld.com";
  }
}
function init() {
  if (initialized || !PIXEL_ID) return;
  const w = window as TikTokWindow;
  w.TiktokAnalyticsObject = "ttq";
  const queue = (w.ttq || []) as TikTok;
  const defer = (target: Queue, method: string) => {
    target[method] = (...args: unknown[]) => target.push([method, ...args]);
  };
  queue.methods = [...METHODS];
  queue.setAndDefer = defer;
  for (const method of METHODS) defer(queue, method);
  queue.instance = (id: string) => {
    const instances = queue._i as Record<string, Queue>;
    const instance = instances[id] || ([] as unknown as Queue);
    for (const method of METHODS) defer(instance, method);
    return instance;
  };
  queue.load = (id: string, options: Record<string, unknown> = {}) => {
    const src = "https://analytics.tiktok.com/i18n/pixel/events.js";
    const instance = [] as unknown as Queue;
    instance._u = src;
    queue._i = { ...((queue._i || {}) as Record<string, Queue>), [id]: instance };
    queue._t = { ...((queue._t || {}) as Record<string, number>), [id]: Date.now() };
    queue._o = { ...((queue._o || {}) as Record<string, unknown>), [id]: options };
    const script = document.createElement("script");
    script.id = "cdvrs-tiktok-pixel";
    script.async = true;
    script.src = src + "?sdkid=" + encodeURIComponent(id) + "&lib=ttq";
    document.head.appendChild(script);
  };
  w.ttq = queue;
  queue.grantConsent();
  queue.enableCookie();
  (queue.load as (id: string) => void)(PIXEL_ID);
  initialized = true;
  active = true;
}
function sendEvent(event: "ViewContent" | "Lead") {
  if (!allowed() || !active || !noPressure()) return;
  const event_id = crypto.randomUUID();
  pixel()?.track(event, {}, { event_id });
  // Send the same identifier for browser/server deduplication. No form data.
  const clickId = new URLSearchParams(location.search).get("ttclid");
  void fetch("/api/tiktok-events", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, event_id, ...(clickId ? { ttclid: clickId } : {}) }),
    keepalive: true,
  }).catch(() => { /* Tracking errors must never interrupt the application. */ });
}
export function syncTikTokPixel() {
  if (typeof window === "undefined") return;
  if (!allowed()) {
    if (active) {
      pixel()?.revokeConsent();
      pixel()?.disableCookie();
    }
    if (initialized || HOSTS.has(location.hostname)) clearCookies();
    active = false;
    lastPath = "";
    return;
  }
  init();
  if (!active) {
    pixel()?.grantConsent();
    pixel()?.enableCookie();
    active = true;
  }
  if (lastPath !== location.pathname) {
    lastPath = location.pathname;
    pixel()?.page();
    if (noPressure()) sendEvent("ViewContent");
  }
}
export function trackTikTokLead() {
  if (!allowed() || !noPressure()) return;
  syncTikTokPixel();
  sendEvent("Lead");
}
