import { Facebook, Instagram, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories } from '../products/catalog';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link className="footer-logo" to="/">MegaMart<span>.</span></Link>
          <p>Everything you love, all in one place. Explore great finds for every part of your day.</p>
          <div className="socials"><span aria-label="Instagram"><Instagram size={19} /></span><span aria-label="Facebook"><Facebook size={19} /></span></div>
        </div>
        <div>
          <h3>Explore</h3>
          <ul><li><Link to="/shop">All products</Link></li>{categories.slice(0, 5).map((category) => <li key={category.id}><Link to={`/category/${category.id}`}>{category.name}</Link></li>)}</ul>
        </div>
        <div>
          <h3>Customer care</h3>
          <ul><li><Link to="/cart">Your cart</Link></li><li><Link to="/checkout">Checkout</Link></li><li>Shipping information</li><li>Returns & exchanges</li><li>FAQs</li></ul>
        </div>
        <div>
          <h3>About this demo</h3>
          <ul><li>Built with React and TypeScript</li><li>Cart powered by Redux</li><li>Products and orders stored in Supabase</li><li>Payments use Stripe test mode</li></ul>
          <div className="newsletter-note"><Sparkles size={18} /> More features are on the way.</div>
        </div>
      </div>
      <div className="container footer-bottom"><span>© 2026 MegaMart. Demo store for a React project.</span><span>Made for everyday discoveries</span></div>
    </footer>
  );
}
