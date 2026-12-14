import assert from "node:assert/strict";
import { test } from "node:test";

// Run against `npm run build && npm start` (or set SITE_TEST_URL).
const base = process.env.SITE_TEST_URL || "http://localhost:3000";
const origin = "https://www.cdvrswrld.com";

test("legacy homepage links permanently redirect without loops", async () => {
  for (const [query, target] of [
    ["section=contact", "/contact"],
    ["section=bio", "/about"],
    ["section=music", "/music"],
    ["section=cdvrswrld", "/cdvrswrld"],
    ["section=socials", "/#socials"],
    ["section=unknown", "/"],
    ["section=", "/"],
    ["section=__proto__", "/"],
    ["section=contact&section=bio", "/contact"],
  ]) {
    const response = await fetch(`${base}/?${query}`, { redirect: "manual" });
    assert.equal(response.status, 308, query);
    const location = new URL(response.headers.get("location"), base);
    assert.equal(location.pathname + location.search + location.hash, target);
    assert.equal((await fetch(location)).status, 200);
  }
  const head = await fetch(`${base}/?section=contact&utm_source=test`, {
    method: "HEAD", redirect: "manual",
  });
  assert.equal(head.status, 308);
  assert.equal(new URL(head.headers.get("location"), base).search, "?utm_source=test");
});

test("canonical pages and tracking variants retain clean canonical URLs", async () => {
  for (const path of ["/", "/about", "/music", "/videos", "/events", "/no-pressure", "/sports", "/contact", "/cdvrswrld", "/shop", "/archive"]) {
    const response = await fetch(`${base}${path}?utm_source=test`, { redirect: "manual" });
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    assert.equal(canonicals.length, 1, path);
    assert.equal(new URL(canonicals[0][1]).href, new URL(path, origin).href, path);
    assert.match(html, /<meta name="robots" content="index, follow"/);
  }
  // Functional contact parameters must remain usable; they are not legacy selectors.
  assert.equal((await fetch(`${base}/contact?type=engineering`, { redirect: "manual" })).status, 200);
  assert.equal((await fetch(`${base}/?utm_source=test`, { redirect: "manual" })).status, 200);
});

test("sitemap lists only clean canonical URLs and robots allows recrawling", async () => {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
  assert.equal(urls.length, 14);
  for (const slug of ["southbound", "peace-vs-chaos", "5am"]) {
    assert.ok(urls.some(url => url.pathname === `/music/${slug}`));
  }
  for (const url of urls) {
    assert.equal(url.origin, origin);
    assert.equal(url.search, "");
    assert.equal(url.hash, "");
  }
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/www\.cdvrswrld\.com\/sitemap.xml/);
  assert.doesNotMatch(robots, /Disallow: \/\?/);
});
