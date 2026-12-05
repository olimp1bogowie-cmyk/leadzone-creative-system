# FAQ

Accordion built on native `<details>`/`<summary>`. No JavaScript.

## Files

- `faq.html`
- `faq.css`

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

Copy the section. Optionally add FAQPage structured data that matches the visible text **exactly**:
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "A question your customers really ask",
    "acceptedAnswer": { "@type": "Answer", "text": "A direct answer." }
  }]
}
</script>
```
Since 2023 Google shows FAQ rich results only for a small set of authoritative government and health sites, so do not expect them for a business site. The markup is still valid and other consumers may use it.

## Accessibility

- Keyboard and screen reader support come from the browser.
- Answers are in the HTML, so search engines index them and Ctrl+F finds them (in browsers that support searching closed `<details>`).
- `name="faq"` makes it an exclusive accordion where supported. Older browsers ignore it and let several items open: acceptable fallback.
