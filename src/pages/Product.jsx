import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../styles/pages/Product.css';
import { Breadcrumbs, EmptyState, Price, ProductCard, ProductImage, QuantityStepper, Rating, Tabs, Carousel } from '../components';
import { useCart, useWishlist } from '../state';
import { getCategory, getSubcategory } from '../data/categories.js';
import {
  getProductBySlug, hasVariants, unitPricing, stockStatus, relatedProducts, boughtTogether, sampleReviews, sampleQA,
  formatINR, formatDate, productJsonLd, breadcrumbJsonLd, usePageMeta, products,
} from '../lib';

const NUTRI_ROWS = [
  ['calories', 'Energy', 'kcal'], ['protein', 'Protein', 'g'], ['carbohydrates', 'Carbohydrates', 'g'], ['sugars', 'of which sugars', 'g'],
  ['fat', 'Total fat', 'g'], ['saturatedFat', 'of which saturated fat', 'g'], ['fibre', 'Dietary fibre', 'g'], ['sodium', 'Sodium', 'mg'],
];

function Reviews({ p }) {
  const reviews = useMemo(() => sampleReviews(p, 4), [p]);
  // Deterministic distribution derived from the rating.
  const dist = useMemo(() => {
    const total = p.reviewCount;
    const hi = Math.round(total * (p.rating - 2.5) / 2.5 * 0.7);
    const w = [Math.max(0, hi), Math.round((total - hi) * 0.5), Math.round((total - hi) * 0.25), Math.round((total - hi) * 0.15)];
    w.push(Math.max(0, total - w.reduce((a, b) => a + b, 0)));
    return w;
  }, [p]);
  return (
    <div className="pdp-reviews">
      <div>
        <p style={{ fontSize: '2.4rem', fontWeight: 700, margin: 0 }} data-testid="review-average">{p.rating.toFixed(1)}</p>
        <Rating value={p.rating} count={p.reviewCount} />
        <div className="pdp-bars" aria-label="Rating breakdown">
          {dist.map((n, i) => (
            <div key={i}><span>{5 - i} ★</span><progress max={p.reviewCount || 1} value={n} aria-label={`${5 - i} star reviews`} /><span>{n}</span></div>
          ))}
        </div>
      </div>
      <div>
        {reviews.map((r) => (
          <article className="pdp-review" key={r.id} data-testid={`review-${r.id}`}>
            <Rating value={r.rating} size="sm" />
            <h3>{r.title}</h3>
            <p>{r.body}</p>
            <p className="pdp-review__meta">{r.author}{r.verified ? ' · Verified buyer' : ''} · {formatDate(r.date)}</p>
          </article>
        ))}
        {p.reviewCount > 4 && <p className="small muted">Showing 4 of {p.reviewCount} reviews.</p>}
      </div>
    </div>
  );
}

export default function Product() {
  const { slug } = useParams();
  const p = getProductBySlug(slug);
  if (!p) return <NotFoundProduct />;
  return <ProductView key={p.sku} p={p} />;
}

function NotFoundProduct() {
  usePageMeta('Product not found', 'The product you are looking for could not be found.');
  return (
    <div className="container page">
      <h1>Product not found</h1>
      <EmptyState icon="🔍" title="We could not find that product" message="It may have been renamed or removed. Try searching the shop." actionLabel="Browse the shop" actionTo="/shop" testId="product-not-found" />
    </div>
  );
}

function ProductView({ p }) {
  const cart = useCart();
  const wl = useWishlist();
  const multi = hasVariants(p);
  const firstAvail = multi ? (p.variants.find((v) => v.stock > 0) || p.variants[0]) : null;
  const [variantId, setVariantId] = useState(firstAvail?.id || null);
  const [qty, setQty] = useState(1);
  const cat = getCategory(p.category);
  const sub = getSubcategory(p.category, p.subcategory);
  const status = stockStatus(p);
  const u = unitPricing(p, variantId);
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: cat?.name || p.category, to: `/shop/${p.category}` }, ...(sub ? [{ label: sub.name, to: `/shop/${p.category}?sub=${p.subcategory}` }] : []), { label: p.name }];
  usePageMeta(p.name, `${p.description.slice(0, 150)}`, [productJsonLd(p), breadcrumbJsonLd(crumbs.map((c) => ({ ...c })))]);

  const maxQty = p.price === 0 ? 1 : Math.max(1, Math.min(u.stock, 20));
  useEffect(() => { setQty((q) => Math.min(q, maxQty)); }, [maxQty]);
  const unavailable = p.discontinued || u.stock <= 0;
  const saved = wl.has(p.sku);
  const related = relatedProducts(p, 4);
  const fbt = boughtTogether(p, 2).slice(0, 2);
  const qa = sampleQA(p);
  const alternatives = useMemo(() => (p.discontinued
    ? products.filter((x) => x.sku !== p.sku && !x.discontinued && x.stock > 0 && x.category === p.category).sort((a, b) => Number(b.subcategory === p.subcategory) - Number(a.subcategory === p.subcategory)).slice(0, 4)
    : []), [p]);
  const [fbtSel, setFbtSel] = useState(() => new Set(fbt.map((x) => x.sku)));
  const fbtItems = [p, ...fbt.filter((x) => fbtSel.has(x.sku))];
  const fbtTotal = fbtItems.reduce((s, x) => s + (x.sku === p.sku ? u.price : x.price), 0);

  const onAdd = () => cart.add(p, qty, variantId);
  const addBundle = () => {
    if (!unavailable) cart.add(p, 1, variantId);
    fbt.filter((x) => fbtSel.has(x.sku)).forEach((x) => cart.add(x, 1));
  };

  const stockLabel = p.discontinued ? 'Discontinued' : u.stock <= 0 ? 'Out of stock' : u.stock <= 10 ? `Only ${u.stock} left in stock` : 'In stock';
  const stockCls = p.discontinued || u.stock <= 0 ? 'out' : u.stock <= 10 ? 'low' : 'ok';

  const detailTabs = [
    { id: 'details', label: 'Details', content: (
      <dl className="kv pdp__facts" data-testid="product-details">
        <dt>Origin</dt><dd data-testid="product-origin">{p.origin}</dd>
        <dt>Shelf life</dt><dd data-testid="product-shelf-life">{p.shelfLife}</dd>
        <dt>Brand</dt><dd>{p.brand}</dd>
        <dt>SKU</dt><dd>{u.sku}</dd>
        <dt>Returns</dt><dd>{p.returnWindow}{p.returnNote ? `. ${p.returnNote}` : ''}</dd>
        {p.warrantyMonths > 0 && (<><dt>Warranty</dt><dd>{p.warrantyMonths / 12 >= 1 && p.warrantyMonths % 12 === 0 ? `${p.warrantyMonths / 12}-year manufacturer warranty` : `${p.warrantyMonths}-month manufacturer warranty`}</dd></>)}
        <dt>Allergens</dt><dd data-testid="product-allergens">{p.allergens.length ? `Contains: ${p.allergens.join(', ')}` : 'No major allergens declared'}</dd>
      </dl>) },
    ...(p.nutrition ? [{ id: 'nutrition', label: 'Nutrition', content: (
      <table className="pdp-nutri" data-testid="nutrition-table">
        <caption>Nutrition facts {p.nutrition.basis}{p.nutrition.servingSize ? ` (serving size ${p.nutrition.servingSize})` : ''}</caption>
        <thead><tr><th scope="col">Nutrient</th><th scope="col">Amount</th></tr></thead>
        <tbody>{NUTRI_ROWS.map(([k, label, unit]) => <tr key={k}><th scope="row" style={{ fontWeight: label.startsWith('of which') ? 400 : 650, background: 'transparent' }}>{label}</th><td>{p.nutrition[k]} {unit}</td></tr>)}</tbody>
      </table>) }] : []),
    { id: 'reviews', label: `Reviews (${p.reviewCount})`, content: <Reviews p={p} /> },
    { id: 'qa', label: 'Questions & answers', content: (
      <dl className="pdp-qa" data-testid="product-qa">
        {qa.map((x) => <div key={x.q}><dt>Q: {x.q}</dt><dd>A: {x.a}</dd></div>)}
        <p className="small muted" style={{ marginTop: '1rem' }}>Have another question? <Link to="/contact">Contact support</Link> or check the <Link to="/help">Help centre</Link>.</p>
      </dl>) },
  ];

  return (
    <div className="container page product">
      <Breadcrumbs items={crumbs} />
      {p.discontinued && (
        <div className="alert alert--warning pdp-discontinued" role="status" data-testid="discontinued-banner">
          <strong>This product has been discontinued</strong> and can no longer be ordered. See similar products below.
        </div>
      )}
      <div className="pdp">
        <div className="pdp__media"><ProductImage product={p} /></div>
        <div>
          <p className="pdp__brand">{p.brand}</p>
          <h1 className="pdp__title" data-testid="product-title">{p.name}</h1>
          <div className="pdp__meta">
            <Rating value={p.rating} count={p.reviewCount} />
            <span className="small muted">SKU {u.sku}</span>
          </div>
          {p.tags.length > 0 && <div className="pdp__tags">{p.tags.map((t) => <Link key={t} className="tag" to={`/shop?tags=${t}`}>{t}</Link>)}</div>}
          <p data-testid="product-description">{p.description}</p>

          <div className="pdp__buy">
            <div>
              <Price price={u.price} mrp={u.mrp} size="lg" />
              {multi && <p className="small muted" style={{ margin: '.25rem 0 0' }} data-testid="price-from">From {formatINR(Math.min(...p.variants.map((v) => v.price)))} · {p.variants.length} sizes. Selected: {u.label}</p>}
              {!multi && <p className="small muted" style={{ margin: '.25rem 0 0' }}>{p.unit}</p>}
            </div>
            {multi && (
              <fieldset className="pdp__variants" data-testid="variant-picker">
                <legend>Choose size</legend>
                {p.variants.map((v) => (
                  <label className="pdp__variant" key={v.id}>
                    <input type="radio" name="variant" value={v.id} checked={variantId === v.id} onChange={() => setVariantId(v.id)} disabled={v.stock <= 0 || p.discontinued} data-testid={`variant-${v.id}`} />
                    <span>{v.label}<small>{v.stock <= 0 ? 'Sold out' : formatINR(v.price)}</small></span>
                  </label>
                ))}
              </fieldset>
            )}
            <p className={`pdp__stock pdp__stock--${stockCls}`} role="status" data-testid="stock-status">{stockLabel}</p>
            <div className="pdp__actions">
              <QuantityStepper value={qty} onChange={setQty} max={maxQty} label={`Quantity for ${p.name}`} testId={`qty-${p.sku}`} disabled={unavailable} />
              <button type="button" className="btn btn--primary btn--lg" onClick={onAdd} disabled={unavailable} data-testid={`add-to-cart-${p.sku}`}>
                {p.discontinued ? 'Discontinued' : u.stock <= 0 ? 'Out of stock' : 'Add to cart'}
              </button>
              <button type="button" className="btn btn--outline btn--lg" aria-pressed={saved} onClick={() => wl.toggle(p.sku)} data-testid={`wishlist-toggle-${p.sku}`}>
                {saved ? '♥ Saved' : '♡ Add to wishlist'}
              </button>
            </div>
            {p.price === 0 && <p className="small muted">Free sample: limit one per order.</p>}
            <p className="small muted" style={{ margin: 0 }}>Free delivery on orders of ₹999 or more. {p.perishable ? 'Fresh item: report any issue within 48 hours of delivery.' : ''}</p>
          </div>
        </div>
      </div>

      {p.discontinued && (
        <section className="pdp__section" aria-labelledby="pdp-alt" data-testid="alternatives">
          <h2 id="pdp-alt">Similar products you can order</h2>
          <div className="pdp-alt">{alternatives.map((x) => <ProductCard key={x.sku} product={x} />)}</div>
        </section>
      )}

      <section className="pdp__section" aria-label="Product information">
        <Tabs tabs={detailTabs} defaultId="details" testId="product-tabs" label="Product information" />
      </section>

      {fbt.length > 0 && !p.discontinued && (
        <section className="pdp__section" aria-labelledby="pdp-fbt" data-testid="bought-together">
          <h2 id="pdp-fbt">Frequently bought together</h2>
          <div className="pdp-fbt">
            <div className="pdp-fbt__row">
              <div className="pdp-fbt__item"><ProductImage product={p} decorative /><span className="small"><strong>This item:</strong> {p.name} · {formatINR(u.price)}</span></div>
              {fbt.map((x) => (
                <label className="pdp-fbt__item" key={x.sku}>
                  <input type="checkbox" checked={fbtSel.has(x.sku)} onChange={() => setFbtSel((s) => { const n = new Set(s); if (n.has(x.sku)) n.delete(x.sku); else n.add(x.sku); return n; })} data-testid={`fbt-check-${x.sku}`} />
                  <ProductImage product={x} decorative />
                  <span className="small"><Link to={`/product/${x.slug}`}>{x.name}</Link> · {formatINR(x.price)}</span>
                </label>
              ))}
            </div>
            <div className="row">
              <strong data-testid="fbt-total">Total: {formatINR(fbtTotal)}</strong>
              <button type="button" className="btn btn--accent" onClick={addBundle} disabled={fbtItems.length < 2 && unavailable} data-testid="fbt-add-all">Add {fbtItems.length} {fbtItems.length === 1 ? 'item' : 'items'} to cart</button>
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="pdp__section" aria-labelledby="pdp-rel" data-testid="related-products">
          <h2 id="pdp-rel">You may also like</h2>
          <Carousel label="Related products" testId="related-carousel">{related.map((x) => <ProductCard key={x.sku} product={x} />)}</Carousel>
        </section>
      )}
    </div>
  );
}
