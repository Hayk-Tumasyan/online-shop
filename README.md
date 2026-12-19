# MegaMart

MegaMart is a responsive online shop built for a React and TypeScript finals project. Shoppers can browse products, search and sort the catalog, manage a cart, create an account, and place a test order. The interface is inspired by the [MegaMart Figma design](https://www.figma.com/design/5mvAGUE89fxM5hotoWOhlG/Ecommerce-Website-Design--Community-?node-id=22-474&p=f).

## Features

- Browse products by category and open product detail pages.
- Search products and sort them by price or rating.
- Add products to a cart, change quantities, and review the order total.
- Create an email account and sign in with Supabase Auth, then view order history.
- Save the cart in browser local storage; signed in users also sync their cart with Supabase.
- Complete checkout with Stripe **test mode**. No real payments are accepted.

## Tech stack

| Part | Technology |
| --- | --- |
| Interface | React, TypeScript, Vite, React Router, CSS |
| App state | Redux Toolkit and React Redux |
| Catalog, accounts, carts, orders | Supabase |
| Test payments | Stripe Checkout and Vercel Functions |
| Tests and checks | Vitest, ESLint, TypeScript |
| Hosting | Vercel |

## Run locally

You need Node.js **20.19+** and npm **10+**. You also need a Supabase project with the SQL migrations in `supabase/migrations/` applied.

Bun **1.4+** also works. Use `bun install` and replace `npm run <script>` with `bun run <script>` if you use Bun.

1. Install dependencies: `npm install`.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for your Supabase project.
3. Start the storefront: `npm run dev`.
4. Open the local URL printed by Vite, usually `http://localhost:5173`.

The storefront needs Supabase to load its catalog. Account creation uses Supabase Auth and may require email confirmation. Your Supabase project's email delivery settings determine whether confirmation messages arrive; the default sender has previously hit a rate limit during testing.

To run **test checkout** locally, also set `STRIPE_SECRET_KEY` (an `sk_test_` key), `STRIPE_WEBHOOK_SECRET`, `CHECKOUT_SHARED_SECRET`, and `SHOP_URL` in `.env.local`. Configure `private.checkout_config` in Supabase to match `CHECKOUT_SHARED_SECRET`. Run `vercel dev` so the functions in `api/` are available; `npm run dev` serves only the storefront. Never commit secret values. See [the review guide](docs/review-guide.md) for more setup context.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite storefront |
| `npm run build` | Type check and build the production app in `dist/` |
| `npm run preview` | Preview a production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite |

## Project structure

```text
api/                     Vercel checkout and Stripe webhook functions
public/products/         Product images served as static assets
src/
  app/                   Redux store, Supabase client, auth and shop provider
  features/
    cart/                 Cart slice, calculations, summary and tests
    catalog/              Search, sorting and filtering state
    layout/               Shared header and footer
    products/             Product types, catalog mapping and cards
  pages/                  Route pages for shopping, accounts and checkout
  App.tsx                 Routes and shared page layout
  main.tsx                React entry point
  styles.css              Site-wide responsive styles
supabase/migrations/      Database schema, seed products and checkout functions
docs/                     Review guide and verification notes
.github/workflows/        Pull request verification
```

## How the shop works

`ShopProvider` loads products and the current account session from Supabase. `App.tsx` chooses the page for each URL. Product cards and detail pages dispatch Redux cart actions. The cart slice holds product IDs and quantities; `store.ts` restores them from local storage on startup and saves changes. For a signed in user, `ShopProvider` also reads and writes the `cart_items` table.

At checkout, the browser sends the cart and the user's session token to `api/checkout.ts`. The server verifies the user and asks Supabase to create an order using current database prices. It then opens a Stripe test Checkout Session. `api/stripe-webhook.ts` verifies Stripe's webhook signature before marking a paid order complete. The [review guide](docs/review-guide.md) explains the main files, Redux actions, selectors, and data flow in more detail.

## Deployment and verification

Vercel builds the site with `npm run build` and serves `dist/`. Set the variables from `.env.example` in the Vercel project, with server secrets kept out of the client. `vercel.json` supports client-side routes and enables Git deployments for `main`.

Work on a stage branch and open a pull request into `main` when the stage is complete. The required GitHub Actions **Verify** check runs lint, tests, and the build before merge. After merge, Vercel deploys `main`. See [verification notes](docs/verification.md) for the flows already checked and the remaining live payment test.
