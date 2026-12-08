import { ArrowLeft, Minus, Plus, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppDispatch } from '../app/store';
import { addToCart } from '../features/cart/cartSlice';
import { formatPrice, getCategoryById, getProductById, getProductsByCategory } from '../features/products/catalog';
import { ProductSection } from '../features/products/ProductSection';

export function ProductPage() {
  const { productId } = useParams();
  return <ProductDetail key={productId} productId={productId} />;
}

function ProductDetail({ productId }: { productId?: string }) {
  const product = getProductById(Number(productId));
  const dispatch = useAppDispatch();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return <div className="container empty-state"><h1>Product not found</h1><Link className="button button-primary" to="/shop">Browse products</Link></div>;

  const category = getCategoryById(product.category)!;
  const related = getProductsByCategory(product.category).filter((entry) => entry.id !== product.id).slice(0, 5);
  const addSelected = () => {
    for (let index = 0; index < quantity; index += 1) dispatch(addToCart(product.id));
    setAdded(true);
  };

  return (
    <>
      <div className="container product-page">
        <nav className="breadcrumbs"><Link to="/shop">Shop</Link><span>/</span><Link to={`/category/${category.id}`}>{category.name}</Link><span>/</span><span>{product.name}</span></nav>
        <div className="product-detail">
          <div className="detail-image"><img src={product.image} alt={product.name} /></div>
          <div className="detail-content"><Link className="back-link" to={`/category/${category.id}`}><ArrowLeft size={17} /> Back to {category.shortName}</Link><span className="overline">{product.brand}</span><h1>{product.name}</h1><div className="detail-rating"><Star size={17} fill="currentColor" /> {product.rating.toFixed(1)} <span>· {product.stock > 0 ? 'In stock' : 'Out of stock'}</span></div><p className="detail-description">{product.description}</p><div className="detail-price"><strong>{formatPrice(product.price)}</strong><del>{formatPrice(product.originalPrice)}</del><span>Save {Math.round((1 - product.price / product.originalPrice) * 100)}%</span></div><div className="detail-purchase"><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={17} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}><Plus size={17} /></button></div><button className="button button-primary" disabled={product.stock === 0} onClick={addSelected}><ShoppingCart size={19} /> Add to cart</button></div>{added && <p className="added-message" role="status">Added to cart. <Link to="/cart">View cart</Link></p>}<div className="detail-perks"><span><Truck size={21} /> Free delivery on orders over $100</span><span><ShieldCheck size={21} /> Shop with confidence</span></div></div>
        </div>
      </div>
      <ProductSection title="You may also" accent="like" products={related} href={`/category/${category.id}`} />
    </>
  );
}
