# leadzone-creative-system

[![CI](https://github.com/olimp1bogowie-cmyk/leadzone-creative-system/actions/workflows/ci.yml/badge.svg)](https://github.com/olimp1bogowie-cmyk/leadzone-creative-system/actions/workflows/ci.yml)

A workflow, a small design system and an automated quality gate for building professional static websites with an AI coding assistant. Made for Claude Code, usable without it.

It is aimed at the kind of site most freelancers and small agencies build every week: a few pages for a local business whose job is to make visitors call, write or book. The goal is that every site you ship is valid, accessible, fast, findable and honest, and that you can prove it with a report instead of a feeling.

## What is in the box

| Part | What it gives you |
|---|---|
| **Audit tool** (`tools/audit.mjs`) | One command that checks a site directory: HTML validity, on-page SEO, broken links and anchors, leftover placeholders (English and Polish), horizontal overflow at five widths, WCAG 2.2 A/AA with axe-core, console errors, and Lighthouse scores. Markdown and JSON report, CI-friendly exit codes. |
| **Components** (`components/`) | Nine page sections in plain HTML and CSS (header, hero, feature grid, steps, pricing, testimonials, FAQ, contact form, footer), each documented and covered by the audit in CI. No framework, no build step. |
| **Design tokens** (`components/core/`) | Fluid type and space scales, semantic colors, motion that respects reduced-motion settings. Rebrand by editing one block; check the result with `tools/check-contrast.mjs`. |
| **Scaffolder** (`tools/new-site.mjs`) | Generates a complete site from the components: pages, one stylesheet, one script, `robots.txt`, `sitemap.xml`, `404.html`, a privacy page skeleton, an Open Graph image and an audit config. |
| **Claude Code plugin** (`skills/`, `agents/`) | Five workflow skills (`brief`, `design`, `build`, `audit`, `ship`) and four read-only reviewer agents (SEO, accessibility, performance, design and copy). |
| **Docs** (`docs/`) | The workflow, the design system, quality checklists marked automatic or manual, content guidelines, a guide to writing `CLAUDE.md` for website projects, and an overview of Polish legal requirements for business websites. |
| **Demo site** (`examples/demo-site/`) | A site for a fictional bicycle workshop built with the system. It passes the audit in strict mode in CI. |

What it is not: a page builder, a CMS, a framework, or a library of hundreds of components. There are nine components on purpose.

## Quickstart (about 5 minutes)

You need [Node.js](https://nodejs.org) 22 LTS (22.22 or later) or 24.8 or later (Node 23 is not supported) and Google Chrome or Chromium (for the browser checks).

```bash
git clone https://github.com/olimp1bogowie-cmyk/leadzone-creative-system.git
cd leadzone-creative-system
npm install
```

**On Windows (PowerShell):** if `npm install` fails with "running scripts is disabled on this system", use `npm.cmd install` and `npm.cmd run audit` instead. This is PowerShell's default script policy, not a problem with npm; there is no need to change the policy. If `claude` is "not recognized" after installing Claude Code, add `%USERPROFILE%\.local\bin` to your user PATH and open a new terminal. Use Windows Terminal rather than the old PowerShell window: pasting multi-line text works there.

**1. Audit the demo site** to see what a passing report looks like:

```bash
npm run audit
```

The report is written to `.lz-audit/report.md`.

**2. Create a new site:**

```bash
node tools/new-site.mjs my-site --name "Acme Plumbing" --url https://acme.example --lang en
node tools/serve.mjs my-site
```

Open http://127.0.0.1:8080. You have a working one-page site with a header, hero, services, process, FAQ, contact form and footer, plus privacy and 404 pages.

**3. Audit it:**

```bash
node tools/audit.mjs my-site
```

It passes with warnings: the placeholder text is flagged as unfinished content, and the contact form is in demo mode until you connect it. Replace the content, run `node tools/audit.mjs my-site --strict`, and when that passes the site is ready for the [launch checklist](docs/checklists/launch.md).

**4. Audit a site you already have.** The audit works on any directory of static HTML, not only sites made with this system:

```bash
node tools/audit.mjs path/to/your/site
```

## Using it with Claude Code

Install the plugin from this repository:

```
/plugin marketplace add olimp1bogowie-cmyk/leadzone-creative-system
/plugin install lz-site@leadzone-creative-system
```

Then, in the directory of a new website project:

| Step | Command | Produces |
|---|---|---|
| Interview and brief | `/lz-site:brief` | `site-brief.md` (no invented facts; gaps marked `[MISSING]`) |
| Visual direction and tokens | `/lz-site:design` | `design-direction.md`, tokens checked for contrast |
| Build section by section | `/lz-site:build` | the site, with a fast audit after each section |
| Audit, fix, review | `/lz-site:audit` | a passing report; optional independent review by four agents |
| Pre-launch check (run it yourself) | `/lz-site:ship` | `LAUNCH.md` with a verdict and open items |

On the first audit the plugin installs the tool's npm dependencies (Lighthouse, axe-core, html-validate, Puppeteer Core) into Claude Code's plugin data directory, so the first run takes a minute.

The full process is described in [docs/workflow.md](docs/workflow.md). For a project-level `CLAUDE.md`, start from [templates/CLAUDE.md](templates/CLAUDE.md) and read [docs/claude-md-guide.md](docs/claude-md-guide.md).

## Tools

All tools are plain Node.js scripts with `--help`.

| Command | Purpose |
|---|---|
| `node tools/audit.mjs <dir>` | Quality gate. Options: `--no-lighthouse` (fast), `--no-browser` (no Chrome), `--strict`, `--external`, `--desktop`, `--pages`. See [docs/audit.md](docs/audit.md). |
| `node tools/new-site.mjs <dir>` | Scaffold a site. `--sections hero,feature-grid,steps,pricing,testimonials,faq,contact-form` |
| `node tools/serve.mjs <dir>` | Local static server (port 8080) |
| `node tools/check-contrast.mjs <css>` | WCAG contrast of the semantic color tokens |
| `node tools/optimize-images.mjs <file or dir>` | AVIF and WebP at several widths plus ready `<picture>` markup (needs `sharp`, installed as an optional dependency) |
| `node tools/build-gallery.mjs` | Rebuild the component gallery after editing a component |
| `npm test` | Unit tests for the tools |

## Documentation

- [Workflow](docs/workflow.md): brief, design, build, audit, ship
- [Audit tool reference](docs/audit.md): checks, options, configuration, CI, limitations
- [Design system](docs/design-system/): principles, tokens, layout, imagery and motion
- [Components](components/README.md): what each section is for and how to use it
- [Checklists](docs/checklists/): accessibility, SEO, responsive, performance, launch
- [Content guidelines](docs/content-guidelines.md)
- [Writing CLAUDE.md for a website project](docs/claude-md-guide.md)
- [Legal basics for business websites in Poland](docs/legal-poland.md) (information, not legal advice)

## Limitations

Read these before relying on the tool:

- **Static sites only.** The audit serves files from a directory. Apps rendered by a server or by JavaScript frameworks need a different setup.
- **Local measurements.** Lighthouse runs against a local server, so HTTPS, redirects, compression, caching and real network conditions are not measured. Scores also vary by a few points between runs and machines.
- **Automated accessibility checks are partial.** Passing axe-core and Lighthouse means no detectable violations, not an accessible site. The [accessibility checklist](docs/checklists/accessibility.md) lists what has to be checked by a person.
- **No visual regression testing, spelling or grammar checks.**
- **The placeholder check knows English and common Polish phrases only.** Other languages are not covered, and ambiguous Polish words ("uzupełnij") are only reported when written as placeholders, so some leftovers can slip through. See [docs/audit.md](docs/audit.md#placeholder-detection-content).
- **The PHP form handler** (`components/contact-form/send.php`) uses PHP's `mail()`, whose delivery depends on the host. For production, SMTP is more reliable.
- **The Claude Code skills** were validated with `claude plugin validate` and their commands were run by hand, but how well Claude follows them depends on the model and the project. Treat their output as work to review, not as finished work.
- **Early project.** This is version 0.1. Expect changes to the config format and the component markup.

## Project status

Version 0.1.0, first public release. Issues and pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Planned next: a hook that runs the fast audit after edits, more components (gallery, team, opening hours, map facade), and a multi-page example.

## License

- Code (tools, components, templates, skills, agents, examples): [MIT](LICENSE)
- Documentation (`docs/` and README files): [CC BY 4.0](LICENSE-docs)
- The demo site's font, Bricolage Grotesque, is © The Bricolage Grotesque Project Authors, under the [SIL Open Font License 1.1](examples/demo-site/fonts/OFL.txt).
- npm dependencies are not included in the repository and keep their own licenses: Lighthouse, Puppeteer Core, chrome-launcher and sharp are Apache 2.0 (sharp's prebuilt libvips binaries are LGPL 3.0), axe-core is MPL 2.0, html-validate and node-html-parser are MIT.

The project is maintained by the founder of the Lead Zone agency. No client work, client data or client designs are included in this repository.
