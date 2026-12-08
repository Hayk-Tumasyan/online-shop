import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/store';
import { getCartQuantity, removeFromCart, setQuantity } from '../features/cart/cartSlice';
import { CartSummary } from '../features/cart/CartSummary';
import { formatPrice, getProductById } from '../features/products/catalog';

export function CartPage() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();

  return <div className="container cart-page"><div className="page-intro"><span className="overline">YOUR BAG</span><h1>Shopping cart</h1><p>{getCartQuantity(items)} {getCartQuantity(items) === 1 ? 'item' : 'items'} in your cart</p></div>{items.length === 0 ? <div className="empty-state cart-empty"><ShoppingBag size={48} /><h2>Your cart is empty</h2><p>Explore the collection and add something you love.</p><Link className="button button-primary" to="/shop">Start shopping</Link></div> : <div className="cart-layout"><div className="cart-items"><div className="cart-items-heading"><h2>Items in your cart</h2><Link to="/shop"><ArrowLeft size={16} /> Continue shopping</Link></div>{items.map((item) => { const product = getProductById(item.productId); if (!product) return null; return <article className="cart-item" key={item.productId}><Link to={`/product/${product.id}`} className="cart-item-image"><img src={product.image} alt={product.name} /></Link><div className="cart-item-info"><span>{product.brand}</span><Link to={`/product/${product.id}`}>{product.name}</Link><strong>{formatPrice(product.price)}</strong></div><div className="cart-item-actions"><button className="remove-button" aria-label={`Remove ${product.name}`} onClick={() => dispatch(removeFromCart(product.id))}><Trash2 size={17} /> Remove</button><div className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => dispatch(setQuantity({ productId: product.id, quantity: item.quantity - 1 }))}><Minus size={16} /></button><span>{item.quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => dispatch(setQuantity({ productId: product.id, quantity: Math.min(product.stock, item.quantity + 1) }))}><Plus size={16} /></button></div></div></article>; })}</div><CartSummary /></div>}</div>;
}
