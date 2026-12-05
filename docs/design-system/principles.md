# Principles

These are the decisions the rest of the system is built on. When something is unclear, go back to them.

## 1. The page has one job

A small business site exists to turn a visitor into an enquiry. Every section answers a question the visitor has before acting: what is this, is it for me, can I trust it, how much, how does it work, how do I start. A section that answers none of them is decoration and should be cut.

## 2. Content first, then layout

Write the brief and the copy before choosing a layout. A layout chosen first will be filled with filler. The components accept real content of very different lengths; test them with the real text, not lorem ipsum.

## 3. Tokens, not values

Components use semantic tokens only: `--color-text`, `--space-m`, `--radius-l`. Raw values live in one `:root` block. This makes rebranding a matter of editing one file, keeps spacing and color consistent, and makes design review simple: any raw value outside the token block is a question.

## 4. Semantic HTML, progressive enhancement

The HTML works on its own: headings in order, lists for lists, `<details>` for disclosure, real `<button>` and `<a>` elements, labels on every field. CSS styles it, and JavaScript only adds behaviour that improves an already working page (the mobile menu, inline form errors). If the script fails to load, the visitor can still read everything and send the form.

## 5. Accessible by default, not by audit

WCAG 2.2 AA is the floor. In practice that means: contrast checked for every token pair (`tools/check-contrast.mjs`), visible focus on every interactive element, tap targets of at least 44px, motion that respects `prefers-reduced-motion`, and no information carried by color alone.

## 6. Fast by default

No framework, no build step, one stylesheet, one deferred script, system fonts unless the brand needs a web font, and images in modern formats at the size they are shown. A site built from these components scores 100 for performance in Lighthouse's mobile profile before images are added; keeping it there is mostly about images.

## 7. Honest content

No invented reviews, numbers, logos, awards or urgency. The components have slots for proof, and the rule is that an empty slot is removed, not filled with something made up. Besides being dishonest, fake reviews are an unfair commercial practice under EU consumer law.

## 8. Original per client

The system gives structure and quality, not a look. Two clients built with it should not look alike: each gets its own palette, type, imagery and distinctive details, decided in the design step from that client's brief.
