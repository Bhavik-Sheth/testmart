import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard, Breadcrumbs } from '../components';
import { useCart, useAuth, useToast } from '../state';
import { usePageMeta, formatINR, getProductBySku } from '../lib';
import { weeklyDealSkus, flashDealSkus, membersOnlySkus, bundles, bundleTotals, couponCodes, weeklyDealsEnd, flashDealEnd } from '../data/deals.js';
import { PROMOS } from '../data/promos.js';
import '../styles/pages/Deals.css';

function Countdown({ end, label, testId }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(end).getTime() - now);
  const s = Math.floor(ms / 1000);
  const parts = [['d', Math.floor(s / 86400)], ['h', Math.floor((s % 86400) / 3600)], ['m', Math.floor((s % 3600) / 60)], ['s', s % 60]];
  return (
    <div className="deals-countdown" data-testid={testId} role="timer" aria-label={`${label}: ${parts.map(([u, v]) => `${v}${u}`).join(' ')} left`}>
      <span className="deals-countdown__label">{label}</span>
      {parts.map(([u, v]) => <span key={u} className="deals-countdown__cell"><strong>{String(v).padStart(2, '0')}</strong>{u}</span>)}
    </div>
  );
}

const pick = (skus) => skus.map(getProductBySku).filter(Boolean);

export default function Deals() {
  usePageMeta('Deals', 'Weekly deals, flash offers, bundle savings and coupon codes at Larder & Lane Market, plus members-only prices for Lane Club.');
  const cart = useCart();
  const { isLoggedIn } = useAuth();
  const { toast } = useToast();
  const weeklyEnd = useMemo(() => weeklyDealsEnd(), []);
  const flashEnd = useMemo(() => flashDealEnd(), []);
  const [copied, setCopied] = useState('');

  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard may be blocked */ }
    setCopied(code); toast(`Copied ${code}`, { type: 'success' });
    setTimeout(() => setCopied(''), 2000);
  };
  const addBundle = (b) => { let n = 0; bundleTotals(b).items.forEach((p) => { if (cart.add(p, 1).ok) n += 1; }); toast(`Added ${n} bundle items to your cart`, { type: 'success' }); };

  return (
    <div className="container page deals-page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Deals' }]} />
      <header className="page__head">
        <h1>Deals this week</h1>
        <p className="page__lead">Fresh savings across the store, refreshed every week. Prices shown already include the discount.</p>
        <Countdown end={weeklyEnd} label="Weekly deals end in" testId="deals-countdown-weekly" />
      </header>

      <section className="section" aria-labelledby="deals-weekly">
        <div className="section__head"><h2 id="deals-weekly">Weekly deals</h2></div>
        <div className="grid grid--products" data-testid="deals-weekly-grid">{pick(weeklyDealSkus).map((p) => <ProductCard key={p.sku} product={p} />)}</div>
      </section>

      <section className="section section--alt" aria-labelledby="deals-flash">
        <div className="container">
          <div className="section__head row row--between"><h2 id="deals-flash">Flash deals</h2><Countdown end={flashEnd} label="Ends in" testId="deals-countdown-flash" /></div>
          <div className="grid grid--products" data-testid="deals-flash-grid">{pick(flashDealSkus).map((p) => <ProductCard key={p.sku} product={p} />)}</div>
        </div>
      </section>

      <section className="section" aria-labelledby="deals-bundles">
        <div className="section__head"><h2 id="deals-bundles">Bundle offers</h2></div>
        <div className="grid grid--2">
          {bundles.map((b) => {
            const t = bundleTotals(b);
            return (
              <article key={b.id} className="card deals-bundle" data-testid={`bundle-${b.id}`}>
                <h3 className="card__title">{b.title}</h3>
                <p>{b.description}</p>
                <ul className="deals-bundle__list">
                  {t.items.map((p) => <li key={p.sku}><Link to={`/product/${p.slug}`}>{p.name}</Link> <span className="muted">{formatINR(p.price)}</span></li>)}
                </ul>
                <p className="deals-bundle__price"><strong>{formatINR(t.price)}</strong> <s className="muted">{formatINR(t.mrp)}</s> <span className="tag">Save {formatINR(t.saving)}</span></p>
                <button type="button" className="btn btn--primary" data-testid={`bundle-add-${b.id}`} onClick={() => addBundle(b)}>Add bundle to cart</button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="deals-coupons">
        <div className="container">
          <div className="section__head"><h2 id="deals-coupons">Coupon codes</h2><p className="muted">Apply a code in your cart. Only one code can be used per order.</p></div>
          <div className="grid grid--2">
            {[...couponCodes, PROMOS.EXPIRED20].map((c) => (
              <article key={c.code} className={`card deals-coupon${c.expired ? ' is-expired' : ''}`} data-testid={`coupon-${c.code}`}>
                <div className="row row--between">
                  <code className="deals-coupon__code">{c.code}</code>
                  {c.expired ? <span className="status-pill status-pill--bad">Expired</span> : c.membersOnly ? <span className="status-pill">Members only</span> : <span className="status-pill">Active</span>}
                </div>
                <h3 className="card__title">{c.title}</h3>
                <p>{c.description}</p>
                <button type="button" className="btn btn--outline btn--sm" disabled={c.expired} onClick={() => copy(c.code)} data-testid={`copy-${c.code}`}>
                  {c.expired ? 'No longer valid' : copied === c.code ? 'Copied!' : 'Copy code'}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="deals-members" data-testid="deals-members">
        <div className="section__head"><h2 id="deals-members">Members-only prices</h2></div>
        {isLoggedIn ? (
          <>
            <p className="muted">Welcome back, Lane Club member. Use <strong>MEMBERS15</strong> at the cart for an extra 15% off.</p>
            <div className="grid grid--products" data-testid="deals-members-grid">{pick(membersOnlySkus).map((p) => <ProductCard key={p.sku} product={p} />)}</div>
          </>
        ) : (
          <div className="panel deals-locked" data-testid="deals-members-locked">
            <h3 className="card__title">Members only</h3>
            <p>Log in to see Lane Club member picks and unlock the MEMBERS15 code. Joining is free.</p>
            <Link to="/account" className="btn btn--primary" data-testid="deals-login">Log in or join Lane Club</Link>
          </div>
        )}
      </section>
    </div>
  );
}
