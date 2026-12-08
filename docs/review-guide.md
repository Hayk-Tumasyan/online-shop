# Project review guide

## Run and deploy

Use Node.js 20.19+ with npm 10+ or Bun 1.4+. Copy `.env.example` to `.env.local`, fill in the Supabase URL and publishable key, and run `npm install`, `npm run dev`, `npm run lint`, `npm test`, and `npm run build`. For local payment testing, run `vercel dev` so the `api/` functions are available. Keep `STRIPE_SECRET_KEY` in test mode (`sk_test_`), set the matching Stripe test webhook secret, and set `SHOP_URL` to the site origin. The checkout shared secret must also exist in `private.checkout_config` in Supabase. Never put secret keys in `VITE_` variables or Git.

Apply the SQL files in `supabase/migrations/` in number order to a new project, then insert a long random `private.checkout_config.secret` matching `CHECKOUT_SHARED_SECRET`. Set the six environment variables shown in `.env.example` in Vercel production. Connect the GitHub repository to Vercel with `main` as the production branch, Vite as the framework, `npm run build` as build command, and `dist` as output. Register the Stripe test webhook at `https://<site>/api/stripe-webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`. The current project uses Vercel Git deployments after a passing `Verify` PR check.

Supabase's default email sender has a strict rate limit. If signup says `email rate limit exceeded`, configure custom SMTP in Supabase Auth or wait for the limit to reset before testing new accounts. Keep email confirmation enabled for real users.

## Major files

| File | Purpose |
| --- | --- |
| `src/main.tsx` | Mounts React, Redux Provider, and BrowserRouter. |
| `src/App.tsx` | Defines routes and wraps pages in `ShopProvider`. |
| `src/app/store.ts` | Combines `cart` and `catalog` reducers, exposes typed hooks, and persists the cart locally. |
| `src/app/ShopProvider.tsx` | Loads Supabase products and session, then syncs a signed in user's cart. |
| `src/app/authContext.ts` | Makes the current user available to pages. |
| `src/app/supabase.ts` | Creates the browser client using public configuration. |
| `src/features/products/types.ts` | Defines `Product`, `Category`, and valid category IDs. |
| `src/features/products/catalog.ts` | Maps database rows into products, lists categories, finds products, and formats USD. |
| `src/features/products/ProductCard.tsx` | Displays a product and dispatches add to cart. |
| `src/features/catalog/catalogSlice.ts` | Holds search text and sort choice; filters and sorts product arrays. |
| `src/features/cart/cartSlice.ts` | Holds cart items, quantity actions, and subtotal, shipping, and total calculations. |
| `src/features/cart/CartSummary.tsx` | Reads cart state and displays the price breakdown. |
| `src/features/layout/Header.tsx` | Search, account, category links, and cart count. |
| `src/pages/` | Home, catalog, product detail, cart, account, order history, and checkout screens. |
| `api/checkout.ts` | Verifies the Supabase user, calls the database pricing function, and creates a Stripe test session. |
| `api/stripe-webhook.ts` | Checks Stripe's signature on the raw body and records paid orders. |
| `supabase/migrations/` | Database tables, product seed, row level security, and checkout functions. |
| `src/styles.css` | Responsive design, including mobile rules. |

## Redux data flow

The store has two slices. `catalog` contains `search` and `sort`. `Header` dispatches `setSearch`; `CatalogPage` dispatches `setSort`; `filterAndSortProducts` derives the visible list. `clearFilters` restores defaults. These are UI choices, so they are not saved to the database.

`cart` contains `{ items: [{ productId, quantity }] }`. Product cards and details dispatch `addToCart`. The cart page dispatches `setQuantity` or `removeFromCart`. `clearCart` empties it after a verified paid order; `replaceCart` hydrates a signed in cart from Supabase. `getCartQuantity` derives the header badge. `getCartSubtotal` and `getOrderSummary` derive displayed totals, including free delivery from $100 and $6.99 below that threshold. Redux updates cause components using `useAppSelector` to render again. Local storage retains guest carts, while `ShopProvider` saves signed in carts to `cart_items`.

The browser's totals are for display. On checkout, the server validates the Supabase access token and calls `create_checkout_order`; that SQL function reads current product prices and stock, checks quantity, and saves an order snapshot. Stripe uses those returned cents. A signed webhook checks the Stripe session ID and amount before marking the order paid. Row level security lets users read only their own carts and orders. The browser never receives Stripe or checkout secrets.

## Likely review questions

1. **Why Redux?** Cart and catalog choices are shared by several pages. One store keeps the header badge, cart page, and checkout summary consistent.
2. **What is an action?** An action describes a state change. `addToCart(20)` asks the cart reducer to add one unit of product 20.
3. **What is a selector?** It reads or derives state. `useAppSelector((state) => state.cart.items)` reads items; `getCartQuantity` derives a count.
4. **Why store only product IDs and quantities in the cart?** Product details remain in the catalog. This avoids copying names and prices into Redux and reduces stale display data.
5. **Why does checkout recalculate on the server?** Browser state can be edited by a user. The SQL function uses trusted database prices and stock.
6. **Why integer cents in the database and Stripe?** Whole numbers avoid floating point rounding errors for payments.
7. **What does row level security do?** It checks each database row against the signed in user's ID, so users cannot read each other's carts or orders.
8. **Why verify the webhook?** A redirect to the success page is not proof of payment. Stripe's signed event and amount establish the payment result.
9. **What changes after `setQuantity`?** Redux updates the item, the cart and header rerender, and `getOrderSummary` recalculates delivery and total.
10. **What happens if Stripe checkout is canceled?** The browser returns to checkout; the order stays pending and is not shown as paid.
