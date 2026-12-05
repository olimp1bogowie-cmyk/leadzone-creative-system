# Site header

Sticky top bar with brand, main navigation, a call-to-action button and a mobile menu toggle. Includes a skip link.

## Files

- `site-header.html`: markup (skip link + header)
- `site-header.css`: styles
- `site-header.js`: mobile menu toggle

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

1. Copy the markup to the top of `<body>`. Keep the skip link first.
2. Make sure your `<main>` has `id="main"` (the skip link target).
3. Add this line to `<head>` **before** the stylesheets, so the mobile layout is right on first paint (no layout shift):
   ```html
   <script>document.documentElement.classList.add('js')</script>
   ```
4. Load the script at the end of `<head>` with `defer`:
   ```html
   <script src="js/site-header.js" defer></script>
   ```
5. On multi-page sites, mark the current page link with `aria-current="page"`.

## Accessibility

- Without JavaScript the navigation stays visible and wraps under the brand. Nothing is hidden behind a script.
- The toggle is a real `<button>` with `aria-expanded` and `aria-controls`. Escape closes the menu and returns focus to the toggle.
- Every link and the toggle are at least 44px tall (`--tap-target`).
- The `<nav>` has `aria-label="Main"` so it is distinguishable from the footer navigation.

## Customizing

- Breakpoint: `47.99em` in the CSS. Change it in one place if your nav needs more room.
- Height: `--header-height` in tokens.css. It is also used for `scroll-padding-top`, so anchor jumps are not hidden under the sticky header.

## Limitations and notes

- The mobile menu opens inline (pushes content down). There is no off-canvas drawer and no focus trap, on purpose: an inline menu needs neither.
- No dropdown submenus. If you need them, use a disclosure pattern (button + list), not hover menus.
