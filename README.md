# Bluficial 2.0

A redesigned brand site for [Bluficial](https://bluficial.com/) — the premium graphic apparel house behind royal blue and pure white drops, licensed Phi Beta Sigma gear, and official Sigma Beta Club wear.

The live storefront today is a default Shopify Dawn theme whose homepage is mostly a business-policy block. This repo is a new front-of-house: the same commitments, the same catalog, a look that actually matches the clothes.

**Tagline:** *It’s not Official unless it’s Bluficial.*

## What’s new

- Dark, editorial layout in royal blue, white, and ink — closer to the brand than the current white Shopify theme
- Home, Shop, About, and Contact pages with the original studio policy (24–48 hour art, 400 DPI, JPEG/PNG/TIFF)
- Licensed-vendor treatment for **Phi Beta Sigma Fraternity, Inc.** and the **National Sigma Beta Club Foundation**
- Shop grid with collection/type filters and a live product detail pane
- Product “Buy” buttons still send shoppers to the current Shopify product pages so inventory and checkout stay accurate
- Custom-design inquiry form for chapter drops and club orders

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Hero, collections, featured drop, studio intro, custom-work CTA |
| `shop.html` | Full catalog with filters, search, and product detail |
| `about.html` | Business policy + licensor credentials |
| `contact.html` | Custom artwork brief + process |

## Local development

You need Node.js 18+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build    # production files in dist/
npm run preview  # serve the built site locally
```

## Deploy

`npm run build` outputs static files in `dist/`. Drop that folder on:

- [Netlify](https://www.netlify.com/) or [Vercel](https://vercel.com/) (build command `npm run build`, publish directory `dist`)
- GitHub Pages, Cloudflare Pages, or any static host
- A custom domain such as `bluficial.com` when you are ready to replace the current theme

Checkout still happens on Shopify until you connect a cart. That is intentional: this site is the new brand layer, not a second inventory system.

## Project layout

```
index.html / shop.html / about.html / contact.html
src/
  css/styles.css          # brand system
  js/catalog.js           # product snapshot from the live store
  js/home.js shop.js …    # page logic
public/images/            # compressed WebP brand and collection marks
src/fonts/                # self-hosted Outfit + Cormorant Garamond
```

## Updating products

`src/js/catalog.js` is a snapshot of the live [Shopify products.json](https://bluficial.com/products.json) catalog. After new drops go live on Shopify:

1. Refresh the snapshot (or paste the new product objects into `catalog.js`)
2. Keep `shopify` URLs pointing at `https://bluficial.com/products/{handle}`
3. Rebuild

Product photos stay on the Shopify CDN so you do not have to re-export every mockup.

## Customizing contact

The contact form opens a mail draft to `hello@bluficial.com`. Change that address in `src/js/contact.js` if you use a different inbox, or wire the form to Formspree / Shopify’s contact page.

## Brand notes

- Colors follow the house look: deep navy canvas, royal blue, pure white
- The “B” mark, wordmark, and collection imagery come from the current Bluficial store
- Phi Beta Sigma® and Sigma Beta Club names and marks belong to their owners; Bluficial appears here as an authorized licensed vendor

## License

Site code is for Bluficial LLC. Product photography, logos, and licensed insignia are not covered by a public open-source license — do not reuse them for other brands.
