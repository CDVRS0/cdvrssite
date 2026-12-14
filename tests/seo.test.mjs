import assert from "node:assert/strict";
import { test } from "node:test";

const base = process.env.SITE_TEST_URL || "http://localhost:3000";
const origin = "https://www.cdvrswrld.com";
const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(match => {
  const data = JSON.parse(match[1]);
  return data["@graph"] || [data];
});

test("homepage identifies the official artist and website in server-rendered HTML", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>CDVRS — Official Website \| Recording Artist &amp; Producer<\/title>/);
  assert.match(html, /I’m Cameron Dankwa, the UK recording/);
  const data = schemas(html);
  const artist = data.find(item => item["@type"] === "Person");
  const website = data.find(item => item["@type"] === "WebSite");
  assert.equal(artist.name, "Cameron Dankwa");
  assert.equal(artist.alternateName, "CDVRS");
  assert.ok(artist.sameAs.includes("https://music.apple.com/gb/artist/cdvrs/1888536908"));
  assert.equal(website.name, "CDVRS");
  assert.equal(website.url, `${origin}/`);
  assert.equal(website.about["@id"], artist["@id"]);
  for (const path of ["/about", "/music", "/contact", "/videos", "/no-pressure", "/sports", "/music/southbound"]) {
    assert.ok(html.includes(`href="${path}"`), path);
  }
});

test("release pages expose consistent metadata, factual tracks and linked album schema", async () => {
  const musicHtml = await (await fetch(`${base}/music`)).text();
  const titles = new Set();
  for (const [slug, title, tracks] of [
    ["southbound", "SOUTHBOUND", ["Reflect", "Southbound", "Bake"]],
    ["peace-vs-chaos", "PEACE VS CHAOS", ["PEACE VS CHAOS"]],
    ["5am", "5AM", ["5AM", "5AM (SPED UP)", "5AM (SLOWED & REVERBED)"]],
  ]) {
    const path = `/music/${slug}`;
    assert.ok(musicHtml.includes(`href="${path}"`), path);
    const response = await fetch(`${base}${path}?utm_source=seo-check`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-robots-tag"), null);
    const html = await response.text();
    assert.match(html, /<meta name="robots" content="index, follow"/);
    assert.equal([...html.matchAll(/<link rel="canonical"/g)].length, 1);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}"`));
    const pageTitle = html.match(/<title>(.*?)<\/title>/s)[1];
    assert.ok(pageTitle.includes(title));
    assert.ok(!titles.has(pageTitle));
    titles.add(pageTitle);
    const graph = schemas(html);
    const album = graph.find(item => item["@type"] === "MusicAlbum");
    const artist = graph.find(item => item["@type"] === "Person");
    assert.equal(album.name, title);
    assert.equal(album.url, `${origin}${path}`);
    assert.equal(album.byArtist["@id"], artist["@id"]);
    assert.equal(album.numTracks, tracks.length);
    assert.deepEqual(album.track.itemListElement.map(item => item.item.name), tracks);
    for (const item of album.track.itemListElement) {
      assert.equal(item.item.inAlbum["@id"], album["@id"]);
      assert.match(item.item.duration, /^PT\d+S$/);
      assert.ok(item.item.sameAs.startsWith("https://music.apple.com/"));
      assert.ok(html.includes(item.item.name.replaceAll("&", "&amp;")));
    }
    const breadcrumb = graph.find(item => item["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement.at(-1).item, album.url);
    assert.equal(graph.find(item => item["@type"] === "WebPage").mainEntity["@id"], album["@id"]);
    for (const url of album.sameAs) assert.ok(html.includes(`href="${url}"`));
  }
  assert.equal((await fetch(`${base}/music/not-a-release`)).status, 404);
});
