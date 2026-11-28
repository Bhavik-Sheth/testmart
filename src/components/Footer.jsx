import { Link } from 'react-router-dom';
import { policies } from '../data/policies.js';
import { stores } from '../data/stores.js';
import { site, supportHours } from '../data/site.js';
import NewsletterForm from './NewsletterForm.jsx';

export default function Footer() {
  return (
    <footer className="site-footer" data-testid="site-footer">
      <div className="container site-footer__grid">
        <section aria-labelledby="ft-brand">
          <h2 id="ft-brand" className="site-footer__brand">Larder &amp; Lane Market</h2>
          <p>{site.tagline}</p>
          <p className="muted">Founded in {site.founded} in Pune, India.</p>
          <ul className="social" aria-label="Social media">{site.social.map((s) => <li key={s.name}><a href={s.href} aria-label={s.name}>{s.name}</a></li>)}</ul>
        </section>
        <nav aria-labelledby="ft-policies">
          <h2 id="ft-policies" className="site-footer__h">Policies</h2>
          <ul>
            {policies.map((p) => <li key={p.slug}><Link to={`/policies/${p.slug}`}>{p.title.replace(' Programme', '')}</Link></li>)}
          </ul>
        </nav>
        <nav aria-labelledby="ft-help">
          <h2 id="ft-help" className="site-footer__h">Help</h2>
          <ul>
            <li><Link to="/help">Help centre &amp; FAQ</Link></li>
            <li><Link to="/contact">Contact us</Link></li>
            <li><Link to="/track-order">Track your order</Link></li>
            <li><Link to="/stores">Our stores ({stores.length})</Link></li>
            <li><Link to="/policies">All policies</Link></li>
            <li><Link to="/lab" data-testid="footer-lab-link">Spark Test Lab</Link></li>
          </ul>
        </nav>
        <section aria-labelledby="ft-contact">
          <h2 id="ft-contact" className="site-footer__h">Contact</h2>
          <address>
            <a href={`mailto:${site.email}`}>{site.email}</a><br />
            <a href={site.phoneHref}>{site.phone}</a><br />
            WhatsApp {site.whatsapp}
          </address>
          <p className="muted">Support: {supportHours.label}</p>
        </section>
        <section aria-labelledby="ft-news" className="site-footer__news">
          <h2 id="ft-news" className="site-footer__h">Seasonal offers, in your inbox</h2>
          <NewsletterForm idPrefix="footer" compact />
        </section>
      </div>
      <div className="site-footer__bar container">
        <p>© {new Date().getFullYear()} Larder &amp; Lane Market. A fictional store built to test website AI assistants.</p>
      </div>
    </footer>
  );
}
