---
description: Build or extend a static website from site-brief.md and design-direction.md using the tested components (header, hero, feature grid, steps, pricing, testimonials, FAQ, contact form, footer), one section at a time, with a fast audit after each step. Use when the user asks to build, create or add sections or pages to a website made with this system.
argument-hint: "[target directory, default ./site]"
---

# Build the site

Target directory: `$ARGUMENTS` (use `./site` if empty).

Reference while building:
- Component docs: `${CLAUDE_PLUGIN_ROOT}/components/<name>/README.md`
- Design rules: `${CLAUDE_PLUGIN_ROOT}/docs/design-system/`
- Copy rules: `${CLAUDE_PLUGIN_ROOT}/docs/content-guidelines.md`

## Before you start

- Read `site-brief.md` and `design-direction.md`. If the brief is missing, stop and suggest `/lz-site:brief`. If the design direction is missing, you may build with the default tokens, but say so.
- If the brief still has `[MISSING: ...]` items, list the ones that affect this build and ask whether to continue with visible placeholders. Write each one on the page as `[MISSING: what is needed]`: the audit reports these markers, so none can reach launch unnoticed.

## Scaffold (new sites only)

If the target directory does not exist or is empty:

```bash
node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" new-site <dir> --name "<business name>" --url "<https://domain>" --lang <code> --sections <list from the brief>
```

Available sections: `hero, feature-grid, steps, pricing, testimonials, faq, contact-form`. Header and footer are always included. Then apply the tokens from `design-direction.md` to the `:root` block at the top of `<dir>/css/styles.css`.

## Build loop, one section at a time

For each section in the order the brief gives:

1. Replace placeholder copy with content from the brief. Follow the content guidelines: concrete, short, the customer's words.
2. Adjust markup only within the component's contract (see its README). Keep headings in order, one `<h1>` per page.
3. Site-specific styles go at the end of `css/styles.css` under a `site-specific` comment, using tokens only.
4. Images: put originals in `<dir>/img/src/`, then
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" optimize-images <dir>/img/src --out <dir>/img
   ```
   and use the printed `<picture>` markup. Write real alt text. The hero image is never lazy-loaded.
5. Run the fast audit and fix every error before moving on:
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" audit <dir> --no-lighthouse --quiet
   ```
   Read `.lz-audit/report.md` for details.

## Hard rules

- **No invented content.** No made-up reviews, ratings, client counts, years of experience, awards or "trusted by" logos. If the brief has none, leave the section out. This is both an honesty rule and a legal one (unfair commercial practices law in the EU).
- No new dependencies, frameworks or build steps unless the user asks.
- No third-party embeds (maps, video, chat, analytics) without telling the user they may need cookie consent. See `${CLAUDE_PLUGIN_ROOT}/docs/legal-poland.md` for sites aimed at Poland.
- The contact form stays in demo mode (`data-demo`) until a real endpoint is configured. Tell the user which option from the contact-form README fits their hosting.
- Every client gets an original result. Never copy another client's design, copy or illustrations.

## Finish

Run `/lz-site:audit` for the full audit with Lighthouse, then report to the user what was built, what is still placeholder, and what is blocked on them.
