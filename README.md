[![CI](https://github.com/mohammad-shirani-developer/tech-store/actions/workflows/ci.yml/badge.svg)](https://github.com/mohammad-shirani-developer/tech-store/actions/workflows/ci.yml)

# TechStore

A responsive e-commerce front-end for tech products — a demo catalog served from the public DummyJSON API (five tech categories), with filtering, shareable search, a resilient cart and a validated checkout flow.

## Features

- Product catalog with category, brand and price-range filters plus four sort orders; counts stay live as filters change
- Header search mirrored into a shareable `/products?q=...` URL — refresh, shared links and the browser back button all keep the active query visible
- Product detail pages with an image gallery, reviews and stock-aware availability
- Cart with a quantity stepper clamped to per-item stock, toast feedback, and a parser that degrades corrupted `localStorage` payloads to a safe empty cart instead of crashing
- Checkout form validated with `zod` + `react-hook-form`, followed by an order confirmation page with a generated order id
- Optional Stripe Checkout: set `STRIPE_SECRET_KEY` and the checkout API route creates real Stripe sessions; without it the app falls back to a local demo order flow
- Dark / light theme (persisted via `next-themes`)
- Back-to-top button on long pages (rAF-throttled, respects `prefers-reduced-motion`)
- ISR: the catalog is cached at most 5 minutes instead of hitting upstream APIs on every visit
- Responsive layout, keyboard-accessible controls, and loading skeletons throughout

## Tech Stack

- **Next.js 16** (App Router) and **React 19** with **TypeScript**
- **Tailwind CSS 4** — styling
- **TanStack Query 5** — catalog fetching with request cancellation
- **react-hook-form + zod** — checkout validation
- **Stripe SDK** — optional real checkout sessions
- **next-themes** — dark / light mode
- **Vitest + Testing Library** — unit tests
- **GitHub Actions** — CI (lint, tests and build on every push)

## Getting Started

### Prerequisites

- Node.js 20+ (CI runs on Node 24)
- npm

### Install and run

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. No API key is needed — the catalog comes from the public DummyJSON API.

### Environment variables

All optional:

| Variable            | Purpose                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| `STRIPE_SECRET_KEY` | Enables real Stripe Checkout sessions; without it checkout runs locally  |

## Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Production build             |
| `npm start`     | Serve the production build   |
| `npm run lint`  | ESLint (react-hooks v7 rules)|
| `npm test`      | Run Vitest suites once       |

## Implementation Notes

- The catalog query fans out to five category requests in parallel and
  forwards TanStack Query's abort signal upstream, so superseded or
  unmounted queries actually cancel network work; results are deduplicated
  by product id.
- Cart lines snapshot the stock at add-time so quantities stay clamped even
  when the catalog refreshes; duplicate ids in hand-corrupted storage are
  dropped instead of double-counting totals.
- The first four catalog images render with `priority`; the rest lazy-load.
- The toast layer sits above the back-to-top button so notifications are
  never covered while a scroll-to-top is in progress.
- Money is formatted through a single `Intl.NumberFormat` instance, so
  cards, cart, checkout and the confirmation always render identical
  currency strings (cents preserved).
