# Launch checklist

Run this once, right before the site goes live. `/lz-site:ship` walks through it and writes `LAUNCH.md`.

## 1. Automated gate
- [ ] **auto** `node tools/audit.mjs <site> --strict --external` passes: no errors, no warnings (placeholders and demo-mode forms count as warnings), external links reachable.
- [ ] **auto** Lighthouse thresholds met on every page (see `lz-audit.config.json`).

## 2. Content
- [ ] **manual** Every fact on the site matches the brief and was confirmed by the client: prices, hours, address, phone, email, services, guarantees.
- [ ] **manual** No invented reviews, numbers or logos. Reviews shown are real and used with permission.
- [ ] **manual** Spelling and grammar checked by a native speaker of the site's language.
- [ ] **manual** Every call to action leads somewhere that works (phone link dials, email link opens, form sends).

## 3. Contact form
- [ ] **manual** `data-demo` removed; `action` points to the live endpoint.
- [ ] **manual** A test message from the live site arrives at the client's inbox, not in spam, with a working Reply-To.
- [ ] **manual** The thank-you state or page works with and without JavaScript.

## 4. Legal and privacy
- [ ] **manual** Business identification on the site (for Poland see [legal-poland.md](../legal-poland.md)).
- [ ] **manual** Privacy policy is specific to this business and lists every recipient of personal data (hosting, email, form service, analytics).
- [ ] **manual** Cookies: either none beyond strictly necessary, or a consent mechanism that blocks non-essential cookies until the visitor agrees.
- [ ] **manual** Fonts, icons, photos and illustrations: licence or permission recorded for each.

## 5. Technical
- [ ] **manual** Production domain on HTTPS; `http://` and `www`/non-`www` redirect to the canonical origin with a 301.
- [ ] **manual** Missing URLs return the custom `404.html` with HTTP status 404 (not 200).
- [ ] **manual** If the site replaces an old one: old URLs redirect (301) to the matching new pages.
- [ ] **manual** Favicon and Open Graph image show correctly when the link is shared (test in a messenger).
- [ ] **manual** Checked on one real iPhone and one real Android phone.

## 6. After launch
- [ ] **manual** Google Search Console (and Bing Webmaster Tools if relevant): domain verified, sitemap submitted.
- [ ] **manual** Google Business Profile links to the site; name, address and phone match.
- [ ] **manual** Client has the files or repository, hosting access and a short note on how to change prices and hours.
- [ ] **manual** Re-run the audit a week later on the live URL with any analytics or embeds that were added.
