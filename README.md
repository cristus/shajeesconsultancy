# Shajees Consultancy website

Static site with no dependencies. Pages are generated from data files by `build.js`.

```
npm run build     # writes ./public
npm run serve     # build + preview at http://localhost:4321
```

## Hosting (Cloudflare Pages)

Live at **https://shajeesconsultancy.com** (and www; Pages URL https://shajees-consultancy-ewt.pages.dev): Pages project `shajees-consultancy` on the
consultancy4973@gmail.com Cloudflare account (account ID `9536d6db271cce288c6deaa41f377d3d`),
accessed through webservices@turquoic.com's membership.

```
npm run deploy       # builds ./public and deploys it
```

Credentials come from `.env` (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, a token with
Cloudflare Pages: Edit and DNS: Edit on that account). The old Turquoic-account copy at
https://shajees-consultancy.pages.dev was deleted on 2026-10-20.

## Where to edit

| What | File |
|---|---|
| Phone numbers, address, socials, domain, palettes | `src/site.js` |
| Services, prices, documents, FAQs | `src/services.js` |
| Styles / palette colours | `src/assets/styles.css` |
| Page templates | `build.js` |

`price: null` shows **Price on request**. Set a number to show a fixed fee. `priceAlt` lists tiers (e.g. Normal / Tatkal).

`hidden: true` on a service takes it off the site (its page, menus, price list and sitemap) and redirects its old
address to the services page. Delete the line to bring it back. Hidden now: UK Visit Visa, Schengen Visa.

## Before going live
- [ ] Add a price for: NRI PAN
- [ ] Confirm the domain (`url`), social profile URLs, opening hours, and email in `src/site.js`
- [ ] Add the ICO registration number and company number to the footer and privacy page
- [ ] Choose a palette, set `defaultPalette`, and set `showPaletteSwitcher: false`
- [ ] Replace the "S" logo mark with the final logo

## Colour palettes
| id | Name | Primary | Accent | Highlight |
|---|---|---|---|---|
| `royal` | Royal Navy & Gold (matches current flyer) | #0B2A6F | #E8B730 | #D7263D |
| `saffron` | Saffron & Midnight (India–UK) | #13233F | #F2831F | #138808 |
| `teal` | Deep Teal & Coral (modern, friendly) | #0F4C5C | #F26B4F | #F4C95D |
| `burgundy` | Burgundy & Champagne (premium) | #6B1F3A | #C9A44C | #1F2937 |
| `emerald` | Emerald & Slate (calm, trustworthy) | #0E6B50 | #F5A524 | #1E293B |
