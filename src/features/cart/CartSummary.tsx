import { Link } from 'react-router-dom';
import { useAppSelector } from '../../app/store';
import { getOrderSummary } from './cartSlice';
import { formatPrice, products } from '../products/catalog';

export function CartSummary({ checkoutLink = true }: { checkoutLink?: boolean }) {
  const items = useAppSelector((state) => state.cart.items);
  const { subtotal, shipping, total } = getOrderSummary(items, products);

  return (
    <div className="order-summary"><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><div className="summary-line"><span>Delivery</span><strong>{shipping === 0 ? 'Free' : formatPrice(shipping)}</strong></div><div className="summary-divider" /><div className="summary-line summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div><p>Free delivery on orders of $100 or more.</p>{checkoutLink && <Link className="button button-primary summary-checkout" to="/checkout">Continue to checkout</Link>}</div>
  );
}
