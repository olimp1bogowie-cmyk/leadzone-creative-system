# Contributing

Thanks for considering a contribution. This project is small and wants to stay that way: fewer, better tools and components.

## Before you start

- **Bugs**: open an issue with the command you ran, what you expected, what happened, your OS, Node.js and Chrome versions, and the relevant part of `.lz-audit/report.md`.
- **New features or components**: open an issue first and describe the real problem it solves. A component is added when many small business sites need it, it cannot be built well from the existing ones, and it can be made accessible without a framework.
- **Documentation fixes**: welcome as direct pull requests. For `docs/legal-poland.md`, link the current source for any change.

## Development

Requires Node.js 22 LTS (22.22 or later) or 24.8 or later, and Google Chrome or Chromium.

```bash
npm install
npm test                                        # unit tests
node tools/build-gallery.mjs --check            # gallery matches the component snippets
node tools/audit.mjs examples/demo-site --strict
node tools/audit.mjs components
npx @anthropic-ai/claude-code plugin validate . # if you changed skills, agents or .claude-plugin/
```

CI runs the same checks on every push and pull request.

## Rules for changes

- **No new runtime dependencies** without discussion. The tools should install quickly and keep working for years.
- **Components**: semantic HTML, semantic tokens only, work without JavaScript, 44px targets, visible focus. Update the component's README and run `node tools/build-gallery.mjs`. The gallery and the demo site must still pass the audit.
- **Audit checks**: every new check needs a test in `tools/test/` with a fixture that triggers it, and a row in `docs/audit.md`. Prefer warnings for anything that can be a matter of judgement.
- **Skills and agents**: keep them short and concrete. They must not tell Claude to invent content or to lower quality thresholds.
- **No real client data.** Examples use fictional businesses, reserved domains (`example.com`) and reserved phone ranges.
- **Only material you have the right to publish.** Do not copy code, text, icons, images or fonts from other projects unless their license allows it, and keep their license notices.

## Testing the Claude Code plugin by hand

The skills cannot be tested automatically: they need a signed-in Claude Code session. Before a release, or after changing `skills/` or `agents/`:

1. In an empty directory: `claude --plugin-dir /path/to/leadzone-creative-system`
2. Run `/lz-site:brief` with a made-up business. Check that `site-brief.md` is written, that unknown facts are marked `[MISSING: ...]`, and that nothing is invented.
3. Run `/lz-site:design`, then `/lz-site:build`. Check that the site is scaffolded and that `[MISSING: ...]` markers appear on the page where facts are missing.
4. Run `/lz-site:audit site`. Check that the first run installs the tools, that the report is read and errors are fixed, and that thresholds are not lowered.
5. Note the Claude Code version and model in the pull request.

## Releases

The plugin manifest pins a version, so Claude Code users only receive a new release when it changes. For a release, bump `version` in both `package.json` and `.claude-plugin/plugin.json`, add a CHANGELOG entry, and tag the commit `vX.Y.Z`.

## Licensing of contributions

By submitting a pull request you agree that your contribution is licensed under the MIT License (code) and CC BY 4.0 (documentation), the same as the rest of the project.
