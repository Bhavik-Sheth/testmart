import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KEYS, load, save } from '../lib/storage.js';
import Modal from './Modal.jsx';

// Shown on first visit. Stored in localStorage under "ll.cookies" = { decided, necessary, analytics, marketing }.
export default function CookieBanner() {
  const [consent, setConsent] = useState(() => load(KEYS.cookies, null));
  const [prefs, setPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  if (consent?.decided) return null;
  const decide = (a, m) => { const c = { decided: true, necessary: true, analytics: a, marketing: m, at: new Date().toISOString() }; save(KEYS.cookies, c); setConsent(c); setPrefs(false); };
  return (
    <>
      <div className="cookie-banner" role="region" aria-label="Cookie consent" data-testid="cookie-banner">
        <p className="cookie-banner__text">We use cookies to keep your cart working and to improve the store. Read our <Link to="/policies/privacy">Privacy Policy</Link>.</p>
        <div className="cookie-banner__actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => decide(true, true)} data-testid="cookie-accept">Accept all</button>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => decide(false, false)} data-testid="cookie-reject">Reject non-essential</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPrefs(true)} data-testid="cookie-preferences">Preferences</button>
        </div>
      </div>
      <Modal open={prefs} onClose={() => setPrefs(false)} title="Cookie preferences" testId="cookie-modal"
        footer={<><button type="button" className="btn btn--outline" onClick={() => setPrefs(false)}>Cancel</button><button type="button" className="btn btn--primary" data-testid="cookie-save" onClick={() => decide(analytics, marketing)}>Save preferences</button></>}>
        <div className="stack">
          <label className="check"><input type="checkbox" checked disabled /> <span><strong>Necessary</strong><br />Required for the cart, login and security. Always on.</span></label>
          <label className="check"><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} data-testid="cookie-analytics" /> <span><strong>Analytics</strong><br />Helps us understand which pages are useful.</span></label>
          <label className="check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} data-testid="cookie-marketing" /> <span><strong>Marketing</strong><br />Personalised offers and reminders.</span></label>
        </div>
      </Modal>
    </>
  );
}
