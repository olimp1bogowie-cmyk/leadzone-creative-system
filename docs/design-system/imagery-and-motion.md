# Imagery and motion

## Photos

- Use the client's own photos: the team, the workplace, real work. Stock photos of smiling strangers lower trust for local businesses.
- Every photo needs a source the client has the right to use. Write down who took it.
- Prepare them with `tools/optimize-images.mjs`: AVIF and WebP at several widths, with the right `width`/`height` attributes. Then set `sizes` to the width the image is actually shown at.
- The hero image is the Largest Contentful Paint element on most pages: never `loading="lazy"`, add `fetchpriority="high"`.
- Below-the-fold images: `loading="lazy"` and `decoding="async"`.

## Alt text

- Describe what the image adds in context, in one sentence. "Mechanic adjusting the rear brake of a city bike", not "image" or "bike repair services Fernhaven" (that is keyword stuffing).
- Purely decorative images: `alt=""`.
- Never put text in images that is not also in the HTML.

## Illustrations and icons

- Inline SVG, drawn with `currentColor` or token colors so they follow the palette.
- Decorative icons: `aria-hidden="true" focusable="false"`. Meaningful SVG: `role="img"` and a `<title>` referenced by `aria-labelledby`.
- One icon style per site: same stroke width, corner style and size.
- Do not use icons or illustrations you do not have the rights to. Icon sets with permissive licenses (MIT, ISC, CC0) are fine; keep their license with the project.

## Motion

- Motion should explain (a menu opening, a state changing) or add a small amount of character in one place. It should never delay content.
- Use the duration and easing tokens. They become `0ms` when the user has `prefers-reduced-motion: reduce` set.
- Decorative loops (like the steam in the demo hero) go inside `@media (prefers-reduced-motion: no-preference)`.
- No scroll-jacking, parallax or reveal-on-scroll for body content: they hurt performance, accessibility and Largest Contentful Paint.
