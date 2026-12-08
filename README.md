# MegaMart online shop

A React finals project inspired by the [MegaMart Figma template](https://www.figma.com/design/5mvAGUE89fxM5hotoWOhlG/Ecommerce-Website-Design--Community-?node-id=22-474&p=f). The current version covers stages 1–3: a responsive storefront, product catalog, search and sorting, product details, a cart, and a checkout summary. Products are local demo data. Accounts, saved carts, database orders, and test payments arrive in stages 4–5.

## Requirements and commands

Use Node.js 20.19+ and npm 10+, or Bun 1.4+. Install dependencies with `npm install` (or `bun install`).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type check and create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run all Vitest tests |

In an environment with Bun but no Node/npm, replace `npm run` with `bun run` and `npm test` with `bun run test`.

## How the app is organized

- `src/app/store.ts`: Redux store and typed hooks. It saves the cart to browser local storage.
- `src/features/products/`: Product types, demo catalog, and reusable product cards.
- `src/features/catalog/`: Search and sorting state and filtering logic.
- `src/features/cart/`: Cart state, quantity actions, order calculations, and summary UI.
- `src/features/layout/`: Header, category navigation, and footer.
- `src/pages/`: Home, catalog, product detail, cart, checkout summary, and fallback pages.
- `public/products/`: Local demo product images.
- `src/styles.css`: Responsive styles for the Figma-inspired design.
- `dist/`: Generated output for Vercel; do not edit this directory.

Product images and demo details come from [DummyJSON](https://dummyjson.com/), downloaded into `public/products/` so the storefront works without live catalog requests. Prices use USD as a temporary demo currency and should be confirmed before payment integration.

## Shopping flow

Open the home page, select a category or search for a product, open its detail page, add it to the cart, adjust quantities, and review the checkout total. Delivery is free at $100 or more; otherwise the demo charge is $6.99. Checkout currently ends at the review screen and clearly states that test payments are not yet connected.

## Next stages

Stage 4 will replace local product data with Supabase tables and add accounts, saved carts, orders, and row level security. Stage 5 will create Stripe test Checkout Sessions from server verified prices and update order status through a verified webhook. No live payment keys are used.

For Vercel, the Vite build command is `npm run build` and the output directory is `dist`. `vercel.json` rewrites client side routes to `index.html`.

## Branches and automatic deployment

Work on a branch such as `feature/supabase-catalog`, push it, and open a pull request into `main`. The [GitHub Actions workflow](.github/workflows/deploy.yml) runs lint, tests, and a production build for the PR. After the checks pass and the PR is merged, the same workflow verifies `main` again and deploys that commit to Vercel. Direct pushes to `main` should be blocked with a GitHub branch ruleset requiring a pull request and the `Verify` check. The deployment job never runs for PRs.

To activate deployment when the Vercel project is created, add these GitHub repository secrets: `VERCEL_TOKEN` (a Vercel access token), `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` (from the linked project's `.vercel/project.json`). Configure the Vercel project for the Vite build and `dist` output. Do not commit `.vercel/` or tokens. Use the GitHub Action as the production deployment path to avoid a second deployment from Vercel's Git integration.
