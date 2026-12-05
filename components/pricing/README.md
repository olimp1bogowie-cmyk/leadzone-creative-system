# Pricing

Two to four plans with a highlighted one.

## Files

- `pricing.html`
- `pricing.css`

Every component also needs `core/tokens.css` and `core/base.css`.

## Usage

Copy the section. Keep the same feature order in every plan so they are easy to compare. Put conditions that change the price in `.pricing__note`.

## Accessibility

- The featured plan is marked with a text badge and a thicker border, not only by color.
- The check marks are drawn with a CSS mask in the brand color and hidden from assistive technology (they are generated content).

## Customizing

- Featured plan: add `pricing__plan--featured` and a `.pricing__badge`.

## Limitations and notes

- Consumer law in many countries (including Poland and the EU) requires prices shown to consumers to include VAT. Say so explicitly.
