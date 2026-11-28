import Icon from './Icon.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { suggest } from '../lib/catalogue.js';
import { formatINR } from '../lib/format.js';

// Header search with suggest-as-you-type (combobox). Enter / submit navigates to /shop?q=<query>.
// testids: search-input, search-submit, search-suggestions, search-suggestion-<sku>, search-suggestion-cat-<slug>
export default function SearchBox({ className = '' }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const nav = useNavigate();
  const wrap = useRef(null);
  const listId = useId();
  const { products, categories } = suggest(q, 6);
  const options = [...products.map((p) => ({ type: 'p', p, to: `/product/${p.slug}` })), ...categories.map((c) => ({ type: 'c', c, to: `/shop/${c.slug}` }))];
  const show = open && q.trim().length >= 2;

  useEffect(() => {
    const away = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const go = (to) => { setOpen(false); setActive(-1); nav(to); };
  const submit = (e) => {
    e.preventDefault();
    if (active >= 0 && options[active]) return go(options[active].to);
    const t = q.trim();
    if (t) { setOpen(false); nav(`/shop?q=${encodeURIComponent(t)}`); }
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
    else if (e.key === 'Escape') { setOpen(false); setActive(-1); }
  };

  return (
    <div className={`search ${className}`} ref={wrap} role="search">
      <form onSubmit={submit} className="search__form" data-testid="search-form">
        <label htmlFor={`${listId}-input`} className="sr-only">Search products</label>
        <input id={`${listId}-input`} className="search__input" type="search" placeholder="Search for mangoes, ghee, atta…" value={q} autoComplete="off"
          role="combobox" aria-expanded={show} aria-controls={`${listId}-list`} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} onKeyDown={onKey} data-testid="search-input" name="q" />
        <button type="submit" className="search__btn" aria-label="Search" data-testid="search-submit"><Icon name="search" size={18} /></button>
      </form>
      {show && (
        <ul className="search__list" id={`${listId}-list`} role="listbox" aria-label="Search suggestions" data-testid="search-suggestions">
          {options.length === 0 && <li className="search__empty" role="option" aria-selected="false">No matches for “{q.trim()}”. Press Enter to search the shop.</li>}
          {options.map((o, i) => (
            <li key={o.type + (o.p?.sku || o.c?.slug)} id={`${listId}-opt-${i}`} role="option" aria-selected={i === active} className={i === active ? 'is-active' : ''}>
              {o.type === 'p' ? (
                <Link to={o.to} onClick={() => setOpen(false)} data-testid={`search-suggestion-${o.p.sku}`}>
                  <span className="search__name">{o.p.name.length > 60 ? `${o.p.name.slice(0, 57)}…` : o.p.name}</span>
                  <span className="search__meta">{o.p.price === 0 ? 'Free' : formatINR(o.p.price)}</span>
                </Link>
              ) : (
                <Link to={o.to} onClick={() => setOpen(false)} data-testid={`search-suggestion-cat-${o.c.slug}`}>
                  <span className="search__name">{o.c.emoji} {o.c.name}</span><span className="search__meta">Category</span>
                </Link>
              )}
            </li>
          ))}
          <li className="search__all" role="presentation"><Link to={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={() => setOpen(false)} data-testid="search-view-all">See all results for “{q.trim()}”</Link></li>
        </ul>
      )}
    </div>
  );
}
