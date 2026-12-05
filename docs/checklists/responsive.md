# Responsive checklist

- [ ] **auto** (`responsive`) No horizontal overflow at 320, 375, 768, 1024 and 1440px.
- [ ] **auto** (`seo`) Viewport meta: `width=device-width, initial-scale=1`, zoom allowed.
- [ ] **auto** (`a11y`) Touch targets at least 24x24 CSS px (axe-core `target-size`).
- [ ] **manual** At 320px: headings wrap sensibly (no single word on the last line of the `<h1>` if avoidable), buttons fit, the form is usable.
- [ ] **manual** At 768 to 1024px (tablets, small laptops): no awkward half-empty grid rows. Adjust `--grid-min` if needed.
- [ ] **manual** At 1440px and wider: line length stays readable (paragraphs are capped by `--measure`), images are not upscaled past their pixel size.
- [ ] **manual** Landscape phone (around 800x380): the sticky header does not cover most of the screen.
- [ ] **manual** Zoom to 200% on desktop: content reflows, nothing overlaps.
- [ ] **manual** Test on one real iPhone and one real Android phone before launch. Emulators miss scrolling, keyboard and safe-area issues.
