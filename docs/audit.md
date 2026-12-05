# The audit tool

`tools/audit.mjs` is a quality gate for a directory of static HTML. It serves the directory on a local port, runs static checks on the files and browser checks in headless Chrome, writes a Markdown and JSON report, and exits non-zero when something fails, so it works in CI.

```bash
node tools/audit.mjs <site-dir> [options]
```

## Requirements

- Node.js 22 LTS (22.22 or later) or Node.js 24.8 or later. Node 23 is not supported. These are the minimums of Lighthouse, Puppeteer and html-validate; the tool stops with a clear message on other versions.
- `npm install` in this repository (or the plugin does it for you on first run).
- For browser checks: Google Chrome or Chromium. The tool finds it automatically; set `CHROME_PATH` if it does not. Without Chrome, use `--no-browser`.
- Running as root (Docker, some CI) disables the Chrome sandbox automatically. You can also force it with `LZ_NO_SANDBOX=1`.

## Checks

| Check | Needs Chrome | What it does | Fails on |
|---|---|---|---|
| `html` | no | [html-validate](https://html-validate.org) with its recommended rules | invalid or deprecated markup, duplicate IDs, missing button types, accessibility rules that can be checked statically |
| `seo` | no | Per-page title, description, `lang`, viewport, `<h1>` count, heading order, canonical, Open Graph, favicon, `<img>` alt and dimensions, JSON-LD syntax; site-level `robots.txt` and `sitemap.xml` | missing or invalid essentials; length and order issues are warnings |
| `links` | no | Every `href`, `src`, `srcset`, `poster` and form `action`: target file exists, `#anchor` exists on the target page, `tel:` and `mailto:` are well formed. `--external` also requests external URLs | broken internal targets; unreachable external URLs are warnings |
| `content` | no | Leftover placeholders in English and Polish (see below), `[MISSING: ...]` markers from the brief, example.com emails, placeholder phone numbers, contact forms still in demo mode | warnings only, so they block launch through `--strict` |
| `responsive` | yes | Loads each page at each configured width and measures horizontal overflow; reports the widest elements | any overflow |
| `a11y` | yes | [axe-core](https://github.com/dequelabs/axe-core) at a mobile and a desktop width, with the `target-size` rule enabled | WCAG 2.0 to 2.2 A/AA violations; best-practice findings are warnings |
| `browser` | yes | Console errors, uncaught exceptions, failed requests to the site's own files | any |
| `lighthouse` | yes | [Lighthouse](https://github.com/GoogleChrome/lighthouse) performance, accessibility, best practices and SEO, mobile profile by default | score under threshold; the report lists the failing audits |

## Placeholder detection (`content`)

Checked in visible text, `<title>`, meta description and image `alt` text. Text inside `<script>`, `<style>`, `<noscript>` and `<template>` is ignored.

| Kind | Phrases | When reported |
|---|---|---|
| Always | `Lorem ipsum`, `TODO`, `FIXME`, `[MISSING: ...]`, `[BRAK: ...]`, "Replace this", "Replace every", "Brand name", "Customer name", "Included item", "tekst zastępczy", "przykładowy tekst", "wstaw tutaj" | anywhere |
| Only in placeholder form | "uzupełnij", "wpisz nazwę", "do uzupełnienia" | in brackets (`[Uzupełnij nazwę]`), in capitals (`UZUPEŁNIJ`), followed by a colon or ellipsis (`Wpisz nazwę:`), as the whole text of an element, or as the value after a label (`Godziny: do uzupełnienia`) |

The check also warns when `siteUrl` is still a reserved example domain (`example.com`, `.org`, `.net`), which is what `new-site` uses when no `--url` is given.

The second group are also normal Polish ("Uzupełnij formularz, a oddzwonimy", "masa do uzupełnienia ubytków"), so they are not reported in running text, and never in form labels, buttons or input placeholders. If a site uses one of the "always" phrases on purpose, allow it in the config:

```json
{ "content": { "ignorePhrases": ["przykładowy tekst"] } }
```

## Options

| Option | Effect |
|---|---|
| `--config <file>` | Config file (default `<site-dir>/lz-audit.config.json`) |
| `--pages a.html,b.html` | Audit only these pages |
| `--no-browser` | Static checks only |
| `--no-lighthouse` | Skip Lighthouse (much faster; use while building) |
| `--desktop` | Lighthouse desktop profile |
| `--external` | Request external URLs |
| `--strict` | Warnings fail the run |
| `--out <dir>` | Report directory (default `.lz-audit` in the current directory) |
| `--quiet` | Print only the one-line result |

Exit codes: `0` passed, `1` failed, `2` could not run (bad arguments, no Chrome, no HTML files).

## Reading the report

`report.md` (and the console output) is ordered so the first lines tell you what to do:

1. **Verdict**: passed, passed with warnings, failed, or failed in strict mode, with the counts.
2. **Summary by check** and **summary by page**: where the problems are.
3. **Lighthouse** scores per page (when it ran).
4. **Errors: must fix**, grouped by check. Each fails the audit.
5. **Warnings: should fix**, grouped by check. They fail only with `--strict`.

The console prints every error but only the first 15 warnings; the file has all of them. `report.json` has the same findings with `level` (`error` or `warning`), `check`, `page` and `message` for scripts.

One root cause can appear in several checks: a missing `lang` attribute is reported by html, seo and a11y. Fix the cause and all of them go away.

## Configuration

Every key is optional. Example `lz-audit.config.json`:

```json
{
  "siteUrl": "https://example.com",
  "ignore": ["drafts"],
  "noindexPages": ["404.html", "thank-you.html"],
  "seo": { "titleLength": [10, 60], "descriptionLength": [50, 160] },
  "responsive": { "viewports": [320, 375, 768, 1024, 1440] },
  "lighthouse": {
    "formFactor": "mobile",
    "thresholds": { "performance": 90, "accessibility": 100, "best-practices": 95, "seo": 100 }
  },
  "content": { "allowDemoForm": false, "allowExampleDomain": false, "ignorePhrases": [] }
}
```

All defaults are in [`tools/lib/config.mjs`](../tools/lib/config.mjs) with comments.

- `siteUrl` turns on canonical and sitemap domain checks and makes a missing canonical an error.
- `noindexPages` are expected to carry `noindex`, are not required in the sitemap, and skip Lighthouse's crawlability audit.
- HTML rules can be adjusted with a standard `.htmlvalidate.json` in the site directory.

## Using it in CI

The repository's own workflow ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) is a working example: it installs dependencies, runs the unit tests and audits the demo site, the component gallery and a freshly scaffolded site on every push. GitHub's Ubuntu runners include Chrome.

For your own site repository, the minimal job is:

```yaml
- uses: actions/setup-node@v4
  with: { node-version: 22 }
- run: npx --yes --package=github:olimp1bogowie-cmyk/leadzone-creative-system lz-audit ./site --quiet
```

`npx` installs the tool from GitHub, including Lighthouse and its dependencies (about 30 seconds when tested from a local package). Pin a release tag (`...leadzone-creative-system#v0.1.0`) once one exists, so a new version cannot change your CI results unexpectedly.

## Limitations

- **Static sites only.** It serves files from a directory. Server-rendered or client-rendered apps need a running server; point a different tool at them.
- **Lighthouse scores vary** a few points between runs and machines. Thresholds of 90+ for performance on simple sites are stable in practice; do not set them to exactly the score you saw once.
- **Local server, not production.** HTTPS, redirects, compression, caching and real-network performance are not measured. The audits that depend on them are skipped on purpose (see `lighthouse.skipAudits`), and the launch checklist covers them manually.
- **Automated accessibility testing finds only part of real problems.** Passing axe-core and Lighthouse means "no detectable violations", not "accessible". Use the manual checklist.
- **No visual regression testing** and no spelling or grammar checks.
- The `content` check knows English and common Polish placeholder phrases only. Placeholders in other languages, or unusual Polish wording, are not detected. The ambiguous Polish words are only reported in placeholder form, so "uzupełnij" written as a plain sentence in place of real copy will be missed.
