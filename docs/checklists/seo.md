# SEO checklist

## Every page
- [ ] **auto** (`seo`) Unique `<title>`, 10 to 60 characters, main topic first, brand last.
- [ ] **auto** (`seo`) Unique meta description, 50 to 160 characters, written to earn the click.
- [ ] **auto** (`seo`) Exactly one `<h1>`, and it says what the page is about.
- [ ] **auto** (`seo`) Absolute canonical URL pointing to the page itself.
- [ ] **auto** (`seo`) Open Graph `og:title`, `og:description`, `og:image` (absolute, 1200x630), `og:url`, `og:type`.
- [ ] **auto** (`seo`) Viewport meta present and zoom not blocked.
- [ ] **auto** (`links`) No broken internal links, anchors or assets.
- [ ] **manual** The main service and location appear in the `<h1>` and the first paragraph, in the words customers search with.

## Site
- [ ] **auto** (`seo`) `robots.txt` exists, does not block the site, and points to the sitemap.
- [ ] **auto** (`seo`) `sitemap.xml` lists every indexable page with absolute URLs on the production domain.
- [ ] **auto** (`seo`) Pages that should not be indexed (404, thank-you) have `noindex` and are listed in `noindexPages` in `lz-audit.config.json`.
- [ ] **auto** (`seo`) JSON-LD parses.
- [ ] **manual** JSON-LD type fits the business (`LocalBusiness` or a subtype for local businesses) and every value matches what is visible on the page. Validate at https://validator.schema.org.
- [ ] **manual** Name, address and phone are identical on the site, in the JSON-LD and in the Google Business Profile.
- [ ] **manual** After launch: the domain is verified in Google Search Console and the sitemap submitted.

## Content
- [ ] **auto** (`content`) No placeholder text left.
- [ ] **manual** Each page answers the questions customers actually ask (use the FAQ from the brief).
- [ ] **manual** No hidden text, keyword lists or doorway pages for neighbouring towns.
