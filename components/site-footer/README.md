# Site footer

Brand line, secondary navigation, contact details and legal line.

## Files

- `site-footer.html`
- `site-footer.css`

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

Copy to the end of `<body>`. Use `<address>` only for the contact details of the site owner.

## Accessibility

- The footer `<nav>` has `aria-label="Footer"`.
- Phone numbers use non-breaking spaces (`&nbsp;`) so they never wrap mid-number, and `tel:` links use the international format.

## Customizing

- Colors: `--color-inverse-*` tokens.

## Limitations and notes

- Polish businesses must show company identification on the website (name, address, NIP/KRS where applicable). See `docs/legal-poland.md`.
