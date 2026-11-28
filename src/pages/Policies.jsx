import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs, EmptyState } from '../components';
import { usePageMeta, formatDate } from '../lib';
import { policies, getPolicy } from '../data/policies.js';
import '../styles/pages/Policies.css';

const DOCS = {
  shipping: [['shipping-and-delivery-policy.md', 'Markdown']],
  returns: [['returns-and-refunds-policy.pdf', 'PDF']],
  refunds: [['returns-and-refunds-policy.pdf', 'PDF']],
  privacy: [['privacy-policy.docx', 'Word']],
  terms: [['terms-of-service.txt', 'Text']],
  allergens: [['allergen-and-food-safety.pdf', 'PDF']],
  loyalty: [['lane-club-loyalty-programme.md', 'Markdown']],
};

function Sidebar({ current }) {
  return (
    <nav className="pol-side" aria-label="All policies"><h2 className="pol-side__h">All policies</h2>
      <ul>{policies.map((p) => <li key={p.slug}><Link to={`/policies/${p.slug}`} aria-current={p.slug === current ? 'page' : undefined} className={p.slug === current ? 'is-active' : ''} data-testid={`policy-link-${p.slug}`}>{p.icon} {p.title}</Link></li>)}</ul></nav>
  );
}

function Hub() {
  usePageMeta('Policies', 'Shipping, returns, refunds, privacy, terms, allergens, Lane Club loyalty and accessibility policies for Larder & Lane Market.');
  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Policies' }]} />
      <header className="page__head"><h1>Policies</h1><p className="page__lead">Everything you need to know about how we deliver, refund, protect your data and look after you.</p></header>
      <div className="grid grid--2" data-testid="policy-hub">
        {policies.map((p) => (
          <article key={p.slug} className="card" data-testid={`policy-card-${p.slug}`}>
            <h2 className="card__title"><Link to={`/policies/${p.slug}`}><span aria-hidden="true">{p.icon}</span> {p.title}</Link></h2>
            <p>{p.summary}</p><p className="muted small">Last updated {formatDate(p.updated)}</p></article>))}
      </div>
    </div>
  );
}

export default function Policies() {
  const { slug } = useParams();
  if (!slug) return <Hub />;
  return <Detail slug={slug} />;
}

function Detail({ slug }) {
  const p = getPolicy(slug);
  usePageMeta(p ? p.title : 'Policy not found', p ? `${p.summary} Last updated ${formatDate(p.updated)}.` : 'This policy could not be found.');
  if (!p) return <div className="container page"><EmptyState icon="📄" title="Policy not found" message="We couldn't find that policy." actionLabel="All policies" actionTo="/policies" testId="policy-missing" /></div>;
  const docs = DOCS[p.slug] || [];
  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Policies', to: '/policies' }, { label: p.title }]} />
      <div className="pol-layout">
        <div className="pol-no-print"><Sidebar current={p.slug} /></div>
        <article className="pol-article" data-testid="policy-article">
          <header className="page__head"><h1>{p.title}</h1>
            <p className="muted" data-testid="policy-updated">Last updated <time dateTime={p.updated}>{formatDate(p.updated)}</time></p>
            <p className="pol-no-print row" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => window.print()} data-testid="policy-print">Print this policy</button>
              {docs.map(([f, l]) => <a key={f} className="btn btn--ghost btn--sm" href={`/docs/${f}`} download data-testid={`policy-download-${f.split('.').pop()}`}>Download {l} ({f.split('.').pop().toUpperCase()})</a>)}</p></header>
          <nav className="panel pol-toc pol-no-print" aria-label="Table of contents"><h2 className="pol-toc__h">On this page</h2>
            <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>)}</ol></nav>
          <div className="prose">
            {p.sections.map((s) => (
              <section key={s.id} id={s.id} className="pol-section" aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`}>{s.heading}</h2>
                {s.paragraphs?.map((t, i) => <p key={i}>{t}</p>)}
                {s.list && <ul>{s.list.map((t, i) => <li key={i}>{t}</li>)}</ul>}
                {s.table && <div className="table-wrap"><table><thead><tr>{s.table.headers.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
              </section>))}
          </div>
          <p className="pol-no-print">Questions about this policy? <Link to="/contact">Contact support</Link> or visit the <Link to="/help">Help centre</Link>.</p>
        </article>
      </div>
    </div>
  );
}
