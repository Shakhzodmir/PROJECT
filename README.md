# Projects

Seven Figma designs turned into clickable demos: screens built in HTML, plus some shown as design images with click areas. All content is mock data.

**Open the demos: https://shakhzodmir.github.io/PROJECT/**

<p align="center">
  <img src="assets/hub/daladan.jpg" width="23%" alt="Daladan app, home screen" />
  <img src="assets/hub/kitchen.jpg" width="23%" alt="Kitchen app, menu screen" />
  <img src="assets/hub/cefr.jpg" width="23%" alt="CEFR center app, home screen" />
  <img src="assets/hub/huquq.jpg" width="23%" alt="Huquq maktabi app, home screen" />
</p>

| Demo | Type | What it is | Size | Open | Design |
| --- | --- | --- | --- | --- | --- |
| **Daladan** | Mobile app | Marketplace app for farm products: browse and search, filters, product pages, notifications, profile and a help center. | 16 screens | [Open demo](https://shakhzodmir.github.io/PROJECT/daladan-app/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=2-6306) |
| **Kitchen** | Mobile app | Food ordering app: phone sign-up, menu, build-your-own set, cart, checkout, payment cards and order history. | 19 screens | [Open demo](https://shakhzodmir.github.io/PROJECT/kitchen-app/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=2-6303) |
| **CEFR center** | Mobile app | Speaking-test practice app: sign-up, results, and a timed four-part test with a counting and a recording phase. | 21 screens | [Open demo](https://shakhzodmir.github.io/PROJECT/cefr-center-app/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=1-25229) |
| **Huquq maktabi** | Mobile app | Legal-education app: sign-up, courses with lessons and tests, legal advice, saved lessons, certificates and surveys. | 39 screens | [Open demo](https://shakhzodmir.github.io/PROJECT/huquq-maktabi-app/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=0-1) |
| **Amal IT** | Website | Company website for an IT business: services, news, portfolio and a contact form. | 8 pages | [Open demo](https://shakhzodmir.github.io/PROJECT/amal-it-web/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=2-100793) |
| **Let's travel** | Website | Hotel and excursion booking website: search, booking steps and a feedback dialog. | 8 pages | [Open demo](https://shakhzodmir.github.io/PROJECT/lets-travel-web/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=2-6304) |
| **Online o'quv markazi** | Website | Learning-center platform: a public site with courses and payment, plus student, teacher, admin and director areas. | 27 pages | [Open demo](https://shakhzodmir.github.io/PROJECT/oquv-markazi-web/index.html) | [Figma](https://www.figma.com/design/p8voVsV35wCXTBWDHovEwE/PROJECTS?node-id=2-6305) |

138 screens and pages in total. Every demo has its own folder with its own README with a list of screens.

## Open locally

1. Download or clone this repository.
2. Double-click `index.html` in the repository root (the hub), or the `index.html` inside any demo folder.

No server, no build step, no dependencies. Everything is plain HTML, CSS and vanilla JavaScript with self-hosted fonts and relative links, so the folders also work when they are copied somewhere else or published as static files (for example with GitHub Pages).

## How the demos behave

- All data is mock data. Forms accept anything and nothing is sent anywhere.
- State such as sign-in, cart or theme is kept in the browser's `localStorage` and can be reset.
- Mobile apps appear in a phone-shaped frame on wide windows and fill the screen on a phone. Add `#/__screens` to the address of an app to list every screen.
- Each demo has a link back to this hub.

## Structure

```
index.html            the hub: one card per demo
assets/               hub fonts, styles and preview images
daladan-app/          Daladan
kitchen-app/          Kitchen
cefr-center-app/      CEFR center
huquq-maktabi-app/    Huquq maktabi
amal-it-web/          Amal IT
lets-travel-web/      Let's travel
oquv-markazi-web/     Online o'quv markazi
```

Each demo folder contains `index.html`, `assets/` (css, js, fonts, icons, images), and its own `README.md`.
