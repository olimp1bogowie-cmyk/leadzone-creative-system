# Contact form

Accessible contact form with inline validation, a honeypot field, a privacy notice, and a PHP handler for shared hosting.

## Files

- `contact-form.html`: markup
- `contact-form.css`: styles
- `contact-form.js`: validation messages and sending with fetch
- `send.php`: server handler (PHP 8.0+)

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

1. Copy the markup. **Remove `data-demo`** from the `<form>`; with it, the form validates but sends nothing.
2. Set `action` to your endpoint. Options:
   - **Shared PHP hosting**: upload `send.php`, edit the three constants at the top (`TO_EMAIL`, `FROM_EMAIL`, `SUCCESS_URL`), create the thank-you page.
   - **A form service** (Formspree, Basin, Netlify Forms, etc.): set `action` to their URL. The script sends `Accept: application/json` and reads `{ ok, message }` or the HTTP status.
3. Optional: `data-fallback-email="hello@example.com"` on the form shows that address if sending fails.
4. Link the privacy notice under the form to your real privacy policy.

### Privacy notice or consent checkbox?

The form ships with a short **notice** (what the data is used for + link to the privacy policy), not a required consent checkbox. Replying to someone who wrote to you does not usually need consent under the GDPR: another legal basis (steps at the person's request before a contract, or legitimate interest) normally fits better, and the Polish data protection authority (UODO) has pointed out that asking for consent when another basis applies can breach the transparency principle. Many Polish sites still use a checkbox. If the business or its lawyer wants one, add this before the submit button and uncomment the matching check in `send.php`:

```html
<div class="field field--check">
  <input id="cf-consent" name="consent" type="checkbox" value="yes" required aria-describedby="cf-consent-error">
  <label for="cf-consent">I agree to the processing of my data to answer this message, as described in the <a href="privacy.html">privacy policy</a>.</label>
  <p class="field__error" id="cf-consent-error" hidden></p>
</div>
```

This is information, not legal advice. See `docs/legal-poland.md`.

`send.php` was tested locally (PHP 8.3, `php -S`) for: wrong method (405), validation errors (422 with per-field messages), honeypot (fake 200), CR/LF stripped from the name field, and rate limiting (429 after 5 messages per hour per IP). Actual delivery was not tested: it depends on your host's `mail()`.

## Accessibility

- Every field has a visible `<label>`. Placeholders are not used as labels.
- Errors are text next to the field, linked with `aria-describedby`, and the field gets `aria-invalid`. Color is not the only signal.
- On submit with errors, a summary goes to the live region and focus moves to the first invalid field.
- `autocomplete` attributes let browsers and password managers fill the form.
- Without JavaScript the form posts normally and the browser's built-in validation still applies. The script turns that off (`form.noValidate = true`) only when it can show its own messages.

## Customizing

- Error texts: the `MESSAGES` object at the top of contact-form.js.

## Limitations and notes

- `mail()` is unreliable on many hosts (spam folder, silently dropped). For production prefer SMTP (for example PHPMailer) and configure SPF/DKIM for the sender domain.
- The honeypot and rate limit stop simple bots, not targeted spam. Add a CAPTCHA (Turnstile, hCaptcha) only if spam becomes a real problem: it costs conversions and may need consent.
- Rate limit state is stored in the system temp directory, keyed by a hash of the IP. Behind a proxy or CDN every visitor may share one IP: adjust `REMOTE_ADDR` handling.
- See `docs/legal-poland.md` for what the privacy notice and policy need to cover in Poland.
