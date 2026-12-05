# Legal basics for business websites in Poland

**This is information, not legal advice.** It lists the topics a typical small business website aimed at Polish customers has to cover, with the statutes they come from, so that developers know what to ask the client and what to check before launch. Laws change and every business is different: for anything beyond a simple brochure site (online shop, bookings with payment, newsletters, user accounts, analytics and advertising), the client should get advice from a lawyer.

Last reviewed: December 2026. If you find something outdated, please open an issue with a link to the current source.

Abbreviations used below: **RODO** is the Polish name of the GDPR (Regulation (EU) 2016/679). **UŚUDE** is the Act of 18 July 2002 on providing services by electronic means (*ustawa o świadczeniu usług drogą elektroniczną*). **PKE** is the Electronic Communications Law of 12 July 2024 (*Prawo komunikacji elektronicznej*), which replaced the Telecommunications Law on 10 November 2024.

## 1. Who runs the site: business identification

UŚUDE art. 5 requires a service provider to make basic information available on the site clearly, unambiguously and directly:

- electronic contact addresses (in practice: an email address),
- for a person: first name, last name, place of residence and address; for a company: its business name, registered seat and address,
- if the activity needs a permit: the permit and the authority that issued it.

The same article points to the Entrepreneurs Law (*Prawo przedsiębiorców*) art. 20, which requires a business to use its tax number (NIP) in dealings and to state it in offers made electronically.

What this means on the page: the footer or a contact page carries the full business name, address, email and NIP. Companies registered in KRS usually add the KRS number. For a **działalność nierejestrowana** (unregistered small activity) there is no CEIDG entry, but the name, address and email are still required; ask the client whether they have a NIP to show.

## 2. Privacy: RODO (GDPR)

Any site that receives personal data (a contact form, an email link that people use, a booking request) needs:

- **A privacy policy** that gives the information required by RODO art. 13: who the controller is and how to contact them, the purposes and legal basis of processing, recipients (hosting company, email provider, form service), retention period, the person's rights (access, rectification, erasure, restriction, objection, portability) and the right to complain to the President of UODO (the Polish data protection authority).
- **A short notice at the form** with a link to the policy. The contact form component ships with one.
- **Contracts with processors** (hosting, email, form services) where they process data on the client's behalf. Most providers offer a standard data processing agreement.

### Consent checkbox under the contact form?

Many Polish sites add a required "I consent to the processing of my data" checkbox. It is often not the right tool. RODO art. 6(1) lists six legal bases, and consent is only one of them. Answering someone who wrote to you usually fits "steps at the request of the data subject prior to entering into a contract" (art. 6(1)(b)) or legitimate interest (art. 6(1)(f)). The Polish data protection authority's guidance on consent points out that asking for consent where another legal basis applies can itself breach the transparency and fairness principle, because the person is led to believe they can withdraw consent and stop the processing.

Practical choice: a notice ("We use these details only to reply to your message. More in the privacy policy.") is the default in the components. A separate, optional consent checkbox is right for things that really depend on consent, such as a newsletter.

## 3. Cookies and similar technologies: PKE art. 399

Storing information on a visitor's device or reading it (cookies, `localStorage`, tracking pixels, fingerprinting scripts) requires that the visitor is first informed clearly about the purpose and then consents. The exception is storage that is **necessary** to transmit a message or to provide a service the visitor explicitly asked for (for example, a shopping cart or a login session). The rules on cookies did not change in substance when PKE replaced the Telecommunications Law, and consent must meet the RODO standard: freely given, specific, informed and unambiguous (PKE art. 400).

What this means for the sites this system produces:

- **A site with no analytics, no ads and no third-party embeds sets no cookies, and needs no cookie banner.** The components and the demo site set none.
- Adding Google Analytics, Meta Pixel, Hotjar, embedded YouTube videos or Google Maps changes that: they set or read identifiers, so a consent mechanism is needed that **blocks them until the visitor agrees**. A banner that only informs ("by using this site you accept cookies") does not meet the standard.
- Prefer options that avoid the question: cookieless analytics, a static map image linking to Google Maps, a video thumbnail that loads the player only on click.
- Self-host fonts. Loading Google Fonts from Google's servers sends each visitor's IP address to Google; a German court (LG München I, 20 January 2022, 3 O 17493/20) found this to be a GDPR breach.

## 4. Prices

The Act of 9 May 2014 on informing about prices of goods and services (*ustawa o informowaniu o cenach towarów i usług*):

- Prices shown to consumers must include VAT (art. 3 sec. 2). Showing net prices only is acceptable only for offers addressed exclusively to businesses, and then it should be stated clearly.
- **Discounts:** whenever a lower price is announced for goods **or services**, the lowest price from the 30 days before the discount must be shown next to it (art. 4 sec. 2, from the EU Omnibus Directive). UOKiK and the trade inspection actively fine wording that is not explicit, so write it out: "najniższa cena z 30 dni przed obniżką".

## 5. Terms of service (regulamin)

UŚUDE art. 8 requires a service provider who provides services by electronic means to set terms of service (*regulamin*) and make them available free of charge before the contract is concluded. Typical examples: user accounts, newsletters, online booking systems, online shops (which also need consumer law information on withdrawal rights and complaints).

Whether a plain contact form on a brochure site is a "service provided by electronic means" that needs a *regulamin* is not settled in practice; lawyers' opinions differ. If the site has anything beyond a contact form, ask the client's lawyer for terms.

## 6. Accessibility: the Polish Accessibility Act

The Act of 26 April 2024 on ensuring that certain products and services meet accessibility requirements (*Polski Akt o Dostępności*, PAD), implementing the European Accessibility Act, applies from **28 June 2025**. It covers, among others, **e-commerce services**: services offered at a distance through websites and mobile apps at the consumer's request in order to conclude a contract.

- **Microenterprises are excluded for services** (fewer than 10 employees and annual turnover or balance sheet total not exceeding EUR 2 million). Most small local business sites fall under this exclusion.
- A brochure site with only a contact form is generally not an e-commerce service. An online shop or a booking system with payment usually is.
- Businesses that are covered must meet the accessibility requirements (in practice, the harmonised standard EN 301 549, which references WCAG) and publish information about how the service meets them.

Whatever the law requires, building to WCAG 2.2 AA is the default in this system: it is cheaper to build accessibly from the start than to fix later, and it affects real customers (older people, people on small phones, in sunlight, with a broken arm).

## 7. Content, reviews and images

- **Reviews**: shown reviews must come from real customers. Since the Omnibus changes (1 January 2023), Polish consumer law treats publishing fake reviews, or claiming reviews come from real customers without reasonable steps to verify it, as an unfair market practice. A business that shows reviews should also say whether and how it verifies them.
- **Images, fonts, icons, texts**: use only material the client owns or has a licence for, and keep a record of the source. Photos of identifiable people need their permission to publish their image (*prawo autorskie* art. 81).

## Pre-launch questions for the client

1. Exact business name, address, NIP (and KRS or other register number, if any). Does the activity need a permit?
2. Who receives form messages, and which providers handle the data (hosting, email, form service)?
3. How long are enquiries kept?
4. Will the site use analytics, ads, chat, maps or embedded videos? (Each one triggers the cookie consent question.)
5. Is anything sold or booked online? (Terms of service, consumer information, possibly the Accessibility Act.)
6. Are the reviews real and verifiable? Are all photos licensed or owned?
7. How many employees and what turnover? (Only relevant if the site sells online: microenterprise exclusion from PAD.)

## Sources

- Act on providing services by electronic means (UŚUDE): [isap.sejm.gov.pl, Dz.U. 2002 nr 144 poz. 1204](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20021441204)
- Electronic Communications Law (PKE): [Dz.U. 2024 poz. 1221](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20240001221)
- Entrepreneurs Law: [Dz.U. 2018 poz. 646](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20180000646)
- Act on informing about prices of goods and services: [Dz.U. 2014 poz. 915](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20140000915)
- Polish Accessibility Act (PAD): [Dz.U. 2024 poz. 731](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20240000731) and the government guide at [gov.pl/web/dostepnosc-cyfrowa](https://www.gov.pl/web/dostepnosc-cyfrowa/polski-akt-o-dostepnosci--uslugi-handlu-elektronicznego)
- GDPR (RODO): [EUR-Lex 32016R0679](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- UODO (Polish data protection authority): [uodo.gov.pl](https://uodo.gov.pl)
