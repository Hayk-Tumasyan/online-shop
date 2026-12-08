import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

export const config = { api: { bodyParser: false } };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sharedSecret = process.env.CHECKOUT_SHARED_SECRET;
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!stripeKey?.startsWith('sk_test_') || !webhookSecret || !sharedSecret || !url || !key) return res.status(503).end();
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  const body = Buffer.concat(chunks);
  const signature = req.headers['stripe-signature'];
  if (!signature || Array.isArray(signature)) return res.status(400).end();
  let event: Stripe.Event;
  try {
    event = new Stripe(stripeKey).webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return res.status(400).json({ error: 'Invalid signature' });
  }
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === 'paid' && session.amount_total !== null) {
      const supabase = createClient(url, key);
      const { error } = await supabase.rpc('complete_checkout_order', { shared_secret: sharedSecret, target_session_id: session.id, paid_cents: session.amount_total });
      if (error) { console.error('Could not complete order', error); return res.status(500).end(); }
    }
  }
  return res.status(200).json({ received: true });
}
