# Security

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's private vulnerability reporting on this repository ("Security" tab, "Report a vulnerability"). You should get a reply within seven days.

## Scope

The parts that run on servers or handle untrusted input are the most relevant:

- `components/contact-form/send.php`: the PHP form handler (input validation, header injection, rate limiting).
- `components/contact-form/contact-form.js`: client-side form handling.
- `tools/lib/server.mjs`: the local static server used by the audit. It is meant for local use only and binds to 127.0.0.1; do not expose it to a network.
- `tools/plugin-run.mjs`: installs npm dependencies into the Claude Code plugin data directory.

The audit tool loads the site it audits in headless Chrome. Do not audit sites you do not trust with the browser checks enabled.
