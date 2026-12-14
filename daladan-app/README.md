# Daladan

Clickable demo of **Daladan**, a farm-products marketplace app for Uzbekistan (Uzbek, mobile 393 x 852): sign-up, home feed, search, product pages, listings, favourites and a profile with a light / dark theme.

> **Demo - mock data.** Everything on screen is sample content kept in your browser (localStorage). Nothing is sent anywhere. Names and phone numbers are placeholders ("Ism Familiya", "+998 00 000 00 00"); the prototype has no real sign-in, calls or payments.

## How to open

Double-click `index.html` - any current browser, no server, no install, no internet. On a desktop the app is shown inside a phone frame; in a window narrower than 500 px it fills the screen.

- Start screen: splash, then onboarding and sign-up (any phone number and any 4-digit code except `0000` work).
- `index.html#/__screens` lists every screen; `reset` in the footer note clears the saved demo data.
- Add `?theme=dark` to a screen link (for example `index.html#/profile?theme=dark`) to preview the dark theme without changing the saved setting. In the app: Profil > dark mode.

## Screens (16)

splash, onboarding, signup-phone, signup-sms, signup-profile, home, notifications, search, filter, product, add-listing, edit-listing, favourites, my-products, profile, help-center. The source is a Figma file with a light and a dark set of the same screens; both themes use one implementation (`assets/css/tokens.css`).

## Structure

```
index.html              entry point (classic scripts, relative paths)
assets/css/             fonts, tokens (light/dark), stage, base, shared components, screens/<package>.css
assets/js/              core + router (hash routes #/home), ui.js (shared builders), data.js (mock data), screens/<package>.js
assets/fonts/           Nunito Sans (self-hosted woff2)
assets/icons/           SVG icons (also inlined in assets/js/icons-data.js)
assets/img/             products, shared (banners, avatar, seller), flags, categories
```

## Notes on the design

- The dark "Xabarlar" label of the first notifications tab is shown as "Yangiliklar" in both themes.
- "Filter" and "Maxsulotni ko’rish" (edit listing) exist only as dark frames in the design; their light versions are derived from the other screens.
- The design draws the "dark mode" switch of the profile with the same grey knob (right) in both themes; the demo switch behaves like a real one: off = knob left / grey, on = knob right / green.
- The onboarding button keeps the designer's placeholder label "Splash Screens".

## Credits

- Typeface: **Nunito Sans** by Vernon Adams, Jacques Le Bailly and others, SIL Open Font License 1.1, self-hosted from the [Fontsource](https://fontsource.org) packages.
- Design: the "Daladan" mobile app design file (Figma) by the project owner.
