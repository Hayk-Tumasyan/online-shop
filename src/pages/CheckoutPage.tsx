import { LockKeyhole, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../app/authContext';
import { supabase } from '../app/supabase';
import { useAppSelector } from '../app/store';
import { CartSummary } from '../features/cart/CartSummary';
import { formatPrice, getProductById } from '../features/products/catalog';

export function CheckoutPage() {
  const items = useAppSelector((state) => state.cart.items);
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function startCheckout() {
    if (!supabase || !user) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` }, body: JSON.stringify({ items }) });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error ?? 'Checkout failed');
      window.location.assign(result.url);
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : 'Checkout failed');
      setBusy(false);
    }
  }

  return <div className="container checkout-page"><div className="page-intro"><span className="overline">ALMOST THERE</span><h1>Checkout</h1><p>Review your order before test payment.</p></div>{items.length === 0 ? <div className="empty-state cart-empty"><ShoppingBag size={46} /><h2>Nothing to check out yet</h2><p>Add products to your cart to continue.</p><Link className="button button-primary" to="/shop">Browse products</Link></div> : <div className="cart-layout"><div className="checkout-items"><h2>Your items</h2>{items.map((item) => { const product = getProductById(item.productId); if (!product) return null; return <div className="checkout-item" key={item.productId}><img src={product.image} alt="" /><span>{product.name}<small>Quantity: {item.quantity}</small></span><strong>{formatPrice(product.price * item.quantity)}</strong></div>; })}<div className="payment-placeholder"><LockKeyhole size={22} /><div><strong>Stripe test payment</strong><p>Only sandbox cards are accepted. No real payment will be taken.</p></div></div>{user ? <button className="button button-primary" disabled={busy} onClick={startCheckout}>{busy ? 'Opening test checkout…' : 'Pay with Stripe test checkout'}</button> : <p><Link to="/account">Sign in</Link> to continue to test checkout.</p>}{error && <p role="alert">{error}</p>}<Link className="back-to-cart" to="/cart">Edit your cart</Link></div><CartSummary checkoutLink={false} /></div>}</div>;
}
