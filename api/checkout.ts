import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

type CartItem = { productId: number; quantity: number };
type OrderLine = { name: string; unit_price_cents: number; quantity: number };
type CreatedOrder = { orderId: string; lines: OrderLine[]; shippingCents: number; totalCents: number };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const sharedSecret = process.env.CHECKOUT_SHARED_SECRET;
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const shopUrl = process.env.SHOP_URL;
  if (!stripeKey?.startsWith('sk_test_') || !sharedSecret || !url || !key || !shopUrl) return res.status(503).json({ error: 'Test checkout is not configured' });
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) return res.status(401).json({ error: 'Sign in before checkout' });
  const supabase = createClient(url, key);
  const { data: auth, error: authError } = await supabase.auth.getUser(token);
  if (authError || !auth.user) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  const cart = req.body?.items as CartItem[] | undefined;
  if (!Array.isArray(cart) || cart.length === 0 || cart.length > 50) return res.status(400).json({ error: 'Invalid cart' });

  const { data, error } = await supabase.rpc('create_checkout_order', { shared_secret: sharedSecret, customer_id: auth.user.id, cart });
  if (error || !data) return res.status(400).json({ error: error?.message ?? 'Could not prepare order' });
  const order = data as CreatedOrder;
  const stripe = new Stripe(stripeKey);
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: auth.user.email,
      line_items: [
        ...order.lines.map((line) => ({ price_data: { currency: 'usd', product_data: { name: line.name }, unit_amount: line.unit_price_cents }, quantity: line.quantity })),
        ...(order.shippingCents ? [{ price_data: { currency: 'usd', product_data: { name: 'Delivery' }, unit_amount: order.shippingCents }, quantity: 1 }] : [])
      ],
      metadata: { order_id: order.orderId },
      success_url: `${shopUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${shopUrl}/checkout`
    }, { idempotencyKey: order.orderId });
    if (!session.url) throw new Error('Checkout URL missing');
    const attached = await supabase.rpc('attach_checkout_session', { shared_secret: sharedSecret, target_order_id: order.orderId, target_session_id: session.id });
    if (attached.error) throw attached.error;
    return res.status(200).json({ url: session.url });
  } catch (checkoutError) {
    console.error('Checkout setup failed', checkoutError);
    return res.status(500).json({ error: 'Could not start test checkout. Please try again.' });
  }
}
