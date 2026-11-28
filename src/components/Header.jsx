import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import SearchBox from './SearchBox.jsx';
import Icon from './Icon.jsx';
import { categories } from '../data/categories.js';
import { nav as navLinks, delivery } from '../data/site.js';
import { formatINR } from '../lib/format.js';
import { useCart } from '../state/CartContext.jsx';
import { useWishlist } from '../state/WishlistContext.jsx';
import { useAuth } from '../state/AuthContext.jsx';
import { useTheme } from '../state/ThemeContext.jsx';

function Count({ n, testId, label }) {
  return <span className="icon-link__count" data-testid={testId} aria-label={`${n} ${label}`} hidden={false} data-count={n}>{n}</span>;
}

export default function Header() {
  const [menu, setMenu] = useState(false); // mega-menu
  const [mobile, setMobile] = useState(false);
  const loc = useLocation();
  const megaRef = useRef(null);
  const { count } = useCart();
  const wl = useWishlist();
  const { user } = useAuth();
  const { resolved, toggleTheme } = useTheme();

  useEffect(() => { setMenu(false); setMobile(false); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const away = (e) => { if (megaRef.current && !megaRef.current.contains(e.target)) setMenu(false); };
    const esc = (e) => { if (e.key === 'Escape') { setMenu(false); setMobile(false); } };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, []);

  return (
    <header className="site-header" data-testid="site-header">
      <div className="topbar">
        <p>Free delivery on orders of {formatINR(delivery.freeThreshold)} or more · Express in Pune &amp; Mumbai</p>
      </div>
      <div className="site-header__main container">
        <button type="button" className="icon-btn site-header__burger" aria-label="Open menu" aria-expanded={mobile} aria-controls="mobile-nav" onClick={() => setMobile((m) => !m)} data-testid="menu-toggle"><Icon name="menu" /></button>
        <Link to="/" className="logo" aria-label="Larder & Lane Market home" data-testid="logo">
          <span className="logo__mark" aria-hidden="true">L&amp;L</span>
          <span className="logo__text">Larder <em>&amp;</em> Lane<small>Market</small></span>
        </Link>
        <SearchBox className="site-header__search" />
        <div className="site-header__actions">
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${resolved === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={resolved === 'dark'} data-testid="theme-toggle"><Icon name={resolved === 'dark' ? 'sun' : 'moon'} /></button>
          <Link to="/wishlist" className="icon-link" aria-label={`Wishlist, ${wl.count} items`} data-testid="wishlist-link"><Icon name="heart" /><Count n={wl.count} testId="wishlist-count" label="items in wishlist" /></Link>
          <Link to="/account" className="icon-link" aria-label={user ? `Account, signed in as ${user.name}` : 'Account, sign in'} data-testid="account-link"><Icon name="user" />{user && <span className="icon-link__dot" aria-hidden="true" />}</Link>
          <Link to="/cart" className="icon-link icon-link--cart" aria-label={`Cart, ${count} items`} data-testid="cart-link"><Icon name="cart" /><Count n={count} testId="cart-count" label="items in cart" /></Link>
        </div>
      </div>
      <nav className={`main-nav${mobile ? ' is-open' : ''}`} id="mobile-nav" aria-label="Main" data-testid="main-nav">
        <ul className="main-nav__list container">
          <li className="main-nav__shop" ref={megaRef} onMouseEnter={() => window.matchMedia('(hover:hover)').matches && setMenu(true)} onMouseLeave={() => setMenu(false)}>
            <button type="button" className="main-nav__link main-nav__shopbtn" aria-expanded={menu} aria-controls="mega-menu" onClick={() => setMenu((m) => !m)} data-testid="nav-shop">Shop <span aria-hidden="true">▾</span></button>
            <div className={`mega${menu ? ' is-open' : ''}`} id="mega-menu" data-testid="mega-menu" hidden={!menu}>
              <div className="mega__grid">
                {categories.map((c) => (
                  <div key={c.slug} className="mega__col">
                    <Link to={`/shop/${c.slug}`} className="mega__title" data-testid={`mega-cat-${c.slug}`}><span aria-hidden="true">{c.emoji}</span> {c.name}</Link>
                    <ul>{c.subcategories.map((s) => <li key={s.slug}><Link to={`/shop/${c.slug}?sub=${s.slug}`}>{s.name}</Link></li>)}</ul>
                  </div>
                ))}
              </div>
              <Link to="/shop" className="mega__all" data-testid="mega-all">Browse the full catalogue →</Link>
            </div>
          </li>
          {navLinks.map((l) => (
            <li key={l.to}><NavLink to={l.to} className={({ isActive }) => `main-nav__link${isActive ? ' is-active' : ''}`} data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g, '-')}`}>{l.label}</NavLink></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
