import { ChevronDown, Heart, MapPin, Menu, Search, ShoppingCart, Truck, UserRound } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { getCartQuantity } from '../cart/cartSlice';
import { setSearch } from '../catalog/catalogSlice';
import { categories } from '../products/catalog';

export function Header() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const search = useAppSelector((state) => state.catalog.search);
  const cartCount = useAppSelector((state) => getCartQuantity(state.cart.items));
  const [menuOpen, setMenuOpen] = useState(false);

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    navigate('/shop');
  };

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="container utility-inner">
          <span>Welcome to worldwide MegaMart!</span>
          <div className="utility-links">
            <span><MapPin size={15} /> Deliver anywhere</span>
            <span><Truck size={16} /> Track your order</span>
            <span><Heart size={15} /> Great deals every day</span>
          </div>
        </div>
      </div>

      <div className="container header-main">
        <button className="icon-button mobile-menu" aria-label="Toggle categories" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <Menu size={24} />
        </button>
        <Link className="logo" to="/" aria-label="MegaMart home"><span className="logo-mark">M</span>MegaMart<span className="logo-dot">.</span></Link>
        <form className="search-box" onSubmit={onSearch} role="search">
          <Search size={19} />
          <input aria-label="Search products" placeholder="Search products, brands and more..." value={search} onChange={(event) => dispatch(setSearch(event.target.value))} />
          <button type="submit">Search</button>
        </form>
        <div className="header-actions">
          <span className="account-label" title="Accounts will be available after the Supabase integration"><UserRound size={21} /> Account coming soon</span>
          <span className="action-divider" />
          <Link to="/cart" className="cart-link" aria-label={`Cart with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}><ShoppingCart size={22} /> <span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</Link>
        </div>
      </div>

      <nav className={`category-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Product categories">
        <div className="container category-nav-inner">
          <NavLink to="/shop" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>All products <ChevronDown size={14} /></NavLink>
          {categories.map((category) => (
            <NavLink key={category.id} to={`/category/${category.id}`} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
              {category.shortName} <ChevronDown size={14} />
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
