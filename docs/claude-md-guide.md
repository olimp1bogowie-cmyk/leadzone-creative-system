# Writing CLAUDE.md for a website project

Claude Code reads `CLAUDE.md` from the project root at the start of every session. For a website project it is where you keep the rules that should hold in every session, so you do not repeat them.

A ready-to-use version for sites built with this system is in [`templates/CLAUDE.md`](../templates/CLAUDE.md). Copy it to the root of the site's repository and edit the project section.

## What belongs in it

- **Facts Claude cannot infer**: where the brief and design direction are, which directory is the site, the production domain, the hosting and how deployment works.
- **Hard rules**: no invented content, no new dependencies, tokens only, run the audit before saying a task is done.
- **Commands**: how to preview, how to audit. Exact commands, copy-pasteable.
- **Decisions already made**, so they are not re-litigated: "system fonts only, decided with the client", "no cookie banner because there are no cookies; adding analytics needs a consent decision first".

## What does not belong in it

- Things the code already shows (the component list, the file tree).
- Long explanations. Link to the docs instead; Claude can read them when needed.
- Secrets, passwords, API keys, client personal data. `CLAUDE.md` is usually committed.
- Instructions you would not want applied to every task. Task-specific instructions go in the prompt.

## Keep it short

Every line costs context in every session and competes with the task for attention. Aim for under 80 lines. When a rule keeps being broken, make it more specific rather than adding emphasis; when a rule never matters, delete it.

## Rules vs. checks

If a rule can be checked by a tool, let the tool check it (the audit, the contrast checker, a test) and keep only the instruction to run the tool. Rules that are checked are followed; rules that are only written down drift.
