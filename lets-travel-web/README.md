# Let's travel

Clickable front-end demo of a travel booking website (hotels and excursions: search, results, details, booking forms), built from a Figma design with plain HTML, CSS and vanilla JavaScript. Mock data, no backend, no build step.

> **Demo - mock data.** Hotels, prices, reviews and names are invented placeholders. Nothing is sent anywhere. Sign-in is simulated (a flag in `localStorage`).

![Hotel search results](docs/screens/hotels.png)

## Open it

Double-click `index.html` (works from `file://`, no server needed). Every page is a plain `.html` file; all links are relative, so the folder also works from a sub-path of a static host.

Handy URL parameters: `?auth=in` / `?auth=out` (logged-in or logged-out header), `?theme=dark` / `?theme=light`.
The strip under the footer links to every page, has the dark-theme switch and "Сбросить демо" (clears the saved demo state).

## Pages

| page | file | what it is |
|---|---|---|
| Home | `index.html` | hero search (hotels, tours, excursions, car rental, taxi, flights), hot tours, destinations |
| Hotels | `hotels.html` | search results: filter panel, sort, list / grid view |
| Hotel | `hotel.html` | hotel details, rooms, reviews |
| Excursions | `excursions.html` | excursion landing |
| Excursion list | `excursion-list.html` | excursions of a country |
| Excursion | `excursion.html` | excursion details, reviews, photo modal |
| Hotel booking | `hotel-booking.html` | guests form |
| Excursion booking | `excursion-booking.html` | tickets, pick-up, payment |

## Structure

```
index.html, hotels.html, ...        one file per page (plain HTML shell + one script per page)
assets/css/   fonts.css tokens.css base.css components.css  pages/<page>.css
assets/js/    routes.js core.js icons-data.js data.js ui.js layout.js  pages/<page>.js
assets/fonts/ self-hosted woff2      assets/icons/ SVG icons      assets/img/ photos, logos
docs/screens/ screenshots for this README
```

`layout.js` renders the shared header and footer, `ui.js` has the shared UI pieces (hotel card, review card, search field group with calendar and guests popovers, stepper, popovers), `data.js` holds the mock data. Light and dark themes are one implementation (CSS variables, `data-theme` on `<html>`).

## Fonts

Self-hosted, open licences (SIL OFL 1.1): **Inter** (body; stands in for the design's SF Pro Text) and **Onest** (headings; stands in for the design's "Stapel", which is not an open font). Packaged from `@fontsource`.

## Picture screens

Six pages are built in HTML. `excursion-list.html` and `excursion.html` show the Figma design as an image with clickable areas between the real header and footer.
