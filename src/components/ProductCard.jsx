import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import Price from './Price.jsx';
import Rating from './Rating.jsx';
import { useCart } from '../state/CartContext.jsx';
import { useWishlist } from '../state/WishlistContext.jsx';
import { hasVariants, stockStatus } from '../lib/catalogue.js';

// <ProductCard product={p} />   testids: product-card-<sku>, add-to-cart-<sku>, wishlist-toggle-<sku>
export default function ProductCard({ product: p }) {
  const { add } = useCart();
  const wl = useWishlist();
  const status = stockStatus(p);
  const saved = wl.has(p.sku);
  const multi = hasVariants(p);
  const badge = p.discontinued ? 'Discontinued' : status === 'out-of-stock' ? 'Out of stock' : p.tags.includes('new') ? 'New' : p.tags.includes('bestseller') ? 'Bestseller' : null;
  return (
    <article className="product-card" data-testid={`product-card-${p.sku}`} data-sku={p.sku}>
      <Link to={`/product/${p.slug}`} className="product-card__media" aria-label={p.name} tabIndex={-1}>
        <ProductImage product={p} decorative />
        {badge && <span className={`badge ${p.discontinued || status === 'out-of-stock' ? 'badge--muted' : 'badge--accent'}`}>{badge}</span>}
      </Link>
      <button type="button" className={`product-card__wish${saved ? ' is-saved' : ''}`} aria-pressed={saved} aria-label={saved ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
        data-testid={`wishlist-toggle-${p.sku}`} onClick={() => wl.toggle(p.sku)}>{saved ? '♥' : '♡'}</button>
      <div className="product-card__body">
        <p className="product-card__brand">{p.brand}</p>
        <h3 className="product-card__name"><Link to={`/product/${p.slug}`}>{p.name}</Link></h3>
        <p className="product-card__unit">{multi ? `${p.variants.length} sizes` : p.unit}</p>
        <Rating value={p.rating} count={p.reviewCount} size="sm" />
        <div className="product-card__tags">{p.tags.filter((t) => !['bestseller', 'new'].includes(t)).slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}</div>
        <div className="product-card__foot">
          <Price price={p.price} mrp={p.mrp} from={multi} />
          {multi || p.discontinued || status === 'out-of-stock' ? (
            <Link className="btn btn--outline btn--sm" to={`/product/${p.slug}`} data-testid={`view-${p.sku}`}>{multi && status !== 'out-of-stock' ? 'Choose size' : 'View'}</Link>
          ) : (
            <button type="button" className="btn btn--primary btn--sm" data-testid={`add-to-cart-${p.sku}`} aria-label={`Add ${p.name} to cart`} onClick={() => add(p)}>Add</button>
          )}
        </div>
      </div>
    </article>
  );
}
