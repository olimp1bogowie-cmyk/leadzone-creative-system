---
description: Interview the site owner and write site-brief.md, the single source of truth for a new website (business facts, audience, offer, proof, goal, pages, tone, legal identity). Use at the start of any new website project, or when the user asks for a website brief.
argument-hint: "[business name or short description]"
---

# Website brief

Goal: a `site-brief.md` in the project root that someone who has never met the client could build the site from. Every later step (design, build, audit) reads it.

## Rules

- **Never invent facts.** Prices, years in business, numbers of customers, certificates, reviews, addresses, guarantees: only what the user gives you. If something is unknown, write `[MISSING: what is needed]` in the brief. The audit and the launch check will surface these.
- **Do not offer sample, example or "test" data** to fill gaps, not even clearly labelled. Placeholder facts end up on live pages. Unknown stays `[MISSING]`.
- Ask in rounds of at most 5 questions. Use the user's answers to decide the next round. Stop asking when the template is filled or the user says to continue with gaps.
- If the user pasted existing material (old website text, a Google Business Profile, a flyer), extract from it first and only ask about what is missing.
- Write the brief in the language the website will be in.

## Process

1. If `site-brief.md` already exists, read it and ask only about `[MISSING: ...]` items and anything the user wants to change.
2. Otherwise start from the template in [brief-template.md](brief-template.md). Initial context: $ARGUMENTS
3. Round 1, the business: what it sells, to whom, where (service area), what makes it different in the customer's eyes, main competitor alternatives.
4. Round 2, the conversion: the one action the site must drive (call, form, booking, visit), how fast the business answers, what the customer needs to know before acting (price range, process, availability).
5. Round 3, proof and content: real reviews (with permission), photos they own, guarantees they actually honour, FAQ they hear on the phone, tone of voice (e.g. plain and direct, warm, technical) and words to use or avoid.
6. Round 4, practical: domain, hosting, language(s), legal identity shown on the site (company name, address, tax/registration numbers), who receives form messages, any analytics or third-party embeds they want.
7. Write `site-brief.md`. Show the user a short summary: what is filled, what is `[MISSING]`, and which gaps block the build (usually: the conversion goal, the offer, and legal identity).

## Next step

Tell the user the next step is `/lz-site:design`.
