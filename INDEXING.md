# Search indexing follow-up

Checked 14 December 2026: the live homepage and `/?section=contact` both
returned the current design and a clean `https://www.cdvrswrld.com` canonical.
The apex hostname already redirected permanently to `www`. Search results
still contained older homepage text and `?section=` variants. That establishes
stale search content, not a broken canonical configuration.

The server now retires homepage `section` selectors with HTTP 308 redirects.
Bio, music, contact and world links go to their current pages; socials goes to
the homepage footer. Unknown or empty selectors go to the homepage. Other
query parameters, including campaign attribution, are preserved. Clean page
canonicals continue to consolidate tracking variants. Robots rules deliberately
allow crawling so search engines can see the redirects and canonical tags.

## Verification

Run `npm run build`, then `npm start` and, in another terminal,
`node --test tests/indexing.test.mjs`. Set `SITE_TEST_URL` to check a deployment.
The checks cover redirects, destinations, tracking parameters, canonical tags,
indexability, robots rules and sitemap URLs.

## After deploying

1. In the verified Google Search Console property for `https://www.cdvrswrld.com/`,
   inspect the homepage and use **Test live URL**, then **Request indexing**.
2. Submit or resubmit `https://www.cdvrswrld.com/sitemap.xml` under Sitemaps.
3. Inspect `https://www.cdvrswrld.com/?section=contact` and
   `https://www.cdvrswrld.com/?section=socials` to verify the permanent redirects.
   Once recrawled, these should be reported as redirect URLs rather than
   standalone indexed pages. Inspect destination pages for Google's selected
   canonical as well as the user-declared canonical.
4. Check the indexing reports after recrawling. Search snippets can retain
   older text until the search engine processes the updated pages; deployment
   alone does not prove the search results have refreshed.

Do not block query URLs in robots.txt or use the removal tool to consolidate
duplicates. Google's guidance recommends permanent redirects and canonical
signals: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls

On 14 December 2026, Search Console confirmed that the homepage was added to
the priority crawl queue and that the sitemap was resubmitted successfully
(11 discovered pages at that time). This confirms submission, not completion
of recrawling or changes to search results. The subsequent exclusion review
and expanded release-page sitemap are documented in `SEO-REVIEW.md`.
