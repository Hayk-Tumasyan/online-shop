import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from './types';
import { ProductCard } from './ProductCard';

export function ProductSection({ title, accent, products, href }: { title: string; accent: string; products: Product[]; href: string }) {
  return (
    <section className="home-section container">
      <div className="section-heading"><h2>{title} <span>{accent}</span></h2><Link to={href}>View all <ArrowRight size={17} /></Link></div>
      <div className="product-grid home-product-grid">{products.map((product) => <ProductCard product={product} key={product.id} />)}</div>
    </section>
  );
}
