import { ArrowRight, BadgePercent, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories, getProductsByCategory, products } from '../features/products/catalog';
import { ProductSection } from '../features/products/ProductSection';

export function HomePage() {
  const heroProduct = products.find((product) => product.id === 106) ?? products[0];
  if (!heroProduct) return <div className="container empty-state">Loading products…</div>;
  const electronics = getProductsByCategory('electronics');
  const groceries = getProductsByCategory('groceries');
  const home = getProductsByCategory('home-kitchen');

  return (
    <>
      <section className="container hero">
        <div className="hero-content">
          <span className="eyebrow"><BadgePercent size={16} /> THE WEEKLY SPOTLIGHT</span>
          <p>Best deals on smart essentials</p>
          <h1>GOOD FINDS.<br /><span>GREAT DAYS.</span></h1>
          <p className="hero-copy">Discover everyday favorites and clever upgrades, all in one easy place to shop.</p>
          <Link className="button button-white" to="/shop">Shop the collection <ArrowRight size={18} /></Link>
        </div>
        <div className="hero-art"><div className="hero-ring hero-ring-one" /><div className="hero-ring hero-ring-two" /><img src={heroProduct.image} alt="Featured Apple Watch" /></div>
        <div className="hero-dots"><span className="selected" /><span /><span /><span /></div>
      </section>

      <div className="container benefits">
        <div><Truck size={25} /><span><strong>Quick delivery</strong><small>At your convenience</small></span></div>
        <div><ShieldCheck size={25} /><span><strong>Easy shopping</strong><small>Simple, secure browsing</small></span></div>
        <div><PackageCheck size={25} /><span><strong>Great selection</strong><small>Find your next favorite</small></span></div>
      </div>

      <ProductSection title="Grab the best deals on" accent="electronics" products={[heroProduct, ...electronics.filter((product) => product.id !== heroProduct.id).slice(0, 4)]} href="/category/electronics" />

      <section className="container home-section">
        <div className="section-heading"><h2>Shop from <span>top categories</span></h2><Link to="/shop">View all <ArrowRight size={17} /></Link></div>
        <div className="category-grid">
          {categories.map((category) => <Link className="category-tile" to={`/category/${category.id}`} key={category.id}><span><img src={category.image} alt="" loading="lazy" /></span><strong>{category.shortName}</strong></Link>)}
        </div>
      </section>

      <section className="container home-section">
        <div className="section-heading"><h2>Top <span>electronics brands</span></h2><Link to="/category/electronics">View all <ArrowRight size={17} /></Link></div>
        <div className="promo-grid">
          <Link to="/category/electronics" className="promo-card promo-dark"><div><span>SMART LIVING</span><h3>Tech that fits your life.</h3><p>Discover our top electronic picks</p></div><img src="/products/130.webp" alt="Featured smartphone" /></Link>
          <Link to="/category/electronics" className="promo-card promo-gold"><div><span>WORK & PLAY</span><h3>Find your next upgrade.</h3><p>Explore laptops and tablets</p></div><img src="/products/80.webp" alt="Featured laptop" /></Link>
          <Link to="/category/home-kitchen" className="promo-card promo-peach"><div><span>FOR YOUR HOME</span><h3>Little things. Big difference.</h3><p>Shop home essentials</p></div><img src="/products/14.webp" alt="Featured chair" /></Link>
        </div>
      </section>

      <ProductSection title="Stock up on" accent="daily essentials" products={groceries.slice(0, 5)} href="/category/groceries" />
      <ProductSection title="Make room for" accent="home favorites" products={home.slice(0, 5)} href="/category/home-kitchen" />

      <section className="container closing-banner"><div><span>MORE TO DISCOVER</span><h2>Whatever you're looking for,<br />find it at MegaMart.</h2></div><Link className="button button-white" to="/shop">Explore all products <ArrowRight size={18} /></Link></section>
    </>
  );
}
