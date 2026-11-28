import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '../styles/pages/TrackOrder.css';
import { Field } from '../components';
import { useOrders, useAuth } from '../state';
import { ORDER_FLOW, ORDER_STATUSES } from '../data/orders.js';
import { formatINR, formatDate, formatDateTime, usePageMeta } from '../lib';

export default function TrackOrder() {
  usePageMeta('Track your order', 'Look up your Larder & Lane Market order with your order id and email to see its delivery status and timeline.');
  const [params] = useSearchParams();
  const { findOrder } = useOrders();
  const { user } = useAuth();
  const [id, setId] = useState(params.get('id') || '');
  const [email, setEmail] = useState(params.get('email') || '');
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const resultRef = useRef(null);

  useEffect(() => { if (!email && user) setEmail(user.email); }, [user]); // eslint-disable-line

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!id.trim()) er.id = 'Enter your order id, for example LL-10021.';
    else if (!/^LL-\d{4,6}$/i.test(id.trim())) er.id = 'Order ids look like LL-10021.';
    if (!email.trim()) er.email = 'Enter the email used for the order.';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) er.email = 'Enter a valid email address.';
    setErrors(er); setNotFound(false);
    if (Object.keys(er).length) { setOrder(null); return; }
    const found = findOrder(id, email);
    setOrder(found); setNotFound(!found);
    setTimeout(() => resultRef.current?.focus(), 50);
  };

  // Deep link: /track-order?id=LL-10022&email=... looks the order up immediately.
  useEffect(() => {
    const qid = params.get('id'), qemail = params.get('email');
    if (qid && qemail) { const found = findOrder(qid, qemail); setOrder(found); setNotFound(!found); }
  }, [params]); // eslint-disable-line

  const flowIdx = order ? ORDER_FLOW.indexOf(order.status) : -1;
  const cancelled = order?.status === 'cancelled';
  const stepAt = (s) => order?.timeline.find((t) => t.status === s);

  return (
    <div className="container page track">
      <header className="page__head">
        <h1>Track your order</h1>
        <p className="page__lead">Enter your order id and the email you used at checkout.</p>
      </header>
      <form className="trk-form card" onSubmit={submit} noValidate data-testid="track-form">
        <Field label="Order id" name="orderId" value={id} onChange={(e) => setId(e.target.value)} error={errors.id} placeholder="LL-10021" autoComplete="off" required testId="track-order-id" />
        <Field label="Email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@example.com" autoComplete="email" required testId="track-email" />
        <button type="submit" className="btn btn--primary btn--lg" data-testid="track-submit">Track order</button>
      </form>

      {notFound && (
        <div className="alert alert--error" role="alert" style={{ marginTop: '1.5rem' }} data-testid="track-not-found">
          We could not find an order matching that id and email. Check both and try again, or <Link to="/contact">contact support</Link>.
        </div>
      )}

      {order && (
        <section className="trk-result" aria-labelledby="trk-h" ref={resultRef} tabIndex={-1} data-testid="track-result">
          <div className="trk-head">
            <div>
              <h2 id="trk-h" style={{ margin: 0 }}>Order {order.id}</h2>
              <p className="muted" style={{ margin: 0 }}>Placed {formatDateTime(order.placedAt)}</p>
            </div>
            <span className={`status-pill${cancelled ? ' status-pill--bad' : order.status === 'delivered' ? '' : ' status-pill--warn'}`} data-testid="order-status">{ORDER_STATUSES[order.status] || order.status}</span>
          </div>
          {order.note && <p className="alert alert--info" style={{ margin: 0 }}>{order.note}</p>}

          <div className="trk-grid">
            <div className="card">
              <h3 className="card__title">Status timeline</h3>
              {cancelled ? (
                <ol className="trk-timeline" data-testid="order-timeline">
                  {order.timeline.map((t, i) => (
                    <li key={i} className={`${t.status === 'cancelled' ? 'is-bad is-current' : ''}`}><span className="trk-dot" aria-hidden="true">{t.status === 'cancelled' ? '✕' : '✓'}</span><strong>{t.label}</strong><span className="small muted">{formatDateTime(t.at)}</span></li>
                  ))}
                </ol>
              ) : (
                <ol className="trk-timeline" data-testid="order-timeline">
                  {ORDER_FLOW.map((s, i) => {
                    const done = i <= flowIdx; const t = stepAt(s);
                    return (
                      <li key={s} className={`${done ? '' : 'is-pending'}${i === flowIdx ? ' is-current' : ''}`} aria-current={i === flowIdx ? 'step' : undefined}>
                        <span className="trk-dot" aria-hidden="true">{done ? '✓' : ''}</span>
                        <strong>{ORDER_STATUSES[s]}{!done && <span className="sr-only"> (pending)</span>}</strong>
                        {t && <span className="small muted">{formatDateTime(t.at)}</span>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <div className="card" style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <h3 className="card__title">Delivery</h3>
                <dl className="kv">
                  <dt>Slot</dt><dd>{order.deliveryMethod === 'express' ? 'Express, within 2 hours' : `${formatDate(order.slotDay)}, ${order.slot}`}</dd>
                  <dt>Address</dt><dd>{order.address.name}, {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city} {order.address.pincode}</dd>
                  <dt>Payment</dt><dd>{order.payment.method}</dd>
                </dl>
              </div>
              {cancelled && (
                <div className="alert alert--success" data-testid="refund-status">
                  <strong>Refund: completed.</strong> {formatINR(order.total)} was refunded to your Larder Wallet instantly.
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h3 className="card__title">Items</h3>
            <ul className="trk-items" data-testid="order-items">
              {order.items.map((i) => <li key={`${i.sku}${i.variantId || ''}`}><span>{i.name} × {i.qty}</span><span>{formatINR(i.price * i.qty)}</span></li>)}
            </ul>
            <hr />
            <dl className="kv">
              <dt>Subtotal</dt><dd>{formatINR(order.subtotal)}</dd>
              {order.discount > 0 && (<><dt>Discount{order.promo ? ` (${order.promo})` : ''}</dt><dd>-{formatINR(order.discount)}</dd></>)}
              <dt>Delivery</dt><dd>{order.deliveryFee === 0 ? 'Free' : formatINR(order.deliveryFee)}</dd>
              <dt>Total</dt><dd data-testid="order-total">{formatINR(order.total)}</dd>
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}
