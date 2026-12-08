# Stage 6 verification

The stage 5 `main` deployment was ready on Vercel before stage 6 began. The live shop at `https://online-shop-beige-sigma.vercel.app` returned HTTP 200 and loaded the Supabase catalog. A browser check covered product detail, add to cart, cart quantity changes, checkout totals, and the sign in requirement. Two Cooking Oil units produced a $9.98 subtotal, $6.99 delivery, and $16.97 total.

The production `POST /api/checkout` rejected a request without a user token with HTTP 401. `POST /api/stripe-webhook` rejected an unsigned request with HTTP 400. A request to the public checkout SQL function with the wrong shared secret was rejected. A Stripe Checkout Session was created using the sandbox key, verified as `livemode: false`, and expired without payment. The Stripe webhook endpoint is registered only in the sandbox account.

At an emulated 393 × 852 iPhone viewport, the checkout page's document width was 393 CSS pixels. The page container and cart grid were 365 pixels, and the search button, item price, item card, and order summary all fell inside the viewport. The CSS fix adds minimum width and wrapping rules for those controls. The footer now describes Supabase and Stripe test mode accurately.

Run `npm run lint`, `npm test`, and `npm run build` before a stage PR. GitHub's `Verify` check must pass before merging; Vercel deploys the resulting `main` commit. After merge, compare the Vercel deployment's Git SHA with the merged commit and check the public URL.

**Remaining live test:** Supabase's default email sender returned `email rate limit exceeded` during account creation, so a new account and paid test Checkout completion could not be exercised in this run. Configure custom SMTP in Supabase Auth or wait for the signup limit, then create and confirm a test account and run the Stripe test card flow. No live card should be used. A temporary SQL test account was removed, and no test payment was completed.
