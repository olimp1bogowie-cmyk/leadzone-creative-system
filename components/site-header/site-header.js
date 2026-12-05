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
