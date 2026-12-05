# Steps

A numbered process (how it works). Numbers come from a CSS counter, so the markup stays a plain ordered list.

## Files

- `steps.html`
- `steps.css`

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

Copy the section. Three to five steps.

## Accessibility

- `<ol>` gives the order to assistive technology. The decorative numbers are generated content.

## Customizing

- Number format: `counter(step, decimal-leading-zero)` gives 01, 02. Use `decimal` for 1, 2.
