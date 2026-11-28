import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/pages/Wishlist.css';
import { EmptyState, Price, ProductImage, Rating } from '../components';
import { useCart, useWishlist, useToast } from '../state';
import { getProductBySku, hasVariants, stockStatus, usePageMeta } from '../lib';

export default function Wishlist() {
  usePageMeta('Your wishlist', 'Items you have saved at Larder & Lane Market. Move them to your cart or share the list with a link.');
  const wl = useWishlist();
  const cart = useCart();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const [showShare, setShowShare] = useState(false);
  const sharedSkus = useMemo(() => (params.get('items') || '').split(',').map((s) => s.trim()).filter(Boolean), [params]);
  const sharedProducts = useMemo(() => sharedSkus.map(getProductBySku).filter(Boolean), [sharedSkus]);
  const hasShared = params.has('items');

  const copy = async () => {
    try { await navigator.clipboard.writeText(wl.shareUrl); toast('Wishlist link copied', { type: 'success' }); }
    catch { toast('Copy failed. Select the link and copy it manually.', { type: 'error' }); }
  };
  const importShared = () => { wl.setAll([...new Set([...wl.skus, ...sharedProducts.map((p) => p.sku)])]); setParams({}); toast('Shared items added to your wishlist', { type: 'success' }); };
  const moveToCart = (p) => { const r = cart.add(p, 1); if (r.ok) wl.remove(p.sku); };
  const moveAll = () => wl.products.forEach((p) => { moveToCart(p); });

  return (
    <div className="container page wishlist">
      <header className="page__head"><h1>Your wishlist</h1><p className="muted" data-testid="wishlist-total">{wl.count} saved {wl.count === 1 ? 'item' : 'items'}</p></header>

      {hasShared && (
        <section className="card wl-shared" aria-labelledby="wl-shared-h" data-testid="shared-wishlist">
          <h2 id="wl-shared-h" className="card__title">Shared wishlist</h2>
          {sharedProducts.length === 0 ? <p>This shared link has no valid items.</p> : (
            <>
              <ul>{sharedProducts.map((p) => <li key={p.sku}><Link to={`/product/${p.slug}`}>{p.name}</Link></li>)}</ul>
              <button type="button" className="btn btn--primary" onClick={importShared} data-testid="shared-import">Add these to my wishlist</button>
            </>
          )}
        </section>
      )}

      {wl.count === 0 ? (
        <EmptyState icon="♡" title="Your wishlist is empty" message="Tap the heart on any product to save it here for later." actionLabel="Browse products" actionTo="/shop" testId="wishlist-empty" />
      ) : (
        <>
          <div className="wl-actions">
            <button type="button" className="btn btn--primary" onClick={moveAll} data-testid="wishlist-move-all">Move all to cart</button>
            <button type="button" className="btn btn--outline" onClick={() => setShowShare((s) => !s)} aria-expanded={showShare} data-testid="wishlist-share">Share wishlist</button>
            <button type="button" className="btn btn--ghost" onClick={wl.clear} data-testid="wishlist-clear">Clear all</button>
          </div>
          {showShare && (
            <div className="wl-share" data-testid="wishlist-share-panel">
              <label htmlFor="wl-share-url" className="sr-only">Shareable link</label>
              <input id="wl-share-url" readOnly value={wl.shareUrl} onFocus={(e) => e.target.select()} data-testid="wishlist-share-url" />
              <button type="button" className="btn btn--accent" onClick={copy} data-testid="wishlist-copy">Copy link</button>
            </div>
          )}
          <ul className="wl-list" data-testid="wishlist-items">
            {wl.products.map((p) => {
              const st = stockStatus(p);
              const unavailable = st === 'out-of-stock' || st === 'discontinued';
              return (
                <li key={p.sku}>
                  <article className="card wl-item" data-testid={`wishlist-item-${p.sku}`}>
                    <Link to={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true"><ProductImage product={p} decorative /></Link>
                    <h2><Link to={`/product/${p.slug}`}>{p.name}</Link></h2>
                    <Rating value={p.rating} count={p.reviewCount} size="sm" />
                    <Price price={p.price} mrp={p.mrp} size="sm" from={hasVariants(p)} />
                    {unavailable && <p className="small" style={{ color: 'var(--danger)', margin: 0 }}>{st === 'discontinued' ? 'Discontinued' : 'Out of stock'}</p>}
                    <div className="wl-item__btns">
                      {hasVariants(p)
                        ? <Link className="btn btn--primary btn--sm" to={`/product/${p.slug}`} data-testid={`wishlist-choose-${p.sku}`}>Choose size</Link>
                        : <button type="button" className="btn btn--primary btn--sm" disabled={unavailable} onClick={() => moveToCart(p)} data-testid={`wishlist-move-${p.sku}`}>Move to cart</button>}
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => wl.remove(p.sku)} aria-label={`Remove ${p.name} from wishlist`} data-testid={`wishlist-remove-${p.sku}`}>Remove</button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
