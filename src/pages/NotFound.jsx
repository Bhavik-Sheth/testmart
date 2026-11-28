import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { usePageMeta } from '../lib';
import { categories } from '../data/categories.js';
import '../styles/pages/NotFound.css';

export default function NotFound() {
  usePageMeta('Page not found', "Sorry, we couldn't find that page. Search the store or use the popular links.");
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  return (
    <div className="container page nf-page">
      <p className="nf-code" aria-hidden="true">404</p>
      <h1>We couldn't find that page</h1>
      <p className="page__lead">Nothing lives at <code>{pathname}</code>. It may have moved, or the link might be mistyped.</p>
      <form className="nf-search row" role="search" onSubmit={(e) => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q.trim())}`); }}>
        <label htmlFor="nf-q" className="sr-only">Search the store</label>
        <input id="nf-q" type="search" className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, e.g. basmati rice" data-testid="notfound-search" />
        <button className="btn btn--primary" type="submit" data-testid="notfound-search-submit">Search</button>
      </form>
      <h2>Popular places</h2>
      <ul className="nf-links" data-testid="notfound-links">
        <li><Link to="/">Home</Link></li><li><Link to="/shop">Shop all</Link></li><li><Link to="/deals">Deals</Link></li><li><Link to="/recipes">Recipes</Link></li>
        <li><Link to="/track-order">Track an order</Link></li><li><Link to="/stores">Find a store</Link></li><li><Link to="/help">Help centre</Link></li><li><Link to="/contact">Contact us</Link></li>
        {categories.map((c) => <li key={c.slug}><Link to={`/shop/${c.slug}`}>{c.emoji} {c.name}</Link></li>)}
      </ul>
    </div>
  );
}
