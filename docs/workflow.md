# Workflow

How a website goes from first conversation to launch with this system and Claude Code. Each step has a skill in the plugin and a file it produces, so work can stop and resume, and another person (or another Claude session) can pick it up.

```
brief  ->  design  ->  build  ->  audit  ->  ship
  |          |           |          |          |
site-brief  design-     site/      .lz-audit/  LAUNCH.md
  .md       direction   (HTML,     report.md
            .md         CSS, JS)
```

## 1. Brief: `/lz-site:brief`

Claude interviews you (or the client) in short rounds and writes `site-brief.md`: what the business sells, to whom, where, the one action the site must drive, the offer and prices, real proof, pages, tone and the practical details (domain, hosting, where form messages go, legal identity).

The rule that matters most: **nothing in the brief is invented.** Unknown facts are written as `[MISSING: ...]`, and they stay visible until someone fills them.

Why a file: every later step reads it. It is also what you send the client to confirm before any design work.

## 2. Design: `/lz-site:design`

From the brief, Claude proposes two or three visual directions (palette, type, density, shape, one distinctive element), you choose, and it writes the values into the design tokens and records the reasoning in `design-direction.md`. Every color pair is checked for WCAG contrast with `tools/check-contrast.mjs` before anything is built.

Read [design-system/](design-system/) for what tokens exist and how they are used.

## 3. Build: `/lz-site:build`

For a new site, Claude runs the scaffolder:

```bash
node tools/new-site.mjs site --name "Business" --url https://example.com --lang en --sections hero,feature-grid,steps,pricing,faq,contact-form
```

This produces a complete static site from the tested components: pages, one stylesheet, one script, `robots.txt`, `sitemap.xml`, `404.html`, a privacy page skeleton, an Open Graph image and an audit config. It already passes the audit with only "unfinished content" warnings.

Then Claude fills it **one section at a time** from the brief, and runs the fast audit (`--no-lighthouse`) after each section. Problems are fixed while the context is fresh instead of piling up at the end.

## 4. Audit: `/lz-site:audit`

The full audit runs everything, including Lighthouse. See [audit.md](audit.md) for what each check does. Claude fixes errors by group and re-runs until it passes.

For handover or launch, the audit skill can also start four reviewer agents in parallel (SEO, accessibility, performance, design and copy). They read the site with fresh context, do not edit anything, and report what automated checks cannot see: alt text that is technically present but useless, generic copy, claims that are not in the brief, missing local SEO signals.

## 5. Ship: `/lz-site:ship`

You run this one yourself (Claude does not start it on its own). It runs the audit in strict mode with external link checks, walks the [launch checklist](checklists/launch.md), checks the legal basics, and writes `LAUNCH.md` with a clear verdict and the open items.

## Without the plugin

Everything above works without Claude Code: the tools are plain Node.js scripts, the components are plain HTML and CSS, and the checklists are Markdown. The plugin adds the step-by-step guidance and the reviewer agents.

## Working on an existing site

The audit works on any static HTML directory, not only sites made with this system. A common first use is to run it on a site you already have and fix what it finds:

```bash
node tools/audit.mjs path/to/site
```
