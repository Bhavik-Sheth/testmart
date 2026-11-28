import { useState } from 'react';
import { KEYS, save } from '../lib/storage.js';
import { useToast } from './Toast.jsx';

// <NewsletterForm idPrefix="home" />  Stores the email locally. testids: newsletter-email, newsletter-submit
export default function NewsletterForm({ idPrefix = 'nl', compact = false }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const { announce } = useToast();
  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Please enter a valid email address.'); return; }
    setError(''); save(KEYS.newsletter, email.trim()); setDone(true); announce('Thanks for subscribing to the newsletter.');
  };
  if (done) return <p className="newsletter__done" role="status" data-testid="newsletter-success">Thanks! You are subscribed. Look out for seasonal offers in your inbox.</p>;
  return (
    <form className={`newsletter${compact ? ' newsletter--compact' : ''}`} onSubmit={submit} noValidate data-testid="newsletter-form">
      <label htmlFor={`${idPrefix}-newsletter-email`} className="sr-only">Email address for newsletter</label>
      <input id={`${idPrefix}-newsletter-email`} className="field__control" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
        aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${idPrefix}-newsletter-err` : undefined} data-testid="newsletter-email" autoComplete="email" />
      <button type="submit" className="btn btn--primary" data-testid="newsletter-submit">Subscribe</button>
      {error && <p className="field__error" id={`${idPrefix}-newsletter-err`} role="alert">{error}</p>}
    </form>
  );
}
