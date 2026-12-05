---
description: Turn site-brief.md into a visual direction and concrete design tokens (palette, type, spacing density, shape, imagery, motion), checked for WCAG contrast, and write design-direction.md. Use after the brief and before building, or when the user wants to restyle a site built with this system.
argument-hint: "[style hints, e.g. 'calm, premium, dark green']"
---

# Design direction and tokens

The design system lives in tokens. Components never contain raw colors or sizes, so a good direction is mostly a good set of token values plus a few rules. Reference: `${CLAUDE_PLUGIN_ROOT}/docs/design-system/` (read `principles.md` and `tokens.md` before starting).

## Inputs

- `site-brief.md` (required: run `/lz-site:brief` first if it is missing).
- Style hints from the user: $ARGUMENTS
- If the user has brand assets (logo, existing colors, fonts), they win over your preferences. Ask for them if the brief does not mention them.

## Rules

- **Every client gets an original direction.** Do not reuse another client's palette, layout or illustration. The demo site in this repository is an example of the process, not a template to copy.
- Fonts: system font stack, or a font whose license allows self-hosting (SIL OFL, Apache). Self-host the WOFF2 file, preload it, `font-display: swap`. No Google Fonts `<link>`: it sends every visitor's IP address to Google, and in 2022 a German court (LG München I, 3 O 17493/20) found that to be a GDPR breach.
- One primary brand color for actions. Accent colors are decorative unless they pass contrast.
- Contrast is not negotiable: run the checker (below) and fix failures before writing the file.

## Process

1. Read the brief. Write down in one sentence who the site must convince and what feeling helps (trust, speed, craft, calm, energy). That sentence drives every choice.
2. Propose two or three directions in a few lines each (palette with hex values, type pairing, density, shape, one distinctive element such as an illustration style or a layout motif). Let the user pick or mix. If the user said not to ask, pick the one that fits the sentence best and say why.
3. Write the chosen values into the project's tokens (the `:root` block at the top of `css/styles.css` for sites created with `new-site`, otherwise `tokens.css`). Change **semantic** tokens (`--color-*`, `--font-*`, `--radius-*`); add primitives only if you need them.
4. Check contrast:
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" check-contrast css/styles.css
   ```
   Every pair must pass. Adjust lightness, not hue, to fix a failure.
5. Write `design-direction.md` in the project root: the one-sentence intent, the chosen direction, the token values with a short reason for each, imagery rules (what photos to use or avoid), motion rules, and things that are explicitly out of bounds.

## Next step

Tell the user the next step is `/lz-site:build`.
