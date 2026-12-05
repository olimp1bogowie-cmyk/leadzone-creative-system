# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] - unreleased

First public version.

### Added
- `tools/audit.mjs`: quality gate with html, seo, links, content, responsive, a11y, browser and lighthouse checks; Markdown and JSON reports.
- `tools/new-site.mjs`: scaffolder that builds a complete static site from the components.
- `tools/check-contrast.mjs`, `tools/optimize-images.mjs`, `tools/serve.mjs`, `tools/build-gallery.mjs`.
- Components: core tokens and base styles, site header, hero, feature grid, steps, pricing, testimonials, FAQ, contact form (with PHP handler), site footer, and a generated gallery page.
- Claude Code plugin `lz-site`: skills `brief`, `design`, `build`, `audit`, `ship`; agents `seo-reviewer`, `a11y-reviewer`, `performance-reviewer`, `design-reviewer`.
- Demo site for a fictional business.
- Documentation: workflow, audit reference, design system, checklists, content guidelines, CLAUDE.md guide, Polish legal overview.
- CI: unit tests, plugin validation, audits of the demo site, the gallery and a scaffolded site.
- Placeholder detection for English and Polish copy, with ambiguous Polish words reported only in placeholder form, and `content.ignorePhrases` to allow phrases on purpose.
- Node.js version check with a clear message (22.22+ on the 22 line, or 24.8+).
- Windows notes in the quickstart (PowerShell script policy, PATH for Claude Code). The plugin was tested by hand on Windows with Claude Code 2.1.337: brief, build and audit skills.
- Report layout: verdict first, summary by check and by page, errors and warnings in separate sections.
