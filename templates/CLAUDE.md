# Website project

<!-- Copy this file to the root of the site's repository and fill in the project section. Keep it short. -->

## Project

- Business: <name>, <one line on what it does and where>
- Brief: `site-brief.md` (source of truth for facts). Design: `design-direction.md`.
- Site directory: `site/`
- Production URL: <https://...>
- Hosting and deployment: <host, how files get there>
- Language: <pl / en-GB / ...>

## Commands

With the Claude Code plugin installed: `/lz-site:audit site` (fast audit while working: add `--no-lighthouse`).

With a clone of leadzone-creative-system at `<path>`:

```bash
node <path>/tools/serve.mjs site                      # preview at http://127.0.0.1:8080
node <path>/tools/audit.mjs site --no-lighthouse      # fast audit while working
node <path>/tools/audit.mjs site                      # full audit, must pass before a task is done
node <path>/tools/check-contrast.mjs site/css/styles.css
```

## Rules

- Never invent facts: prices, reviews, numbers, guarantees, certificates, hours, addresses. If it is not in `site-brief.md`, ask, or leave a visible `[MISSING: ...]`.
- CSS uses semantic tokens only (`--color-*`, `--space-*`, `--step-*`). Raw values only inside the `:root` token block.
- Semantic HTML first. JavaScript only enhances; the site must work without it.
- No new dependencies, frameworks, build steps or third-party embeds without asking.
- Images go through `tools/optimize-images.mjs`. Every `<img>` has `width`, `height` and real alt text. The hero image is not lazy-loaded.
- A task is done when the full audit passes, not before. Do not lower thresholds to make it pass.
- This design is original to this client. Do not copy designs, copy or images from other projects.

## Decisions

<!-- Record decisions so they are not re-opened. Example: -->
- <date>: system fonts only (performance; client agreed).
