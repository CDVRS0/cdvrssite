# CDVRS search improvements — 14 December 2026

## Search Console exclusions

Reviewed the `sc-domain:cdvrswrld.com` property. The Page indexing report was
last updated on **11 December 2026**, before today's redirect deployment.
It reported 1 indexed URL and 15 excluded URLs across the entire domain,
including the separate beatstore subdomain:

| Reason | Count | URLs / finding |
| --- | --- | --- |
| Blocked by robots.txt | 1 | `https://beats.cdvrswrld.com/account` — expected for an account page; do not unblock. |
| Discovered – currently not indexed | 9 | Artist pages `/about`, `/archive`, `/cdvrswrld`, `/contact`, `/events`, `/no-pressure`, `/shop`, `/sports`, `/videos`; last crawl shown as N/A. |
| Crawled – currently not indexed | 5 | Artist `/music` (last crawled 2 November 2026); beatstore `/`, `/beats/alarm`, `/beats/stars-2`, `/faq` (July–September crawls). |

This report does not show a robots block or a canonical error affecting the
artist pages. Discovery and indexing are separate: a sitemap submission does
not guarantee indexing. The beatstore findings belong to its own release and
should be reassessed there, rather than changing its account crawl rules.

## Implemented on the artist site

- Clear official homepage title, description, and Cameron Dankwa introduction.
- Server-rendered Person JSON-LD using the existing stable artist identifier;
  verified Apple Music artist link added alongside the existing profiles.
- Homepage WebSite JSON-LD declaring CDVRS, with CDVRSWRLD as an alternate name.
- Descriptive footer links to artist, music, video, contact and project pages.
- Three curated release pages: `/music/southbound`, `/music/peace-vs-chaos`,
  `/music/5am`, with local artwork, tracklists, listening links, available
  sourced credits, music videos or press coverage, and related-release links.
- Self-canonical release metadata, MusicAlbum/MusicRecording data and
  breadcrumb markup. These describe the content; they do not promise a Google
  music rich result, knowledge panel or sitelinks.
- Release pages linked from the catalogue and included in the XML sitemap.

## Release facts and profile scope

Track names, ordering, durations and Apple Music track links were checked
against Apple's public lookup API on 14 December 2026, using collection IDs
`6773625550`, `6815326494` and `1896200031` with `entity=song&country=gb`.
Release dates and EP/single labels retain the artist's existing catalogue
values (platform reissues can differ). Credits use the site's existing
Muso-sourced catalogue, without inventing missing roles. Existing SOUTHBOUND
press links are retained.

The Apple lookup confirms artist ID `1888536908` as CDVRS. Spotify, YouTube,
Instagram and TikTok destinations retain the site's existing official links.
Changing backlinks on Spotify for Artists, Apple Music for Artists, YouTube,
Instagram or the label website is a separate account edit; this release does
not claim to have changed those profiles. They should consistently point to
`https://www.cdvrswrld.com/` wherever the platform supports a website link.

## Validation

Run `npm run build`, `npm run lint`, then start the built site and run:

```sh
SITE_TEST_URL=http://localhost:3128 node --test tests/indexing.test.mjs tests/seo.test.mjs
```

The HTTP checks validate all original canonicals, legacy redirects, the
expanded sitemap, artist/site graph, release metadata and track data,
discovery links, and unknown-release 404 responses.

After deployment, inspect `/music` and `/about` in Search Console and request
indexing if their live tests pass. Submit the updated sitemap. The exclusion
counts will only change after Google's reporting and crawl systems update.
