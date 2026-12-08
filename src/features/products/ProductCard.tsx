import { Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppDispatch } from '../../app/store';
import { addToCart } from '../cart/cartSlice';
import { formatPrice } from './catalog';
import type { Product } from './types';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const discount = Math.round((1 - product.price / product.originalPrice) * 100);

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-wrap" aria-label={`View ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {discount > 0 && <span className="discount-badge">{discount}% off</span>}
      </Link>
      <div className="product-card-body">
        <span className="product-category">{product.brand}</span>
        <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <div className="rating"><Star size={14} fill="currentColor" /> {product.rating.toFixed(1)} <span>· {product.stock > 0 ? 'In stock' : 'Out of stock'}</span></div>
        <div className="product-card-bottom">
          <div><strong>{formatPrice(product.price)}</strong><del>{formatPrice(product.originalPrice)}</del></div>
          <button className="add-button" type="button" disabled={product.stock === 0} aria-label={`Add ${product.name} to cart`} onClick={() => dispatch(addToCart(product.id))}><Plus size={20} /></button>
        </div>
      </div>
    </article>
  );
}
