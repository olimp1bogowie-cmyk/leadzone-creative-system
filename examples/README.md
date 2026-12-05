# Examples

## demo-site

A one-page site plus privacy and 404 pages for **Spoke & Kettle**, a fictional bicycle repair workshop. It exists to show the system used end to end, and it passes `node tools/audit.mjs examples/demo-site --strict` in CI.

How it was made:

1. `node tools/new-site.mjs examples/demo-site --name "Spoke & Kettle" --url https://example.com --sections hero,feature-grid,steps,pricing,faq,contact-form`
2. The placeholder copy was replaced section by section, and an extra "Visit" section (opening hours) was added using `.stack` and a few site-specific rules.
3. The semantic color, font and radius tokens at the top of `css/styles.css` were changed to a warm palette with a self-hosted variable font (Bricolage Grotesque, SIL OFL), and checked with `tools/check-contrast.mjs`.
4. Site-specific rules were added at the end of `css/styles.css`.

Everything about the business is invented and labelled as such on the page: the name, the town, the prices, the opening hours. The domain is the reserved `example.com`, and the phone number is from a UK range reserved for drama (01632 960xxx). There are no testimonials, because a fictional business has no real customers to quote.

The contact form runs in demo mode (`data-demo`): it validates but does not send, since the demo has no backend. `lz-audit.config.json` allows that with `content.allowDemoForm`, and allows the `example.com` domain with `content.allowExampleDomain`.

Preview it:

```bash
node tools/serve.mjs examples/demo-site
```
