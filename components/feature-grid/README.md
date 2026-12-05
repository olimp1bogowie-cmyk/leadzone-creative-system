# Feature grid

Cards for services or benefits. The grid adapts to the available width without media queries.

## Files

- `feature-grid.html`
- `feature-grid.css`

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

Copy the section. Three to six cards work best. Use inline SVG icons with `aria-hidden="true"` (they are decoration; the heading carries the meaning).

## Accessibility

- The cards are list items, so screen readers announce "list, 3 items".
- Icons are hidden from assistive technology.

## Customizing

- Minimum card width: `--grid-min` (default `15rem`).
- Inside `.section--surface` the cards switch from a border to a soft shadow.

## Limitations and notes

- Cards are not links. If each service has its own page, wrap the title in a link and make the whole card clickable with a `::after` overlay on that link, not by wrapping the card in `<a>`.
