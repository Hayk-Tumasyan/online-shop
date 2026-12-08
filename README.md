# MegaMart online shop

A React finals project inspired by the [MegaMart Figma template](https://www.figma.com/design/5mvAGUE89fxM5hotoWOhlG/Ecommerce-Website-Design--Community-?node-id=22-474&p=f). The shop has a responsive storefront, Supabase catalog and accounts, a Redux cart, and Stripe sandbox checkout.

## Requirements and commands

Use Node.js 20.19+ and npm 10+, or Bun 1.4+. Install dependencies with `npm install` (or `bun install`).
Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. The publishable key is safe to use in the browser; row level security controls access. Keep the Stripe and checkout secrets server side and use only `sk_test_` keys. Local Stripe checkout requires Vercel's development server (`vercel dev`) to serve `api/` functions; Vite alone serves the storefront.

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
- `src/app/ShopProvider.tsx`: Loads the Supabase catalog and account session, then syncs a signed in cart.
- `api/checkout.ts`: Verifies the signed in user, asks Supabase to price the cart, then starts a Stripe test Checkout Session.
- `api/stripe-webhook.ts`: Verifies Stripe's signature and marks the matching order paid.
- `src/features/products/`: Product types, Supabase row mapping, and reusable product cards.
- `src/features/catalog/`: Search and sorting state and filtering logic.
- `src/features/cart/`: Cart state, quantity actions, order calculations, and summary UI.
- `src/features/layout/`: Header, category navigation, and footer.
- `src/pages/`: Home, catalog, product detail, cart, checkout summary, and fallback pages.
- `public/products/`: Local demo product images.
- `src/styles.css`: Responsive styles for the Figma-inspired design.
- `dist/`: Generated output for Vercel; do not edit this directory.

Product images and demo details come from [DummyJSON](https://dummyjson.com/), downloaded into `public/products/`. Product records and prices are read from Supabase. The SQL schema and seed catalog are in `supabase/migrations/`.

## Shopping flow

Open the home page, select a category or search for a product, open its detail page, add it to the cart, adjust quantities, and review the checkout total. Delivery is free at $100 or more; otherwise the charge is $6.99. Sign in and select Stripe test checkout. The server creates an order from current Supabase prices, Stripe handles the test payment, and the verified webhook marks the order paid. Use Stripe test card `4242 4242 4242 4242`, any future expiry, and any CVC. No live payment keys are configured.

## Next stages

Stage 4 stores the catalog and signed in carts in Supabase, adds email accounts and an order history page, and protects user data with row level security. Stage 5 creates Stripe test Checkout Sessions from database prices and updates order status through a verified webhook. The `private.checkout_config` secret must match `CHECKOUT_SHARED_SECRET` in Vercel; it is deliberately absent from Git. The SQL functions are callable with the publishable key only when the long server secret is supplied. Stage 6 is final verification, deployment review, and the oral handoff.

For Vercel, the Vite build command is `npm run build` and the output directory is `dist`. `vercel.json` rewrites client side routes to `index.html`.

## Branches and automatic deployment

Work on a branch such as `feature/supabase-catalog`, push it, and open a pull request into `main`. The [GitHub Actions workflow](.github/workflows/verify.yml) runs lint, tests, and a production build for the PR. GitHub branch protection requires a pull request and the `Verify` check before merging, including for administrators. After a passing PR merges into `main`, Vercel's Git integration deploys the new commit automatically.

Connect the Vercel project to this GitHub repository and set its production branch to `main`. Configure the Vite build command as `npm run build` and output directory as `dist`. `vercel.json` enables Git deployments only for `main`, so ordinary stage-branch pushes do not create previews. Vercel deployment does not require GitHub repository secrets. Set application environment variables for Supabase and Stripe in the Vercel project's settings when those features are added. Do not commit `.vercel/` or tokens.

## Review handoff

See [the project review guide](docs/review-guide.md) for setup, each major file, Redux actions and selectors, the checkout data flow, and practice questions.
See [stage 6 verification](docs/verification.md) for observed shopping flows, mobile checks, deployment checks, and the remaining account signup test.
