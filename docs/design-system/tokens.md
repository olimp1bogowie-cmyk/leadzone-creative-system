# Tokens

All tokens are CSS custom properties in [`components/core/tokens.css`](../../components/core/tokens.css). Sites created with `tools/new-site.mjs` have the same block at the top of `css/styles.css`.

## Two layers

- **Primitives** (`--gray-600`, `--brand-500`): the raw palette. Components never use them.
- **Semantic tokens** (`--color-text-muted`, `--color-primary`): what a value is *for*. Components use only these.

To rebrand, change the semantic tokens. You can point them at new primitives or write hex values directly; keep hex (not `oklch()` or `color-mix()`) in semantic color tokens so `tools/check-contrast.mjs` can check them.

## Color

| Token | Used for | Contrast requirement (checked) |
|---|---|---|
| `--color-bg` | Page background | |
| `--color-surface` | Alternate section background (`.section--surface`) | |
| `--color-surface-strong` | Stronger fills | |
| `--color-border` | Dividers and card borders (decorative) | none: never the only boundary of a control |
| `--color-text` | Body text | 4.5:1 on bg and surface |
| `--color-text-muted` | Secondary text, form field borders | 4.5:1 on bg and surface |
| `--color-heading` | Headings | |
| `--color-primary` | Links, primary buttons, brand accents | 4.5:1 on bg and surface |
| `--color-primary-hover` | Hover state | 4.5:1 on primary-soft |
| `--color-on-primary` | Text on primary buttons | 4.5:1 on primary and primary-hover |
| `--color-primary-soft` | Light tint behind secondary button hover | |
| `--color-accent` | Decoration only (quote marks, illustration) | none: never for text |
| `--color-inverse-bg` / `-text` / `-muted` | Footer and dark sections | 4.5:1 for text and muted |
| `--color-focus` | Focus ring | 3:1 on bg (non-text contrast) |
| `--color-danger` | Form errors | 4.5:1 on bg and surface |
| `--color-success` | Success state | 3:1 on bg |

Check a palette:

```bash
node tools/check-contrast.mjs path/to/styles.css
```

## Typography

| Token | Default | Notes |
|---|---|---|
| `--font-body` | system font stack | Fast, familiar, no download |
| `--font-display` | `var(--font-body)` | Set to a brand font for headings only, if the brand needs one |
| `--step--1` … `--step-5` | fluid scale | `clamp()` between 360px and 1280px viewports, ratio about 1.2 to 1.25 |
| `--leading-tight` / `-snug` / `-body` | 1.15 / 1.3 / 1.6 | Headings tight, body loose |
| `--measure` | `65ch` | Max line length for paragraphs |

Use `--step-5` for the page `<h1>`, `--step-4` for section `<h2>`, `--step-1` to `--step-2` for card titles, `--step-0` for body and `--step--1` for small print. Do not use more than five sizes on one page.

**Web fonts.** Only fonts licensed for self-hosting (SIL Open Font License, Apache 2.0). Self-host one WOFF2 file per family, prefer variable fonts, subset to the scripts you need (Polish needs `latin-ext`), preload the file used above the fold, and use `font-display: swap`. The demo site shows the full setup.

## Space

A fluid scale from `--space-3xs` to `--space-3xl`, using the same viewport range as the type scale, so spacing and text grow together. Rules of thumb:

- Inside a component: `--space-2xs` to `--space-m`.
- Between components inside a section: `--space-m` to `--space-xl`.
- Between sections: `--space-2xl` (built into `.section`).

## Layout, shape, depth, motion, layers

| Group | Tokens |
|---|---|
| Layout | `--container-max` (72rem), `--container-narrow` (46rem), `--gutter`, `--header-height` |
| Shape | `--radius-s` / `-m` / `-l` / `-pill`, `--border-width` |
| Depth | `--shadow-s` / `-m` / `-l` |
| Motion | `--duration-fast` / `-base` / `-slow`, `--ease-out`, `--ease-in-out`. Durations become `0ms` under `prefers-reduced-motion: reduce` |
| Layers | `--z-header`, `--z-overlay`, `--z-toast` |
| Interaction | `--tap-target` (44px), `--focus-ring`, `--focus-offset` |

## Changing tokens safely

1. Change semantic tokens, not component CSS.
2. Run `tools/check-contrast.mjs` on the file.
3. Run the audit. Responsive and Lighthouse results can change with font and spacing changes.
