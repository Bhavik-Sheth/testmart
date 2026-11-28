import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/pages/Cart.css';
import { EmptyState, ProductImage, QuantityStepper, Price } from '../components';
import { useCart, useAuth, useToast } from '../state';
import { delivery } from '../data/site.js';
import { PROMOS } from '../data/promos.js';
import { formatINR, getProductBySku as lookup, amountToFreeDelivery, pluralize, load, save, usePageMeta } from '../lib';

const SAVED_KEY = 'll.saved-for-later';

export default function Cart() {
  usePageMeta('Your cart', 'Review the items in your Larder & Lane Market cart, apply a promo code and check out. Free delivery on orders of ₹999 or more.');
  const cart = useCart();
  const { isLoggedIn } = useAuth();
  const { announce } = useToast();
  const nav = useNavigate();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [saved, setSaved] = useState(() => load(SAVED_KEY, []) || []);
  const persistSaved = (list) => { setSaved(list); save(SAVED_KEY, list); };

  const { lines, totals } = cart;
  const toFree = amountToFreeDelivery(totals.subtotal);
  const freeViaPromo = totals.promo?.ok && totals.promo.freeShipping;
  const pct = Math.min(100, Math.round((totals.subtotal / delivery.freeThreshold) * 100));

  const apply = (e) => {
    e.preventDefault();
    const res = cart.applyCode(code);
    if (res.ok) { setMsg({ type: 'success', text: res.message }); setCode(''); } else setMsg({ type: 'error', text: res.error });
  };
  const saveForLater = (l) => {
    persistSaved([...saved.filter((s) => !(s.sku === l.sku && s.variantId === l.variantId)), { sku: l.sku, variantId: l.variantId, qty: l.qty }]);
    cart.remove(l.key);
    announce(`${l.product.name} saved for later.`);
  };
  const moveBack = (s) => { cart.add(s.sku, s.qty, s.variantId); persistSaved(saved.filter((x) => x !== s)); };

  const savedSection = saved.length > 0 && (
    <section className="cart-saved" aria-labelledby="cart-saved-h" data-testid="saved-for-later">
      <h2 id="cart-saved-h">Saved for later ({saved.length})</h2>
      {saved.map((s) => {
        return <SavedItem key={`${s.sku}-${s.variantId}`} s={s} onMove={() => moveBack(s)} onDrop={() => persistSaved(saved.filter((x) => x !== s))} />;
      })}
    </section>
  );

  if (lines.length === 0) {
    return (
      <div className="container page">
        <h1>Your cart</h1>
        <EmptyState icon="🛒" title="Your cart is empty" message="Add some fresh produce, pantry staples or something from the bakery and it will show up here." actionLabel="Start shopping" actionTo="/shop" testId="cart-empty">
          <p className="small muted" style={{ marginTop: '1rem' }}>Looking for inspiration? Try the <Link to="/deals">weekly deals</Link> or <Link to="/recipes">recipes</Link>.</p>
        </EmptyState>
        {savedSection}
      </div>
    );
  }

  return (
    <div className="container page cart">
      <header className="page__head"><h1>Your cart</h1><p className="muted" data-testid="cart-item-count">{pluralize(cart.count, 'item')} in your cart</p></header>
      <div className="layout-2col layout-2col--right">
        <div>
          <div className="cart-progress" data-testid="free-delivery-progress">
            {toFree > 0 && !freeViaPromo
              ? <p style={{ margin: 0 }}><strong>Add {formatINR(toFree)} more</strong> to get free delivery (orders of {formatINR(delivery.freeThreshold)} or more).</p>
              : <p style={{ margin: 0 }}><strong>You have free delivery on this order.</strong></p>}
            <progress max="100" value={freeViaPromo ? 100 : pct} aria-label="Progress towards free delivery" />
          </div>

          <ul className="cart-list" aria-label="Cart items" data-testid="cart-lines">
            {lines.map((l) => (
              <li className="cart-line" key={l.key} data-testid={`cart-line-${l.sku}`}>
                <Link to={`/product/${l.product.slug}`} aria-hidden="true" tabIndex={-1}><ProductImage product={l.product} decorative className="cart-line__img" /></Link>
                <div>
                  <h2 className="cart-line__name"><Link to={`/product/${l.product.slug}`}>{l.product.name}</Link></h2>
                  <p className="small muted" style={{ margin: 0 }}>{l.label}</p>
                  <Price price={l.price} mrp={l.mrp} size="sm" />
                  {l.product.stock === 0 && <p className="small" style={{ color: 'var(--danger)', margin: 0 }}>Out of stock</p>}
                </div>
                <div className="cart-line__controls">
                  <QuantityStepper value={l.qty} onChange={(n) => cart.update(l.key, n)} max={l.product.price === 0 ? 1 : Math.max(1, Math.min(l.stock, 20))} label={`Quantity for ${l.product.name}`} testId={`qty-${l.sku}`} size="sm" />
                  <span className="cart-line__total" data-testid={`line-total-${l.sku}`}>{l.lineTotal === 0 ? 'Free' : formatINR(l.lineTotal)}</span>
                  <span className="cart-line__actions">
                    <button type="button" className="link-btn" onClick={() => saveForLater(l)} data-testid={`save-for-later-${l.sku}`}>Save for later</button>
                    <button type="button" className="link-btn" onClick={() => cart.remove(l.key)} aria-label={`Remove ${l.product.name} from cart`} data-testid={`remove-${l.sku}`}>Remove</button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: '1rem' }}><button type="button" className="btn btn--ghost btn--sm" onClick={cart.clear} data-testid="cart-clear">Empty cart</button> <Link to="/shop" className="btn btn--ghost btn--sm">Continue shopping</Link></p>
          {savedSection}
        </div>

        <aside className="card cart-summary" aria-label="Order summary" data-testid="cart-summary">
          <h2 className="card__title">Order summary</h2>
          <div className="cart-promo">
            <h3 style={{ fontSize: '1rem' }}>Promo code</h3>
            {cart.promoCode && totals.promoCode ? (
              <div className="cart-promo__applied alert alert--success" data-testid="cart-promo-applied">
                <span><strong>{totals.promoCode}</strong> applied{PROMOS[totals.promoCode] ? `: ${PROMOS[totals.promoCode].title}` : ''}</span>
                <button type="button" className="link-btn" onClick={() => { cart.removeCode(); setMsg({ type: '', text: '' }); }} data-testid="cart-promo-remove">Remove</button>
              </div>
            ) : (
              <form onSubmit={apply} noValidate>
                <label htmlFor="cart-promo-input" className="sr-only">Promo code</label>
                <input id="cart-promo-input" type="text" value={code} onChange={(e) => { setCode(e.target.value); setMsg({ type: '', text: '' }); }} placeholder="Enter code" autoComplete="off" aria-describedby="cart-promo-msg" data-testid="cart-promo-input" />
                <button type="submit" className="btn btn--outline" data-testid="cart-promo-apply">Apply</button>
              </form>
            )}
            <div id="cart-promo-msg" role={msg.type === 'error' ? 'alert' : 'status'} data-testid="cart-promo-message">
              {msg.text && <p className={`small ${msg.type === 'error' ? 'field__error' : ''}`} style={{ margin: '.5rem 0 0' }}>{msg.text}</p>}
              {!msg.text && cart.promoError && <p className="small field__error" style={{ margin: '.5rem 0 0' }}>{cart.promoError}</p>}
            </div>
            <p className="small muted" style={{ margin: '.5rem 0 0' }}>One code per order. {!isLoggedIn && <><Link to="/account">Log in</Link> to use member codes.</>}</p>
          </div>
          <dl>
            <dt>Subtotal</dt><dd data-testid="cart-subtotal">{formatINR(totals.subtotal)}</dd>
            {totals.discount > 0 && (<><dt>Discount ({totals.promoCode})</dt><dd data-testid="cart-discount">-{formatINR(totals.discount)}</dd></>)}
            <dt>Delivery</dt><dd data-testid="cart-delivery">{totals.delivery === 0 ? 'Free' : formatINR(totals.delivery)}</dd>
          </dl>
          <div className="row row--between cart-summary__total"><span>Total</span><span data-testid="cart-total">{formatINR(totals.total)}</span></div>
          <p className="small muted" style={{ margin: 0 }}>Delivery is {formatINR(delivery.standardFee)} for standard, free on orders of {formatINR(delivery.freeThreshold)} or more. Express (2 hours) is {formatINR(delivery.expressFee)} in Pune and Mumbai, chosen at checkout.</p>
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => nav('/checkout')} data-testid="cart-checkout">Proceed to checkout</button>
        </aside>
      </div>
    </div>
  );
}

function SavedItem({ s, onMove, onDrop }) {
  const cart = useCart();
  const product = cart.lines.find((l) => l.sku === s.sku)?.product || null;
  const p = product || lookup(s.sku);
  if (!p) return null;
  return (
    <div className="cart-saved__item" data-testid={`saved-${s.sku}`}>
      <ProductImage product={p} decorative />
      <div className="grow"><Link to={`/product/${p.slug}`}>{p.name}</Link><div className="small muted">Qty {s.qty}</div></div>
      <button type="button" className="btn btn--outline btn--sm" onClick={onMove} data-testid={`saved-move-${s.sku}`}>Move to cart</button>
      <button type="button" className="link-btn" onClick={onDrop} aria-label={`Remove ${p.name} from saved items`}>Remove</button>
    </div>
  );
}
