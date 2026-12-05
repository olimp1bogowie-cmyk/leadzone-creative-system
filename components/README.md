# Components

Nine page sections in plain HTML, CSS and (where needed) a little JavaScript. No build step, no framework, no dependencies.

Open `index.html` through a local server (`npm run serve -- components` from the repository root) to see all of them on one page. That page is generated from the snippets by `tools/build-gallery.mjs` and is audited in CI, so the snippets you copy are the ones that pass.

| Component | JS | What it is for |
|---|---|---|
| [core](core/) | - | `tokens.css` (design tokens) and `base.css` (reset, type, layout primitives, buttons). Required by everything else. |
| [site-header](site-header/) | yes | Sticky header, nav, mobile toggle, skip link |
| [hero](hero/) | - | First screen with the page's `<h1>` |
| [feature-grid](feature-grid/) | - | Services or benefits as cards |
| [steps](steps/) | - | Numbered process |
| [pricing](pricing/) | - | 2-4 plans |
| [testimonials](testimonials/) | - | Real customer quotes |
| [faq](faq/) | - | `<details>` accordion |
| [contact-form](contact-form/) | yes | Validated form + PHP handler |
| [site-footer](site-footer/) | - | Footer with contact and legal line |

## How to use them

1. Copy `core/` into your project (for example as `css/tokens.css` and `css/base.css`).
2. Copy the components you need. Paste the HTML, add the CSS file (or append it to one stylesheet).
3. Change the tokens, not the component CSS, to rebrand. See [docs/design-system](../docs/design-system/).
4. Run the audit on your site.

## Rules the components follow

- Semantic HTML first. JavaScript only adds behavior; the content works without it.
- Only semantic tokens in component CSS (`--color-text`, `--space-m`), no raw values except where a comment says why.
- Every interactive element is at least 44px tall and has a visible focus style.
- No component depends on another component's CSS.

If you add a component, follow the same folder layout (`name/name.html`, `name/name.css`, optional `name/name.js`, `README.md`), add it to `ORDER` in `tools/build-gallery.mjs`, and rebuild the gallery.
