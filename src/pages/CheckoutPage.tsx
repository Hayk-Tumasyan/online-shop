import { LockKeyhole, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../app/store';
import { CartSummary } from '../features/cart/CartSummary';
import { formatPrice, getProductById } from '../features/products/catalog';

export function CheckoutPage() {
  const items = useAppSelector((state) => state.cart.items);
  return <div className="container checkout-page"><div className="page-intro"><span className="overline">ALMOST THERE</span><h1>Checkout</h1><p>Review your order before placing it.</p></div>{items.length === 0 ? <div className="empty-state cart-empty"><ShoppingBag size={46} /><h2>Nothing to check out yet</h2><p>Add products to your cart to continue.</p><Link className="button button-primary" to="/shop">Browse products</Link></div> : <div className="cart-layout"><div className="checkout-items"><h2>Your items</h2>{items.map((item) => { const product = getProductById(item.productId); if (!product) return null; return <div className="checkout-item" key={item.productId}><img src={product.image} alt="" /><span>{product.name}<small>Quantity: {item.quantity}</small></span><strong>{formatPrice(product.price * item.quantity)}</strong></div>; })}<div className="payment-placeholder"><LockKeyhole size={22} /><div><strong>Test payment coming next</strong><p>Stripe test checkout will be connected in stage 5. No payment can be made yet.</p></div></div><Link className="back-to-cart" to="/cart">Edit your cart</Link></div><CartSummary checkoutLink={false} /></div>}</div>;
}
