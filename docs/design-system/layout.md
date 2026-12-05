# Layout

## Containers and sections

```html
<section class="section" aria-labelledby="x-title">
  <div class="container">
    <div class="section__header">
      <p class="eyebrow">Label</p>
      <h2 id="x-title">Section title</h2>
      <p class="lead">One sentence.</p>
    </div>
    <!-- content -->
  </div>
</section>
```

- `.container` centres content and keeps a fluid gutter (`--gutter`) on small screens. Max width `--container-max`.
- `.container--narrow` for text-heavy sections, forms and FAQ (`--container-narrow`, about 70 characters of body text).
- `.section` adds vertical padding. `.section--surface` alternates the background; alternate at most every other section.
- Label every `<section>` with its heading through `aria-labelledby`, so screen reader users can navigate by region.

## Three layout primitives

Most layouts need nothing else.

| Class | Does | Variable |
|---|---|---|
| `.stack` | Vertical flow with even gaps between children | `--stack-gap` |
| `.cluster` | Horizontal group that wraps (buttons, tags, nav) | `--cluster-gap` |
| `.grid-auto` | As many equal columns as fit, no media queries | `--grid-min`, `--grid-gap` |

`.grid-auto` uses `repeat(auto-fit, minmax(min(100%, var(--grid-min)), 1fr))`, so it never overflows on narrow screens. Set `--grid-min` on the element to control when columns wrap. Pick a value that gives the column counts you want at common widths: with the default container, `15rem` gives four columns on desktop and `18rem` gives three.

## Breakpoints

The system is intrinsically responsive: grids wrap by content width, and type and space are fluid. Media queries are used only where a layout genuinely changes:

- `48em` (768px): the header switches between mobile menu and inline navigation.
- `56em` (896px): the hero goes from stacked to two columns.

Use `em` in media queries (they follow the user's font size setting). Do not add device-specific breakpoints.

## Checked widths

The audit loads every page at 320, 375, 768, 1024 and 1440px and fails on horizontal overflow. 320px is the narrowest width WCAG reflow (1.4.10) requires.

Common causes of overflow and their fixes:

| Cause | Fix |
|---|---|
| Grid or flex child refuses to shrink | `min-width: 0` on the child |
| Fixed `width` in px | `max-width` or `min()` |
| Long URL or word | `overflow-wrap: break-word` (already on text elements in base.css) |
| Image or SVG with width attribute and no `max-width` | base.css sets `max-width: 100%`; check overrides |
| Element moved with `transform` or negative margin | `overflow: clip` on the section |
