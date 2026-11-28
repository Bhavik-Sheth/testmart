import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Accordion, Breadcrumbs, EmptyState } from '../components';
import { usePageMeta, faqJsonLd } from '../lib';
import { faqs, faqCategories } from '../data/faqs.js';
import { policies } from '../data/policies.js';
import '../styles/pages/Help.css';

const TOPICS = [['Delivery cost', 'delivery cost'], ['Returns', 'return'], ['Refunds', 'refund'], ['Promo codes', 'promo'], ['Lane Club points', 'points'], ['Support hours', 'support hours']];

export default function Help() {
  usePageMeta('Help Centre & FAQ', 'Answers to common questions about delivery, returns, refunds, payments, promo codes, Lane Club and stores at Larder & Lane Market.', faqJsonLd(faqs));
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return faqs.filter((f) => (cat === 'all' || f.category === cat) && (!t || `${f.question} ${f.answer}`.toLowerCase().includes(t)));
  }, [q, cat]);
  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Help' }]} />
      <header className="page__head"><h1>Help centre</h1><p className="page__lead">Search our frequently asked questions or browse by topic. Can't find it? <Link to="/contact">Contact us</Link>.</p></header>
      <div className="field help-search"><label className="field__label" htmlFor="faq-search">Search help articles</label>
        <input id="faq-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. refund, promo code, express" data-testid="faq-search" /></div>
      <div className="help-topics" aria-label="Popular topics"><span className="muted small">Popular topics:</span>
        {TOPICS.map(([l, v]) => <button key={l} type="button" className="chip" onClick={() => { setQ(v); setCat('all'); }} data-testid={`help-topic-${v.replace(/\s+/g, '-')}`}>{l}</button>)}</div>
      <div className="help-layout">
        <nav aria-label="FAQ categories" className="help-cats"><ul>
          <li><button type="button" className={`help-cat${cat === 'all' ? ' is-active' : ''}`} aria-pressed={cat === 'all'} onClick={() => setCat('all')} data-testid="faq-cat-all">All topics ({faqs.length})</button></li>
          {faqCategories.map((c) => <li key={c.id}><button type="button" className={`help-cat${cat === c.id ? ' is-active' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)} data-testid={`faq-cat-${c.id}`}>{c.name}</button></li>)}</ul></nav>
        <div>
          <p className="muted" role="status" data-testid="faq-count">{shown.length} {shown.length === 1 ? 'answer' : 'answers'}</p>
          {shown.length === 0 && <EmptyState icon="🔎" title="No answers found" message="Try different words, or contact our support team." actionLabel="Contact support" actionTo="/contact" testId="faq-empty" />}
          {faqCategories.filter((c) => shown.some((f) => f.category === c.id)).map((c) => (
            <section key={c.id} className="help-section" aria-labelledby={`faq-h-${c.id}`}>
              <h2 id={`faq-h-${c.id}`}>{c.name}</h2>
              <Accordion key={`${c.id}-${q}`} testId={`faq-${c.id}`} headingLevel={3} multiple items={shown.filter((f) => f.category === c.id).map((f) => ({ id: f.id, title: f.question, content: <p>{f.answer}</p> }))} />
            </section>))}
        </div>
      </div>
      <section className="section" aria-labelledby="help-pol"><h2 id="help-pol">Read our policies</h2>
        <ul className="help-policies">{policies.map((p) => <li key={p.slug}><Link to={`/policies/${p.slug}`}>{p.icon} {p.title}</Link></li>)}</ul></section>
    </div>
  );
}
