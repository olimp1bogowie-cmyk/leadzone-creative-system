// ===== site-header.js =====
(() => {
// Mobile navigation toggle. Progressive enhancement: without JavaScript the
// navigation stays visible and wraps, so the site still works.
// Needs this in <head>, before any stylesheet-dependent paint:
//   <script>document.documentElement.classList.add('js')</script>
for (const header of document.querySelectorAll('[data-site-header]')) {
  const toggle = header.querySelector('[data-nav-toggle]');
  const nav = document.getElementById(toggle?.getAttribute('aria-controls'));
  if (!toggle || !nav) continue;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  // Close after choosing a link (in-page anchors would otherwise leave the menu open).
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  // Reset when resizing to desktop so the menu is never stuck closed.
  matchMedia('(min-width: 48em)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
})();

// ===== contact-form.js =====
(() => {
// Contact form enhancement: inline validation messages, accessible errors,
// and sending with fetch so the visitor stays on the page.
// Without JavaScript the form still posts normally to its action URL.
const MESSAGES = {
  valueMissing: {
    name: 'Please enter your name.',
    email: 'Please enter your email address.',
    message: 'Please write a short message.',
    consent: 'Please accept so we can reply to you.',
  },
  typeMismatch: { email: 'This does not look like an email address, e.g. name@example.com.' },
  tooShort: { message: 'Please add a bit more detail (at least 10 characters).' },
};
const DEFAULT_ERROR = 'Please check this field.';

function messageFor(field) {
  const v = field.validity;
  for (const key of ['valueMissing', 'typeMismatch', 'tooShort', 'tooLong', 'patternMismatch']) {
    if (v[key]) return MESSAGES[key]?.[field.name] || DEFAULT_ERROR;
  }
  return '';
}

function showError(field) {
  const msg = messageFor(field);
  const errorEl = document.getElementById(`${field.id}-error`);
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (errorEl) {
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
  }
  return !msg;
}

for (const form of document.querySelectorAll('[data-contact-form]')) {
  // The script shows its own messages, so turn off the browser bubbles. Without
  // JavaScript this line never runs and native validation still protects the form.
  form.noValidate = true;
  const status = form.querySelector('[role="status"]');
  const submit = form.querySelector('[type="submit"]');
  const fields = [...form.querySelectorAll('input, textarea, select')].filter((f) => f.name && f.name !== 'website');
  const setStatus = (text, kind) => {
    status.textContent = text;
    status.classList.toggle('is-error', kind === 'error');
    status.classList.toggle('is-success', kind === 'success');
  };

  // Validate a field once the visitor leaves it, then live while they fix it.
  for (const field of fields) {
    field.addEventListener('blur', () => field.value && showError(field));
    field.addEventListener('input', () => field.getAttribute('aria-invalid') === 'true' && showError(field));
    field.addEventListener('change', () => field.type === 'checkbox' && showError(field));
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const invalid = fields.filter((f) => !showError(f));
    if (invalid.length) {
      setStatus(`Please correct ${invalid.length} field${invalid.length > 1 ? 's' : ''} marked below.`, 'error');
      invalid[0].focus();
      return;
    }

    if (form.hasAttribute('data-demo')) {
      setStatus('Demo mode: the form is valid, but nothing was sent. Remove data-demo and set the action URL to go live.', 'success');
      return;
    }

    submit.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    setStatus('Sending…');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok === false) throw new Error(data.error || `HTTP ${response.status}`);
      form.reset();
      setStatus(data.message || 'Thank you. Your message has been sent.', 'success');
    } catch (err) {
      const fallback = form.dataset.fallbackEmail;
      setStatus(
        `Sorry, the message could not be sent (${err.message}).` + (fallback ? ` Please email ${fallback} instead.` : ' Please try again later.'),
        'error',
      );
    } finally {
      submit.removeAttribute('aria-busy');
      submit.disabled = false;
    }
  });
}
})();
