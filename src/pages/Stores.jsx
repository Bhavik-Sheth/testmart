import { useMemo, useState } from 'react';
import { Breadcrumbs, EmptyState } from '../components';
import { usePageMeta } from '../lib';
import { stores, SERVICES, isStoreOpen, storeServiceLabel } from '../data/stores.js';
import '../styles/pages/Stores.css';

// Schematic pin positions (not geographic coordinates).
const PINS = { 'st-pune-koregaon': [200, 190], 'st-pune-baner': [170, 170], 'st-mumbai-bandra': [90, 110], 'st-mumbai-powai': [120, 90], 'st-blr-indiranagar': [250, 300], 'st-hyd-jubilee': [320, 210] };

export default function Stores() {
  usePageMeta('Store Locator', 'Find a Larder & Lane Market store in Pune, Mumbai, Bengaluru or Hyderabad. See opening hours, services, click and collect and pharmacy.');
  const [q, setQ] = useState('');
  const [svc, setSvc] = useState([]);
  const [sel, setSel] = useState(null);
  const now = new Date();
  const list = useMemo(() => stores.filter((s) => svc.every((x) => s.services.includes(x))
    && (!q.trim() || `${s.city} ${s.pincode} ${s.name} ${s.address}`.toLowerCase().includes(q.trim().toLowerCase()))), [q, svc]);
  const toggle = (id) => setSvc((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Stores' }]} />
      <header className="page__head"><h1>Our stores</h1><p className="page__lead">Six stores across four cities. Most are open daily 7:00-23:00, and Mumbai Powai never closes.</p></header>
      <div className="stores-controls panel">
        <div className="field"><label className="field__label" htmlFor="store-q">Search by city or pincode</label>
          <input id="store-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Pune or 400076" data-testid="store-search" /></div>
        <fieldset className="stores-svc"><legend className="field__label">Filter by service</legend>
          <div className="row" style={{ flexWrap: 'wrap' }}>{SERVICES.map((s) => (
            <button key={s.id} type="button" className={`chip${svc.includes(s.id) ? ' is-active' : ''}`} aria-pressed={svc.includes(s.id)} onClick={() => toggle(s.id)} data-testid={`store-filter-${s.id}`}>{s.label}</button>))}</div></fieldset>
      </div>
      <div className="stores-layout">
        <div>
          <p className="muted" role="status" data-testid="store-count">{list.length} of {stores.length} stores</p>
          {list.length === 0 ? <EmptyState icon="📍" title="No stores found" message="Try another city or pincode, or clear the service filters." actionLabel="Clear filters" onAction={() => { setQ(''); setSvc([]); }} testId="stores-empty" /> : (
            <ul className="stores-list" data-testid="store-list">
              {list.map((s) => { const open = isStoreOpen(s, now); return (
                <li key={s.id} className={`card stores-card${sel === s.id ? ' is-selected' : ''}`} data-testid={`store-${s.slug}`}>
                  <div className="row row--between"><h2 className="card__title">{s.name}</h2>
                    <span className={`status-pill${open ? '' : ' status-pill--bad'}`} data-testid={`store-open-${s.slug}`}>{open ? 'Open now' : 'Closed now'}</span></div>
                  <p>{s.address} - {s.pincode}</p>
                  <p><strong>Hours:</strong> {s.hoursLabel}</p>
                  <p className="row" style={{ flexWrap: 'wrap', gap: '.35rem' }}>{s.services.map((x) => <span key={x} className="tag">{storeServiceLabel(x)}</span>)}</p>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSel(s.id)} aria-pressed={sel === s.id}>Show on map</button>
                </li>); })}
            </ul>)}
        </div>
        <figure className="stores-map" aria-label="Schematic store map">
          <svg viewBox="0 0 400 380" role="img" aria-labelledby="map-t" className="stores-map__svg">
            <title id="map-t">Schematic map of store locations (not to scale)</title>
            <rect width="400" height="380" rx="12" className="stores-map__bg" />
            <path d="M20 60 C120 40 200 120 380 70 M30 340 C150 260 250 330 380 280 M60 20 C90 150 70 250 120 360" className="stores-map__road" fill="none" />
            {list.map((s) => { const [x, y] = PINS[s.id]; return (
              <g key={s.id} className={sel === s.id ? 'is-selected' : ''} transform={`translate(${x},${y})`}>
                <circle r={sel === s.id ? 11 : 8} className="stores-map__pin" /><text y="-14" textAnchor="middle" className="stores-map__label">{s.shortName}</text></g>); })}
          </svg>
          <figcaption className="muted small">Illustrative layout only. Use the address for directions.</figcaption>
        </figure>
      </div>
    </div>
  );
}
