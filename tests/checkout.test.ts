import { Readable } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import checkout from '../api/checkout';
import webhook from '../api/stripe-webhook';

function response() {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis(), end: vi.fn().mockReturnThis() };
  return res as unknown as VercelResponse & typeof res;
}

describe('test checkout boundaries', () => {
  it('rejects checkout without a signed in user', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_example');
    vi.stubEnv('CHECKOUT_SHARED_SECRET', 'test-secret');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-key');
    vi.stubEnv('SHOP_URL', 'https://example.com');
    const res = response();
    await checkout({ method: 'POST', headers: {}, body: { items: [{ productId: 1, quantity: 1 }] } } as VercelRequest, res);
    expect(res.status).toHaveBeenCalledWith(401);
    vi.unstubAllEnvs();
  });

  it('rejects a webhook with no Stripe signature', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_example');
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_example');
    vi.stubEnv('CHECKOUT_SHARED_SECRET', 'test-secret');
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-key');
    const req = Object.assign(Readable.from(['{}']), { method: 'POST', headers: {} }) as VercelRequest;
    const res = response();
    await webhook(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    vi.unstubAllEnvs();
  });
});
