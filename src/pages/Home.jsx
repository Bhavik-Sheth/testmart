import { Link } from 'react-router-dom';
import '../styles/pages/Home.css';
import { Carousel, ProductCard, ProductImage, Rating, NewsletterForm } from '../components';
import { categories } from '../data/categories.js';
import { testimonials } from '../data/testimonials.js';
import { recipes } from '../data/recipes.js';
import { weeklyDealSkus } from '../data/deals.js';
import { delivery } from '../data/site.js';
import { getFeaturedProducts, getBestsellers, getNewProducts, getProductBySku, formatINR, discountPercent, usePageMeta } from '../lib';

const TRUST = [
  { icon: '🚚', title: `Free delivery over ${formatINR(delivery.freeThreshold)}`, text: `Standard delivery is ${formatINR(delivery.standardFee)} below that.` },
  { icon: '⚡', title: 'Express in 2 hours', text: `${formatINR(delivery.expressFee)}, in Pune and Mumbai.` },
  { icon: '🥬', title: 'Fresh guarantee', text: 'Report fresh items within 48 hours for a refund or replacement.' },
  { icon: '🔒', title: 'Secure payments', text: 'UPI, cards, net banking, Larder Wallet and COD up to ₹5,000.' },
];

export default function Home() {
  usePageMeta('Fresh groceries delivered from the farm lane', 'Larder & Lane Market is an online grocery and market store founded in Pune in 2016. Fresh produce, dairy, bakery, pantry and kitchenware delivered across five cities.');
  const featured = getFeaturedProducts(10);
  const best = getBestsellers(8);
  const fresh = getNewProducts(6);
  const deals = weeklyDealSkus.map(getProductBySku).filter(Boolean).slice(0, 4);
  const heroProducts = ['LL-PRO-001', 'LL-DAI-014', 'LL-BAK-003'].map(getProductBySku).filter(Boolean);

  return (
    <div className="container page home">
      <section className="hero home-hero" aria-labelledby="home-h1" data-testid="home-hero">
        <div>
          <p className="home-hero__eyebrow">Larder &amp; Lane Market · Since 2016</p>
          <h1 id="home-h1">Fresh from the farm lane to your larder.</h1>
          <p className="page__lead">Produce, dairy, bakery, pantry staples and kitchenware, delivered across Pune, Mumbai, Bengaluru, Hyderabad and Ahmedabad. Free delivery on orders of {formatINR(delivery.freeThreshold)} or more.</p>
          <div className="home-hero__cta">
            <Link className="btn btn--primary btn--lg" to="/shop" data-testid="hero-shop-now">Shop now</Link>
            <Link className="btn btn--outline btn--lg" to="/deals" data-testid="hero-deals">See this week&apos;s deals</Link>
          </div>
        </div>
        <div className="home-hero__art" aria-hidden="true">
          {heroProducts.map((p) => <ProductImage key={p.sku} product={p} decorative />)}
        </div>
      </section>

      <ul className="home-trust" aria-label="Why shop with us" data-testid="trust-badges">
        {TRUST.map((t) => (
          <li key={t.title}><span className="home-trust__icon" aria-hidden="true">{t.icon}</span><span><strong>{t.title}</strong><span className="small muted">{t.text}</span></span></li>
        ))}
      </ul>

      <section className="section" aria-labelledby="home-featured">
        <div className="section__head"><h2 id="home-featured">Featured this week</h2><Link to="/shop?sort=featured">View all products</Link></div>
        <Carousel label="Featured products" testId="featured-carousel">
          {featured.map((p) => <ProductCard key={p.sku} product={p} />)}
        </Carousel>
      </section>

      <section className="section" aria-labelledby="home-cats">
        <div className="section__head"><h2 id="home-cats">Shop by category</h2><Link to="/shop">Browse everything</Link></div>
        <ul className="home-cats" data-testid="category-grid">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link className="home-cat" to={`/shop/${c.slug}`} style={{ '--cat': c.color }} data-testid={`category-${c.slug}`}>
                <span className="home-cat__emoji" aria-hidden="true">{c.emoji}</span>
                <span className="home-cat__name">{c.name}</span>
                <span className="home-cat__tag">{c.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="home-season">
        <div className="home-season" data-testid="seasonal-banner">
          <div>
            <h2 id="home-season">Winter harvest is here</h2>
            <p>Sweet carrots, green peas, oranges and fresh jaggery are at their best right now. Order before 14:00 for same-day delivery.</p>
          </div>
          <Link className="btn btn--accent btn--lg" to="/shop/produce">Shop fresh produce</Link>
        </div>
      </section>

      <section className="section" aria-labelledby="home-best">
        <div className="section__head"><h2 id="home-best">Bestsellers</h2><Link to="/shop?tags=bestseller">More bestsellers</Link></div>
        <Carousel label="Bestselling products" testId="bestsellers-carousel">
          {best.map((p) => <ProductCard key={p.sku} product={p} />)}
        </Carousel>
      </section>

      <section className="section" aria-labelledby="home-teasers">
        <h2 className="sr-only" id="home-teasers">Deals and recipes</h2>
        <div className="home-teasers">
          <article className="card home-teaser" data-testid="deals-teaser">
            <h3>Deals of the week</h3>
            <p className="muted">Weekly picks with a real saving off MRP. Codes like FRESH10 and FREESHIP are on the deals page.</p>
            <ul>
              {deals.map((p) => (
                <li key={p.sku}><Link to={`/product/${p.slug}`}>{p.name}</Link><span className="nowrap">{formatINR(p.price)} {discountPercent(p) > 0 && <span className="tag">{discountPercent(p)}% off</span>}</span></li>
              ))}
            </ul>
            <Link className="btn btn--outline" to="/deals">All deals</Link>
          </article>
          <article className="card home-teaser" data-testid="recipes-teaser">
            <h3>Cook something good</h3>
            <p className="muted">Eight recipes with ingredients you can add to your cart or Market List in one click.</p>
            <ul>
              {recipes.slice(0, 4).map((r) => <li key={r.slug}><Link to={`/recipes/${r.slug}`}>{r.title}</Link></li>)}
            </ul>
            <Link className="btn btn--outline" to="/recipes">All recipes</Link>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="home-new">
        <div className="section__head"><h2 id="home-new">New on the shelf</h2><Link to="/shop?tags=new">See all new arrivals</Link></div>
        <div className="grid grid--products">{fresh.map((p) => <ProductCard key={p.sku} product={p} />)}</div>
      </section>

      <section className="section" aria-labelledby="home-quotes">
        <h2 id="home-quotes">What our customers say</h2>
        <ul className="home-quotes" data-testid="testimonials">
          {testimonials.slice(0, 6).map((t) => (
            <li key={t.id}>
              <figure className="card home-quote">
                <Rating value={t.rating} />
                <blockquote>“{t.text}”</blockquote>
                <figcaption>{t.name}, {t.city}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="home-nl">
        <div className="panel home-newsletter" data-testid="home-newsletter">
          <h2 id="home-nl">Seasonal offers, once a week</h2>
          <p className="muted">Join the newsletter for deals, new arrivals and recipes. Unsubscribe any time.</p>
          <NewsletterForm idPrefix="home" />
        </div>
      </section>
    </div>
  );
}
