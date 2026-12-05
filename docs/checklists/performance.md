# Performance checklist

Targets (Lighthouse, mobile profile, which simulates a mid-range phone on a slow 4G connection): performance 90 or more, Largest Contentful Paint under 2.5 s, Cumulative Layout Shift under 0.1, Total Blocking Time under 200 ms.

## Images
- [ ] **auto** (`seo`) Every `<img>` has `width` and `height` (prevents layout shift).
- [ ] **auto** (`lighthouse`) Images in modern formats and properly sized.
- [ ] **manual** Images prepared with `tools/optimize-images.mjs`; `sizes` matches the rendered width.
- [ ] **manual** The hero (LCP) image is not lazy-loaded and has `fetchpriority="high"`.
- [ ] **manual** No single image over 200 KB unless there is a reason.

## Fonts
- [ ] **manual** System fonts, or at most two self-hosted WOFF2 files (variable fonts count as one).
- [ ] **manual** `font-display: swap`; the font used above the fold is preloaded with `crossorigin`.
- [ ] **manual** No Google Fonts `<link>` (privacy and an extra connection).

## CSS and JavaScript
- [ ] **auto** (`lighthouse`) No render-blocking resources besides the one stylesheet.
- [ ] **manual** Scripts use `defer`. No jQuery, sliders or animation libraries for things CSS does.
- [ ] **manual** CSS for components that are not used has been removed.

## Third parties
- [ ] **manual** Every external request is listed in the brief with a reason. Maps and videos use a click-to-load placeholder ("facade") instead of loading the embed with the page.
- [ ] **manual** Analytics, if any, is lightweight and its consent requirements are handled.

## Hosting
- [ ] **manual** HTTPS with HTTP/2 or HTTP/3.
- [ ] **manual** Compression (gzip or Brotli) on for HTML, CSS, JS, SVG.
- [ ] **manual** Long cache lifetime for fonts and images; short or revalidated for HTML and CSS unless file names are versioned.
