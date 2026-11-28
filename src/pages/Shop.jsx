import { useMemo, useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import '../styles/pages/Shop.css';
import { Breadcrumbs, EmptyState, Pagination, ProductCard } from '../components';
import { categories, getCategory, getSubcategory } from '../data/categories.js';
import { filterProducts, sortProducts, paginate, SORT_OPTIONS, pluralize, formatINR, usePageMeta } from '../lib';

const TAG_OPTIONS = [
  ['organic', 'Organic'], ['vegan', 'Vegan'], ['gluten-free', 'Gluten-free'], ['local', 'Local'], ['bestseller', 'Bestseller'], ['new', 'New'],
];
const PER_PAGE = 12;

export default function Shop() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const cat = category ? getCategory(category) : null;

  const q = params.get('q') || '';
  const sub = params.get('sub') || '';
  const tags = (params.get('tags') || '').split(',').filter(Boolean);
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const instock = params.get('instock') === '1';
  const sale = params.get('sale') === '1';
  const sort = SORT_OPTIONS.some((o) => o.value === params.get('sort')) ? params.get('sort') : 'featured';
  const pageParam = params.get('page') || '1';
  const subObj = cat && sub ? getSubcategory(cat.slug, sub) : null;

  const title = q ? `Search results for “${q}”` : cat ? (subObj ? `${subObj.name} · ${cat.name}` : cat.name) : 'Shop all groceries';
  usePageMeta(
    q ? `Search: ${q}` : cat ? (subObj ? `${subObj.name} in ${cat.name}` : cat.name) : 'Shop',
    cat ? `${cat.description} Browse ${cat.name.toLowerCase()} at Larder & Lane Market.` : 'Browse the full Larder & Lane Market catalogue: produce, dairy, bakery, pantry, beverages, snacks, household and kitchenware. Filter by diet, price and stock.',
  );

  const update = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      if (v === '' || v == null || v === false) next.delete(k); else next.set(k, v === true ? '1' : String(v));
    });
    if (!keepPage) next.delete('page');
    setParams(next, { replace: false });
  };

  const results = useMemo(() => {
    const list = filterProducts({ category: cat?.slug || (category ? '__none__' : undefined), sub: sub || undefined, q: q || undefined, tags, min: min || undefined, max: max || undefined, inStock: instock, onSale: sale });
    return sortProducts(list, sort, !!q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat?.slug, category, sub, q, params.get('tags'), min, max, instock, sale, sort]);

  const pg = paginate(results, pageParam, PER_PAGE);
  useEffect(() => { if (String(pg.page) !== pageParam && pageParam !== '1') update({ page: pg.page === 1 ? '' : pg.page }, { keepPage: true }); }, [pg.page]); // eslint-disable-line
  useEffect(() => { setDrawer(false); }, [category]);

  const toggleTag = (t) => update({ tags: (tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t]).join(',') });
  const clearAll = () => setParams(new URLSearchParams(q ? { q } : {}));

  const chips = [];
  if (q) chips.push({ id: 'q', label: `Search: ${q}`, clear: () => update({ q: '' }) });
  if (subObj) chips.push({ id: 'sub', label: subObj.name, clear: () => update({ sub: '' }) });
  tags.forEach((t) => chips.push({ id: `tag-${t}`, label: TAG_OPTIONS.find((o) => o[0] === t)?.[1] || t, clear: () => toggleTag(t) }));
  if (min) chips.push({ id: 'min', label: `Min ${formatINR(min)}`, clear: () => update({ min: '' }) });
  if (max) chips.push({ id: 'max', label: `Max ${formatINR(max)}`, clear: () => update({ max: '' }) });
  if (instock) chips.push({ id: 'instock', label: 'In stock only', clear: () => update({ instock: '' }) });
  if (sale) chips.push({ id: 'sale', label: 'On sale', clear: () => update({ sale: '' }) });

  const crumbs = [{ label: 'Home', to: '/' }, cat ? { label: 'Shop', to: '/shop' } : { label: 'Shop' }];
  if (cat) crumbs.push(subObj ? { label: cat.name, to: `/shop/${cat.slug}` } : { label: cat.name });
  if (subObj) crumbs.push({ label: subObj.name });

  if (category && !cat) {
    return (
      <div className="container page">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: 'Not found' }]} />
        <h1>Category not found</h1>
        <EmptyState icon="🔍" title="We could not find that category" message="Try one of our eight categories instead." actionLabel="Browse all products" actionTo="/shop" testId="shop-category-missing" />
      </div>
    );
  }

  return (
    <div className="container page shop">
      <Breadcrumbs items={crumbs} />
      <header className="shop-head page__head">
        <h1 data-testid="shop-title">{title}</h1>
        {cat && !q && <p className="page__lead">{cat.description}</p>}
        {!cat && !q && <p className="page__lead">Eight categories, more than 140 products. Filter by diet, price and availability.</p>}
      </header>

      <nav aria-label="Categories" className="shop-cats">
        <Link className={`chip${!cat ? ' is-active' : ''}`} to={q ? `/shop?q=${encodeURIComponent(q)}` : '/shop'} aria-current={!cat ? 'page' : undefined} data-testid="shop-cat-all">All</Link>
        {categories.map((c) => (
          <Link key={c.slug} className={`chip${cat?.slug === c.slug ? ' is-active' : ''}`} to={`/shop/${c.slug}${q ? `?q=${encodeURIComponent(q)}` : ''}`} aria-current={cat?.slug === c.slug ? 'page' : undefined} data-testid={`shop-cat-${c.slug}`}>{c.emoji} {c.name}</Link>
        ))}
      </nav>

      <div className="layout-2col">
        {drawer && <button type="button" className="shop-scrim" aria-label="Close filters" onClick={() => setDrawer(false)} />}
        <aside id="shop-filters" className={`shop-filters${drawer ? ' is-open' : ''}`} aria-label="Product filters" data-testid="shop-filters">
          <div className="shop-drawer__head">
            <h2>Filters</h2>
            <button type="button" className="icon-btn shop-drawer__close" aria-label="Close filters" onClick={() => setDrawer(false)} data-testid="shop-filter-close">×</button>
          </div>
          {cat && (
            <fieldset>
              <legend>Subcategory</legend>
              <label className="check"><input type="radio" name="sub" checked={!sub} onChange={() => update({ sub: '' })} data-testid="shop-filter-sub-all" /><span>All {cat.name}</span></label>
              {cat.subcategories.map((s) => (
                <label className="check" key={s.slug}><input type="radio" name="sub" checked={sub === s.slug} onChange={() => update({ sub: s.slug })} data-testid={`shop-filter-sub-${s.slug}`} /><span>{s.name}</span></label>
              ))}
            </fieldset>
          )}
          <fieldset>
            <legend>Dietary and tags</legend>
            {TAG_OPTIONS.map(([id, label]) => (
              <label className="check" key={id}><input type="checkbox" checked={tags.includes(id)} onChange={() => toggleTag(id)} data-testid={`shop-filter-tag-${id}`} /><span>{label}</span></label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Price (₹)</legend>
            <div className="shop-filters__price">
              <label>Min<input type="number" inputMode="numeric" min="0" value={min} onChange={(e) => update({ min: e.target.value })} data-testid="shop-filter-min" placeholder="0" /></label>
              <label>Max<input type="number" inputMode="numeric" min="0" value={max} onChange={(e) => update({ max: e.target.value })} data-testid="shop-filter-max" placeholder="Any" /></label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Availability</legend>
            <label className="check"><input type="checkbox" checked={instock} onChange={(e) => update({ instock: e.target.checked })} data-testid="shop-filter-instock" /><span>In stock only</span></label>
            <label className="check"><input type="checkbox" checked={sale} onChange={(e) => update({ sale: e.target.checked })} data-testid="shop-filter-sale" /><span>On sale</span></label>
          </fieldset>
          <button type="button" className="btn btn--ghost" onClick={clearAll} disabled={!chips.length} data-testid="shop-clear-filters">Clear all filters</button>
          <button type="button" className="btn btn--primary shop-drawer__apply" onClick={() => setDrawer(false)} data-testid="shop-filter-apply">Show {pluralize(results.length, 'product')}</button>
        </aside>

        <section aria-label="Product results">
          <div className="shop-toolbar">
            <button type="button" className="btn btn--outline shop-filter-toggle" aria-expanded={drawer} aria-controls="shop-filters" onClick={() => setDrawer(true)} data-testid="shop-filter-toggle">Filters{chips.length ? ` (${chips.length})` : ''}</button>
            <p className="shop-toolbar__count" role="status" aria-live="polite" data-testid="shop-result-count">
              {results.length === 0 ? 'No products found' : `${pluralize(results.length, 'product')}${pg.totalPages > 1 ? ` · page ${pg.page} of ${pg.totalPages}` : ''}`}
            </p>
            <div className="shop-toolbar__sort">
              <label htmlFor="shop-sort">Sort by</label>
              <select id="shop-sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })} data-testid="shop-sort">
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="shop-chips" data-testid="shop-active-filters" aria-label="Active filters">
              {chips.map((c) => (
                <button type="button" key={c.id} className="chip shop-chip" onClick={c.clear} aria-label={`Remove filter ${c.label}`} data-testid={`shop-chip-${c.id}`}>{c.label} <span aria-hidden="true">×</span></button>
              ))}
              <button type="button" className="link-btn" onClick={clearAll} data-testid="shop-chips-clear">Clear all</button>
            </div>
          )}

          {results.length === 0 ? (
            <EmptyState icon="🔍" title="No products match your filters" message={q ? `Nothing found for “${q}”. Check the spelling, try a broader word, or remove some filters.` : 'Try removing a filter or widening the price range.'} actionLabel="Clear filters" onAction={() => setParams(new URLSearchParams())} testId="shop-empty">
              <p className="small muted">Or <Link to="/shop">browse the whole shop</Link>.</p>
            </EmptyState>
          ) : (
            <>
              <div className="grid grid--products" data-testid="shop-results">
                {pg.items.map((p) => <ProductCard key={p.sku} product={p} />)}
              </div>
              <div className="shop-pager">
                <Pagination page={pg.page} totalPages={pg.totalPages} onPage={(n) => { update({ page: n === 1 ? '' : n }, { keepPage: true }); window.scrollTo({ top: 0 }); }} testId="pagination" />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
