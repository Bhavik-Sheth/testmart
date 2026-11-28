import { useState } from 'react';
import { Breadcrumbs, Field } from '../components';
import { useToast } from '../state';
import { usePageMeta } from '../lib';
import { site, isSupportOpen } from '../data/site.js';
import '../styles/pages/Contact.css';

const TOPICS = ['Order status', 'Delivery issue', 'Returns & refunds', 'Payment problem', 'Product question', 'Lane Club points', 'Feedback', 'Other'];
const MAX_BYTES = 2 * 1024 * 1024;
const OK_TYPES = ['image/png', 'image/jpeg', 'application/pdf'];
const ticketNo = () => `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
const today = () => new Date().toISOString().slice(0, 10);

export default function Contact() {
  usePageMeta('Contact & Support', 'Contact Larder & Lane Market support by form, email, phone or WhatsApp, or request a callback. Support hours Mon-Sat 8:00-21:00 IST, Sun 9:00-18:00 IST.');
  const { announce } = useToast();
  const open = isSupportOpen();
  const [f, setF] = useState({ name: '', email: '', topic: '', orderId: '', contact: 'email', date: '', message: '', consent: false });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [ticket, setTicket] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const onFile = (e) => {
    const x = e.target.files?.[0];
    if (!x) { setFile(null); setErrors((er) => ({ ...er, file: undefined })); return; }
    let err;
    if (!OK_TYPES.includes(x.type)) err = 'Only PNG, JPG or PDF files are accepted.';
    else if (x.size > MAX_BYTES) err = 'File is too large. The maximum size is 2 MB.';
    setErrors((er) => ({ ...er, file: err }));
    setFile(err ? null : x);
    if (err) e.target.value = '';
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = 'Enter a valid email address.';
    if (!f.topic) er.topic = 'Please choose a topic.';
    if (f.orderId && !/^LL-\d{5}$/i.test(f.orderId.trim())) er.orderId = 'Order ids look like LL-10021.';
    if (f.message.trim().length < 10) er.message = 'Please write at least 10 characters.';
    if (!f.consent) er.consent = 'We need your consent to contact you about this request.';
    if (errors.file) er.file = errors.file;
    setErrors(er);
    if (Object.keys(er).length) return;
    const t = ticketNo(); setTicket(t); announce(`Your request was sent. Ticket number ${t}.`);
  };

  const [cb, setCb] = useState({ phone: '', slot: 'morning' });
  const [cbErr, setCbErr] = useState('');
  const [cbDone, setCbDone] = useState('');
  const submitCb = (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(cb.phone.replace(/\s|-/g, ''))) { setCbErr('Enter a valid 10-digit mobile number.'); return; }
    setCbErr(''); setCbDone(`Callback requested for the ${cb.slot} window. We will call ${cb.phone}.`); announce('Callback requested.');
  };

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />
      <header className="page__head"><h1>Contact &amp; support</h1>
        <p className="page__lead">We are happy to help with orders, deliveries, returns and anything else.</p>
        <p><span className={`status-pill${open ? '' : ' status-pill--warn'}`} data-testid="support-status">{open ? "We're open now" : "We're closed now"}</span>{' '}
          <span className="muted">Mon-Sat 8:00-21:00 IST, Sun 9:00-18:00 IST. Live chat is staffed in the same hours.</span></p></header>
      <div className="contact-layout">
        <section aria-labelledby="c-form">
          <h2 id="c-form">Send us a message</h2>
          {ticket ? (
            <div className="alert alert--success" role="status" data-testid="contact-success">
              <h3>Thanks, we got your message.</h3>
              <p>Your ticket number is <strong data-testid="ticket-number">{ticket}</strong>. A reply will be sent to {f.email} by {f.contact === 'phone' ? 'phone' : f.contact === 'whatsapp' ? 'WhatsApp' : 'email'}.</p>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => { setTicket(''); setF({ name: '', email: '', topic: '', orderId: '', contact: 'email', date: '', message: '', consent: false }); setFile(null); }}>Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="stack" data-testid="contact-form" aria-label="Contact form">
              <Field label="Your name" name="name" value={f.name} onChange={set('name')} error={errors.name} required autoComplete="name" />
              <Field label="Email" name="email" type="email" value={f.email} onChange={set('email')} error={errors.email} required autoComplete="email" />
              <Field as="select" label="Topic" name="topic" value={f.topic} onChange={set('topic')} error={errors.topic} required>
                <option value="">Select a topic</option>{TOPICS.map((t) => <option key={t}>{t}</option>)}</Field>
              <Field label="Order id (optional)" name="orderId" value={f.orderId} onChange={set('orderId')} error={errors.orderId} help="For example LL-10021" placeholder="LL-10021" />
              <fieldset className="contact-radios"><legend className="field__label">Preferred contact method</legend>
                {[['email', 'Email'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp']].map(([v, l]) => (
                  <label key={v} className="check"><input type="radio" name="contact" value={v} checked={f.contact === v} onChange={set('contact')} data-testid={`contact-method-${v}`} /> {l}</label>))}</fieldset>
              <Field label="Preferred date for a response" name="date" type="date" min={today()} value={f.date} onChange={set('date')} />
              <div className="field"><label className="field__label" htmlFor="contact-file">Attachment (PNG, JPG or PDF, max 2 MB)</label>
                <input id="contact-file" type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={onFile} data-testid="field-file" aria-describedby="contact-file-err" />
                {file && <p className="field__help">Selected: {file.name}</p>}
                {errors.file && <p className="field__error" id="contact-file-err" role="alert">{errors.file}</p>}</div>
              <Field as="textarea" label="Message" name="message" rows={5} maxLength={500} value={f.message} onChange={set('message')} error={errors.message} required help={`${f.message.length}/500 characters`} />
              <div className="field"><label className="check"><input type="checkbox" checked={f.consent} onChange={set('consent')} data-testid="contact-consent" aria-invalid={errors.consent ? 'true' : undefined} /> I agree to be contacted about this request.</label>
                {errors.consent && <p className="field__error" role="alert">{errors.consent}</p>}</div>
              <button type="submit" className="btn btn--primary" data-testid="contact-submit">Submit request</button>
            </form>
          )}
        </section>
        <aside className="stack" aria-label="Other ways to reach us">
          <section className="panel"><h2>Reach us directly</h2>
            <dl className="kv"><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>
              <dt>Phone</dt><dd><a href={site.phoneHref}>{site.phone}</a></dd>
              <dt>WhatsApp</dt><dd><a href={site.whatsappHref}>{site.whatsapp}</a></dd>
              <dt>Hours</dt><dd>Mon-Sat 8:00-21:00 IST<br />Sun 9:00-18:00 IST</dd></dl></section>
          <section className="panel" aria-labelledby="cb-h"><h2 id="cb-h">Request a callback</h2>
            {cbDone ? <p className="alert alert--success" role="status" data-testid="callback-success">{cbDone}</p> : (
              <form onSubmit={submitCb} noValidate className="stack-sm" data-testid="callback-form">
                <Field label="Mobile number" name="cbphone" type="tel" value={cb.phone} onChange={(e) => setCb({ ...cb, phone: e.target.value })} error={cbErr} testId="callback-phone" required />
                <Field as="select" label="Best time" name="cbslot" value={cb.slot} onChange={(e) => setCb({ ...cb, slot: e.target.value })}>
                  <option value="morning">Morning (8:00-12:00)</option><option value="afternoon">Afternoon (12:00-16:00)</option><option value="evening">Evening (16:00-20:00)</option></Field>
                <button className="btn btn--outline" type="submit" data-testid="callback-submit">Call me back</button></form>)}</section>
        </aside>
      </div>
    </div>
  );
}
