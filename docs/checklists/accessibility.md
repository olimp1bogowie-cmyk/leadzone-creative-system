# Accessibility checklist (WCAG 2.2 AA)

## Structure
- [ ] **auto** (`seo`, `a11y`) `<html lang>` set; one `<h1>`; heading levels not skipped.
- [ ] **auto** (`a11y`) Landmarks: `header`, `nav` (labelled if more than one), `main`, `footer`; all content inside a landmark.
- [ ] **manual** The reading order with CSS off matches the visual order.
- [ ] **manual** Passages in another language have their own `lang` attribute.

## Text and color
- [ ] **auto** (`a11y`, `tools/check-contrast.mjs`) Text contrast at least 4.5:1 (3:1 for large text); UI component boundaries and focus rings at least 3:1.
- [ ] **manual** Nothing is communicated by color alone (errors have text, the featured plan has a badge).
- [ ] **manual** Text can be resized to 200% without loss of content.

## Images and media
- [ ] **auto** (`seo`, `a11y`) Every `<img>` has an `alt` attribute.
- [ ] **manual** Alt text describes the image's purpose in context; decorative images have `alt=""`.
- [ ] **manual** Video has captions; no media autoplays with sound.

## Keyboard and focus
- [ ] **manual** Every interactive element can be reached and used with Tab, Shift+Tab, Enter, Space and Escape.
- [ ] **manual** Focus is always visible, including on dark sections and the footer.
- [ ] **manual** The skip link appears on first Tab and moves focus to `<main>`.
- [ ] **manual** The mobile menu: toggle announces expanded/collapsed, Escape closes it and focus returns to the toggle.
- [ ] **manual** No `tabindex` above 0.

## Forms
- [ ] **auto** (`a11y`) Every field has a label.
- [ ] **manual** Required fields are indicated in text, not only with `*` or color.
- [ ] **manual** Submitting with errors: an error summary is announced, focus moves to the first invalid field, each error says how to fix it.
- [ ] **manual** `autocomplete` attributes on name, email, phone, address fields.

## Interaction
- [ ] **auto** (`a11y`) Touch targets at least 24x24 CSS px or spaced apart (axe-core `target-size`, WCAG 2.5.8). The components aim for 44px.
- [ ] **manual** Animations respect `prefers-reduced-motion`; nothing flashes more than three times per second.
- [ ] **manual** Content is usable at 320px width without horizontal scrolling (**auto** `responsive` checks overflow, not usability).

## Real-world check (manual, before launch)
- [ ] Use the home page and the contact form with a screen reader for five minutes (VoiceOver on macOS/iOS, NVDA on Windows, TalkBack on Android).
- [ ] Use the whole site with the keyboard only.
