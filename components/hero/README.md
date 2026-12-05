# Hero

First screen: headline, supporting sentence, two actions, short factual points, and an image.

## Files

- `hero.html`
- `hero.css`

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

Copy the section as the first child of `<main>`. It contains the page's only `<h1>`.

For the image, use a real photo with explicit dimensions and high fetch priority, because it is usually the Largest Contentful Paint element:
```html
<img src="img/hero-960.avif" srcset="img/hero-640.avif 640w, img/hero-960.avif 960w, img/hero-1440.avif 1440w"
     sizes="(min-width: 56em) 45vw, 100vw" width="960" height="800" alt="Describe what is in the photo" fetchpriority="high">
```
Never put `loading="lazy"` on the hero image.

## Accessibility

- One `<h1>` per page. The section is labelled by it (`aria-labelledby`).
- The bullet points are a real list, so screen readers announce how many there are.

## Customizing

- Column ratio: `grid-template-columns: 1.1fr 0.9fr` in hero.css.
- `.hero__title { max-width: 18ch }` keeps the headline from running into one long line. Adjust per language.

## Limitations and notes

- The points list is for verifiable facts only (service area, guarantee, hours). Do not put invented numbers there.
