---
description: Run the automated quality gate on a static website (HTML validity, SEO, links, leftover placeholders, responsive overflow, WCAG via axe-core, console errors, Lighthouse), fix what fails, and optionally get independent reviews from the SEO, accessibility, performance and design reviewer agents. Use when the user asks to audit, check, test or review a website.
argument-hint: "[site directory] [--strict] [--desktop] [--external]"
---

# Audit and fix

Arguments: `$ARGUMENTS` (first one is the site directory, default `./site`; any flags are passed to the audit).

## 1. Run the audit

```bash
node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" audit <dir> [flags] --quiet
```

The first run installs the tool's dependencies (about 100 npm packages) into the plugin data directory. Browser checks need Google Chrome or Chromium; if Chrome is missing, run with `--no-browser` and tell the user which checks were skipped.

Then read `.lz-audit/report.md`. Exit code 0 = pass, 1 = errors (or warnings with `--strict`), 2 = the audit could not run.

## 2. Fix

Work through errors first, grouped by check, and re-run after each group:

- **html**: fix the markup; do not disable rules. If a rule is genuinely wrong for the project, add an `.htmlvalidate.json` in the site directory and explain why in a comment to the user.
- **seo**: titles 10-60 characters and unique, descriptions 50-160 and unique, one `<h1>`, absolute canonical and `og:image`, sitemap lists every indexable page.
- **links**: fix the target, never delete a link to make the error go away unless the link itself was wrong.
- **content**: placeholders are warnings during the build and blockers at launch (`--strict`). Ask the user for the missing facts; do not invent them.
- **responsive**: the report names the widest element. Usual causes: fixed widths, long unbroken strings, grid children without `min-width: 0`, images without `max-width: 100%`.
- **a11y**: fix the cause (contrast token, missing label, heading order). Never hide content from assistive technology to silence a rule.
- **lighthouse**: the report lists failing audit IDs. Search them in Lighthouse docs if unclear. Performance below threshold is almost always images (size, format, missing dimensions) or render-blocking resources.

Do not lower thresholds in `lz-audit.config.json` to make the audit pass unless the user explicitly agrees, and write the reason down in the project's README.

## 3. Independent review (optional, for client handover or launch)

Automated checks cannot judge copy quality, visual consistency or whether alt text is meaningful. Launch these agents in parallel, each with the site directory, and merge their findings into one list sorted by severity:

- `lz-site:seo-reviewer`
- `lz-site:a11y-reviewer`
- `lz-site:performance-reviewer`
- `lz-site:design-reviewer`

They review; they do not edit. Fix what is confirmed, then re-run the audit.

## 4. Report

Tell the user: pass/fail, the Lighthouse table, what you fixed, what remains and why (with the decision you need from them).
