# Amal IT - website demo

Clickable demo of a company website for **Amal IT** (IT services, Uzbek language): 8 linked pages, built from a Figma design with plain HTML, CSS and JavaScript. **Demo: all data is mock data, nothing is sent anywhere.**

## Open it

Double-click `index.html` (or open it in any current browser). No server, no build step, no internet connection needed: fonts, icons and images are included, there are no external requests.

Designed for a 1440 px wide window; below that the layout is fluid (3 -> 2 -> 1 columns, hamburger menu below 1100 px, works down to 390 px).

## Pages

| file | page |
|---|---|
| `index.html` | Home (start page) |
| `about.html` | Biz haqimizda (About) |
| `services.html` | Xizmatlarimiz (Services) |
| `service-web.html` | Xizmatlarimiz / Veb saytlar (service detail) |
| `news.html` | Yangiliklar (News list) |
| `news-article.html` | Yangiliklar / Web 3.0 nima? (Article) |
| `portfolio.html` | Portfolio (with filter tabs) |
| `contact.html` | Biz bilan bo'glanish (Contact, form with validation) |

Things that are not part of the design (language switch, social icons, services without a detail page, portfolio items) show a small "Demo" message instead of navigating. The contact forms validate the fields and answer with a Demo confirmation; they send nothing. The phone number and e-mail address shown on the site are placeholders.

## Structure

```
*.html                     one file per page (shared header + footer are rendered by assets/js/layout.js)
assets/css/                fonts.css, tokens.css, base.css, components.css, pages/<page>.css
assets/js/                 routes.js, core.js, icons-data.js, data.js, ui.js, layout.js, pages/<page>.js
assets/fonts/              self-hosted Inter and Public Sans (woff2)
assets/icons/              SVG icons (inlined by icons-data.js)
assets/img/                common/ (logo, flag) and one folder per page package
```

Plain classic scripts (no modules, no `fetch`), so everything works from `file://`.

## Credits

- Fonts: [Inter](https://rsms.me/inter/) and [Public Sans](https://public-sans.digital.gov/), both SIL Open Font License 1.1 (via the fontsource packages).
- Icons: Material icons (Apache License 2.0), drawn in the Figma file; technology logos belong to their owners.
- Design: Amal IT Figma file (company design).
