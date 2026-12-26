# Malqaf: a small full-stack shop

[![CI](https://github.com/faridaboukamel/online-store/actions/workflows/ci.yml/badge.svg)](https://github.com/faridaboukamel/online-store/actions/workflows/ci.yml)

An online shop with an admin panel and its own brand, built with Next.js, TypeScript, Prisma and SQLite. It runs on your computer with no accounts or keys.

> **This is a demo.** Malqaf is a fictional home fragrance brand. Products, customers and orders are invented, and no real money can be taken.

![Home page: a cut-away house with a breeze passing through six rooms](docs/screenshots/desktop-home.png)

## The problem

A shop looks simple until two people buy the last candle, a price changes during checkout, or a payment is reported twice. This project handles those cases, in code small enough to read in one sitting.

## Features

**Shop**
- Product list with search, filters and sorting, all kept in the page address so results can be shared
- Product pages, a cart, and checkout with either Stripe test mode or a built-in mock payment
- An order page where the customer can pay, cancel and follow progress

**Admin**
- Sign-in with hashed passwords, expiring sessions and a limit on wrong tries
- Add, edit and hide products, and adjust stock with a reason
- Move orders from paid to packed, shipped and delivered, with a history of each step

**What the server guarantees**

| Situation | What happens |
| --- | --- |
| Someone edits the price in their browser | The browser's total is only compared with the server's own total. If they differ, the order stops. |
| Ten people buy the last three items at once | Three orders succeed. The stock check and the update are one database statement. |
| Stripe reports a payment twice | It is recorded once. |
| A customer never pays | The held stock returns after about 30 minutes. |
| Payment arrives after a cancellation | The order stays cancelled and is flagged for a refund. |
| A stranger calls an admin action directly | Every action checks the session itself. |

Each row has an automated test.

## Screenshots

| Product | Admin overview |
| --- | --- |
| ![Product page](docs/screenshots/desktop-product.png) | ![Admin overview](docs/screenshots/desktop-admin.png) |

| Home on a phone | Shop | Cart | Admin |
| --- | --- | --- | --- |
| ![Phone home page](docs/screenshots/phone-home.png) | ![Phone shop page](docs/screenshots/phone-shop.png) | ![Phone cart page](docs/screenshots/phone-cart.png) | ![Phone admin page](docs/screenshots/phone-admin.png) |

The brand kit (logo, palette, fonts, three social posts and a page of usage rules) is in [`/brand`](brand/README.md).

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    S[Shop pages]
    A[Admin pages]
  end
  subgraph Server[Next.js server]
    SA["Shop actions<br/>validate input"]
    AA["Admin actions<br/>check session, validate input"]
    O["lib/orders.ts<br/>prices, stock, status rules"]
    P["lib/payments.ts<br/>Stripe or mock"]
    W["Webhook<br/>checks signature"]
  end
  DB[(SQLite through Prisma)]
  ST[Stripe test mode]

  S --> SA --> O
  A --> AA --> O
  O --> DB
  SA --> P --> O
  P -. only with a test key .-> ST
  ST -. payment events .-> W --> P
```

Where to start reading:

| File | Job |
| --- | --- |
| [`lib/orders.ts`](lib/orders.ts) | Placing, paying and cancelling orders. The heart of the shop. |
| [`lib/payments.ts`](lib/payments.ts) | Stripe test payments |
| [`lib/auth.ts`](lib/auth.ts) | Admin sign-in and sessions |
| [`prisma/schema.prisma`](prisma/schema.prisma) | The database |
| [`components/ProductArt.tsx`](components/ProductArt.tsx) | Product pictures, drawn in code from the type and scent |

## Run it

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/faridaboukamel/online-store.git
cd online-store
npm install
npm run setup   # creates .env, the database and sample data
npm run dev     # http://localhost:3000
```

Admin panel: <http://localhost:3000/admin>, with the demo email and password from [`.env.example`](.env.example). `npm run db:reset` restores the sample data.

### Optional: Stripe test mode

1. Put a test secret key (`sk_test_...`) in `.env` as `STRIPE_SECRET_KEY`. Live keys are refused.
2. Run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy the `whsec_...` value into `STRIPE_WEBHOOK_SECRET`.
3. Restart the shop and pay with Stripe's test card `4242 4242 4242 4242`.

## Tests

```bash
npm test                          # rules: prices, stock, payments, sign-in
npx playwright install chromium   # once
npm run build && npm run test:e2e # real browser, desktop and phone sizes
```

The browser tests buy a product, complete a purchase using only the keyboard, run the admin panel, and check the main pages with [axe](https://github.com/dequelabs/axe-core) for accessibility problems. GitHub Actions runs everything on each push.

## Limitations

- The Stripe code is tested with simulated Stripe responses and real signature checks. It has not been run against a live Stripe test account.
- SQLite suits one server. Several servers would need PostgreSQL.
- Cancelling a paid order returns the stock, but the refund must be made in Stripe by hand.
- No emails are sent, and there are no customer accounts. Anyone with an order's secret link can open it.
- Sign-in attempts are limited per email, not per network address.
- Automatic accessibility checks find only some problems. No screen reader user has tested the shop.

## Next steps

- Host a public demo, with PostgreSQL
- Refunds from the admin panel
- Order emails
- An Arabic version with right-to-left layout

## Licence

Code: [MIT](LICENSE). Fonts: SIL Open Font License 1.1, see [`assets/fonts`](assets/fonts).
