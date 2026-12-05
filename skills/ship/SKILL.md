---
description: Final pre-launch check for a static website: strict audit with external links, launch checklist, legal identity and privacy, deployment notes. Produces LAUNCH.md. Run it yourself before publishing; Claude does not start it automatically.
argument-hint: "[site directory]"
disable-model-invocation: true
---

# Launch check

Site directory: `$ARGUMENTS` (default `./site`).

This step answers one question: can this site go live today without embarrassing the client or breaking the law? Be strict. Anything unclear is a blocker until the user decides otherwise.

## 1. Strict audit

```bash
node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" audit <dir> --strict --external --quiet
```

`--strict` turns every warning (including leftover placeholders and demo-mode forms) into a failure. `--external` requests every external link. All must pass, or each remaining item must be explicitly accepted by the user.

## 2. Checklist

Go through `${CLAUDE_PLUGIN_ROOT}/docs/checklists/launch.md` item by item. For each item record: pass, fail, or not applicable (with reason). Items marked **manual** need the user or a real device: list them as questions instead of guessing.

## 3. Legal and privacy

For sites aimed at Poland read `${CLAUDE_PLUGIN_ROOT}/docs/legal-poland.md`. For other countries, check the same topics (business identification, privacy policy, cookies, consumer information) and tell the user that local rules apply. You are not giving legal advice; you are checking that the topics are covered and pointing to the gaps.

## 4. Deployment notes

Confirm with the user:
- Where the site is hosted and how files are uploaded (the site is static: any host works).
- HTTPS is on and `http://` and `www` variants redirect to the canonical URL.
- The host serves `404.html` for missing pages.
- The contact form endpoint is live and a test message arrives (manual).
- Search Console (or the equivalent) gets the sitemap after launch.

## 5. Write LAUNCH.md

In the project root: date, audit result and Lighthouse table, checklist results, open items with an owner for each, and a clear verdict: **ready**, **ready after listed fixes**, or **not ready**.
