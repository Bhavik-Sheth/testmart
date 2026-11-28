import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages/Checkout.css';
import { EmptyState, Field } from '../components';
import { useCart, useAuth, useOrders, useToast } from '../state';
import { delivery, DELIVERY_SLOTS, paymentMethods } from '../data/site.js';
import { formatINR, isServiceablePincode, availableSlots, canSameDay, pointsEarned, formatDate, usePageMeta } from '../lib';

const STEPS = ['Address', 'Delivery slot', 'Payment'];
const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Bank of Baroda', 'Punjab National Bank'];
const STATES = ['Maharashtra', 'Karnataka', 'Telangana', 'Gujarat'];

const emptyAddr = { name: '', phone: '', email: '', line1: '', line2: '', city: '', state: 'Maharashtra', pincode: '' };
const emptyPay = { method: 'upi', upi: '', cardNumber: '', cardName: '', expiry: '', cvv: '', bank: '' };

const luhn = (num) => { let sum = 0; let alt = false; for (let i = num.length - 1; i >= 0; i--) { let d = Number(num[i]); if (alt) { d *= 2; if (d > 9) d -= 9; } sum += d; alt = !alt; } return sum % 10 === 0; };
const cardBrand = (n) => (/^4/.test(n) ? 'Visa' : /^3[47]/.test(n) ? 'Amex' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^(60|65|81|82|508)/.test(n) ? 'RuPay' : 'Card');
const isoDay = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayLabel = (o) => (o === 0 ? 'Today' : o === 1 ? 'Tomorrow' : formatDate(isoDay(o), { weekday: 'short', day: 'numeric', month: 'short' }));

export default function Checkout() {
  usePageMeta('Checkout', 'Check out securely at Larder & Lane Market: enter your address, pick a delivery slot and choose how to pay.');
  const cart = useCart();
  const { user, isLoggedIn, addPoints, adjustWallet } = useAuth();
  const { placeOrder } = useOrders();
  const { announce } = useToast();
  const headingRef = useRef(null);

  const [step, setStep] = useState(1);
  const [addr, setAddr] = useState({ ...emptyAddr, email: user?.email || '' });
  const [savedId, setSavedId] = useState('');
  const [errors, setErrors] = useState({});
  const [pinInfo, setPinInfo] = useState(null);
  const [method, setMethod] = useState('standard');
  const [dayOffset, setDayOffset] = useState(1);
  const [slotId, setSlotId] = useState('');
  const [pay, setPay] = useState(emptyPay);
  const [placed, setPlaced] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { lines, totals } = cart;
  const set = (k) => (e) => { setAddr((a) => ({ ...a, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: '' })); };
  const setP = (k) => (e) => { setPay((a) => ({ ...a, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: '' })); };

  useEffect(() => { if (user && !addr.email) setAddr((a) => ({ ...a, email: user.email })); }, [user]); // eslint-disable-line
  useEffect(() => { cart.setDeliveryMethod(method); }, [method]); // eslint-disable-line
  useEffect(() => () => cart.setDeliveryMethod('standard'), []); // eslint-disable-line
  useEffect(() => { headingRef.current?.focus(); }, [step]);

  const info = useMemo(() => (addr.pincode.length === 6 ? isServiceablePincode(addr.pincode) : null), [addr.pincode]);
  useEffect(() => { setPinInfo(info); }, [info]);
  useEffect(() => { if (info && !info.express && method === 'express') setMethod('standard'); }, [info]); // eslint-disable-line

  const pickSaved = (id) => {
    setSavedId(id);
    if (!id) return;
    const a = user.addresses.find((x) => x.id === id);
    if (a) { setAddr({ name: a.name, phone: a.phone, email: user.email, line1: a.line1, line2: a.line2 || '', city: a.city, state: a.state, pincode: a.pincode }); setErrors({}); }
  };

  const validateAddress = () => {
    const e = {};
    if (addr.name.trim().length < 2) e.name = 'Enter the recipient name.';
    if (!/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(addr.phone.trim())) e.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!/^\S+@\S+\.\S+$/.test(addr.email.trim())) e.email = 'Enter a valid email address.';
    if (addr.line1.trim().length < 5) e.line1 = 'Enter your flat, house or street address.';
    if (!addr.city.trim()) e.city = 'Enter your city.';
    if (!addr.state) e.state = 'Select your state.';
    if (!/^\d{6}$/.test(addr.pincode.trim())) e.pincode = 'Enter a 6-digit pincode.';
    else { const r = isServiceablePincode(addr.pincode); if (!r.serviceable) e.pincode = 'Sorry, this pincode is not serviceable. We deliver to Pune, Mumbai, Bengaluru, Hyderabad and Ahmedabad.'; }
    return e;
  };

  const slots = useMemo(() => availableSlots(dayOffset), [dayOffset]);
  const sameDayOk = canSameDay();
  useEffect(() => { if (!sameDayOk && dayOffset === 0) setDayOffset(1); }, [sameDayOk, dayOffset]);
  useEffect(() => { if (slotId && !slots.some((s) => s.id === slotId)) setSlotId(''); }, [slots, slotId]);

  const validateSlot = () => {
    const e = {};
    if (method === 'standard' && !slotId) e.slot = 'Choose a delivery slot.';
    if (method === 'express' && !(info?.express)) e.method = 'Express delivery is available only in Pune and Mumbai.';
    return e;
  };

  const codAllowed = totals.total <= delivery.codMaxOrder;
  useEffect(() => { if (!codAllowed && pay.method === 'cod') setPay((p) => ({ ...p, method: 'upi' })); }, [codAllowed, pay.method]);

  const validatePay = () => {
    const e = {};
    if (pay.method === 'upi' && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(pay.upi.trim())) e.upi = 'Enter a valid UPI ID, for example name@okbank.';
    if (pay.method === 'card') {
      const n = pay.cardNumber.replace(/\s/g, '');
      const brand = cardBrand(n);
      if (!/^\d{15,16}$/.test(n) || (brand === 'Amex' ? n.length !== 15 : n.length !== 16)) e.cardNumber = 'Enter a valid card number.';
      else if (!luhn(n)) e.cardNumber = 'This card number looks invalid. Check the digits.';
      if (pay.cardName.trim().length < 2) e.cardName = 'Enter the name on the card.';
      const m = pay.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
      if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) e.expiry = 'Enter expiry as MM/YY.';
      else { const now = new Date(); const y = 2000 + Number(m[2]); if (y < now.getFullYear() || (y === now.getFullYear() && Number(m[1]) < now.getMonth() + 1)) e.expiry = 'This card has expired.'; }
      if (!(brand === 'Amex' ? /^\d{4}$/ : /^\d{3}$/).test(pay.cvv)) e.cvv = brand === 'Amex' ? 'Enter the 4-digit CVV.' : 'Enter the 3-digit CVV.';
    }
    if (pay.method === 'netbanking' && !pay.bank) e.bank = 'Select your bank.';
    if (pay.method === 'wallet') {
      if (!isLoggedIn) e.wallet = 'Log in to pay with Larder Wallet.';
      else if (user.walletBalance < totals.total) e.wallet = `Your wallet balance is ${formatINR(user.walletBalance)}, which is not enough for this order. Choose another method.`;
    }
    if (pay.method === 'cod' && !codAllowed) e.cod = `Cash on delivery is available only on orders up to ${formatINR(delivery.codMaxOrder)}.`;
    return e;
  };

  const next = () => {
    const e = step === 1 ? validateAddress() : validateSlot();
    setErrors(e);
    if (Object.keys(e).length) { announce('Please fix the highlighted errors.'); document.querySelector('[aria-invalid="true"]')?.focus(); return; }
    setStep(step + 1);
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validatePay();
    setErrors(e);
    if (Object.keys(e).length) { announce('Please fix the highlighted errors.'); return; }
    setSubmitting(true);
    const slot = DELIVERY_SLOTS.find((s) => s.id === slotId);
    const payLabel = paymentMethods.find((m) => m.id === pay.method)?.label || pay.method;
    const detail = pay.method === 'upi' ? pay.upi.trim() : pay.method === 'card' ? `${cardBrand(pay.cardNumber.replace(/\s/g, ''))} ending ${pay.cardNumber.replace(/\s/g, '').slice(-4)}` : pay.method === 'netbanking' ? pay.bank : pay.method === 'wallet' ? 'Larder Wallet balance' : 'Pay on delivery';
    const order = placeOrder({
      email: addr.email.trim(),
      items: lines.map((l) => ({ sku: l.sku, variantId: l.variantId, name: l.product.name, price: l.price, qty: l.qty, unit: l.label })),
      subtotal: totals.subtotal, discount: totals.discount, promo: totals.promoCode, deliveryFee: totals.delivery, total: totals.total,
      address: { name: addr.name.trim(), phone: addr.phone.trim(), line1: addr.line1.trim(), line2: addr.line2.trim(), city: addr.city.trim(), state: addr.state, pincode: addr.pincode.trim() },
      slot: method === 'express' ? 'Within 2 hours' : slot.label, slotDay: method === 'express' ? isoDay(0) : isoDay(dayOffset),
      payment: { method: payLabel, detail }, deliveryMethod: method,
      note: method === 'express' ? 'Express delivery within 2 hours.' : '',
    });
    if (isLoggedIn) {
      if (pay.method === 'wallet') adjustWallet(-totals.total);
      addPoints(pointsEarned(totals.total));
    }
    setPlaced({ order, points: isLoggedIn ? pointsEarned(totals.total) : 0 });
    cart.clear();
    announce(`Order ${order.id} placed.`);
    setSubmitting(false);
    window.scrollTo({ top: 0 });
  };

  if (placed) return <Confirmation order={placed.order} points={placed.points} />;

  if (lines.length === 0) {
    return (
      <div className="container page">
        <h1>Checkout</h1>
        <EmptyState icon="🛒" title="Your cart is empty" message="Add something to your cart before checking out." actionLabel="Start shopping" actionTo="/shop" testId="checkout-empty" />
      </div>
    );
  }

  const fieldErr = errors;
  return (
    <div className="container page checkout">
      <h1>Checkout</h1>
      <ol className="co-steps" aria-label="Checkout progress" data-testid="checkout-steps">
        {STEPS.map((s, i) => <li key={s} className={step === i + 1 ? 'is-current' : step > i + 1 ? 'is-done' : ''} aria-current={step === i + 1 ? 'step' : undefined} data-testid={`checkout-step-${i + 1}`}>{s}</li>)}
      </ol>
      <div className="layout-2col layout-2col--right">
        <form className="co-form" onSubmit={submit} noValidate data-testid="checkout-form">
          {step === 1 && (
            <section className="card co-card" aria-labelledby="co-h1" data-testid="checkout-address">
              <h2 id="co-h1" tabIndex={-1} ref={headingRef}>Delivery address</h2>
              {isLoggedIn && user.addresses.length > 0 && (
                <fieldset className="co-saved" data-testid="saved-addresses">
                  <legend>Use a saved address</legend>
                  {user.addresses.map((a) => (
                    <label className="co-option" key={a.id}>
                      <input type="radio" name="saved" checked={savedId === a.id} onChange={() => pickSaved(a.id)} data-testid={`saved-address-${a.id}`} />
                      <span><span className="co-option__title">{a.label}{a.isDefault ? ' (default)' : ''}</span><span className="small muted">{a.line1}, {a.line2 ? `${a.line2}, ` : ''}{a.city} {a.pincode}</span></span>
                    </label>
                  ))}
                  <label className="co-option"><input type="radio" name="saved" checked={savedId === ''} onChange={() => { setSavedId(''); setAddr({ ...emptyAddr, email: user.email }); }} /><span className="co-option__title">Enter a new address</span></label>
                </fieldset>
              )}
              {!isLoggedIn && <p className="small muted" style={{ margin: 0 }}>Checking out as a guest. <Link to="/account">Log in</Link> to use saved addresses and earn Lane Club points.</p>}
              <div className="co-grid">
                <Field label="Full name" name="name" value={addr.name} onChange={set('name')} error={fieldErr.name} required autoComplete="name" testId="checkout-name" />
                <Field label="Mobile number" name="phone" type="tel" value={addr.phone} onChange={set('phone')} error={fieldErr.phone} required autoComplete="tel" testId="checkout-phone" />
                <Field label="Email" name="email" type="email" value={addr.email} onChange={set('email')} error={fieldErr.email} required autoComplete="email" help="Used to track your order." testId="checkout-email" />
              </div>
              <Field label="Address line 1" name="line1" value={addr.line1} onChange={set('line1')} error={fieldErr.line1} required autoComplete="address-line1" testId="checkout-line1" />
              <Field label="Address line 2 (landmark, area)" name="line2" value={addr.line2} onChange={set('line2')} autoComplete="address-line2" testId="checkout-line2" />
              <div className="co-grid">
                <Field label="City" name="city" value={addr.city} onChange={set('city')} error={fieldErr.city} required autoComplete="address-level2" testId="checkout-city" />
                <Field label="State" as="select" name="state" value={addr.state} onChange={set('state')} error={fieldErr.state} required testId="checkout-state">
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </Field>
                <div>
                  <Field label="Pincode" name="pincode" inputMode="numeric" maxLength={6} value={addr.pincode} onChange={(e) => { setAddr((a) => ({ ...a, pincode: e.target.value.replace(/\D/g, '') })); setErrors((x) => ({ ...x, pincode: '' })); }} error={fieldErr.pincode} required autoComplete="postal-code" testId="checkout-pincode" />
                  {pinInfo && !fieldErr.pincode && (
                    <p role="status" className={`small ${pinInfo.serviceable ? '' : 'field__error'}`} data-testid="pincode-status" style={{ margin: '.35rem 0 0' }}>
                      {pinInfo.serviceable ? `Great, we deliver to ${pinInfo.city}${pinInfo.express ? ' (express available)' : ''}.` : 'Sorry, this pincode is not serviceable.'}
                    </p>
                  )}
                </div>
              </div>
              <div className="co-nav"><Link className="btn btn--ghost" to="/cart">Back to cart</Link><button type="button" className="btn btn--primary btn--lg" onClick={next} data-testid="checkout-next-1">Continue to delivery</button></div>
            </section>
          )}

          {step === 2 && (
            <section className="card co-card" aria-labelledby="co-h2" data-testid="checkout-slot">
              <h2 id="co-h2" tabIndex={-1} ref={headingRef}>Delivery method and slot</h2>
              {fieldErr.method && <p className="alert alert--error" role="alert">{fieldErr.method}</p>}
              <fieldset className="co-saved">
                <legend>Delivery method</legend>
                <label className="co-option"><input type="radio" name="method" checked={method === 'standard'} onChange={() => setMethod('standard')} data-testid="delivery-standard" />
                  <span><span className="co-option__title">Standard delivery · {formatINR(delivery.standardFee)}{' '}</span><span className="small muted">Free on orders of {formatINR(delivery.freeThreshold)} or more. Pick a 2-hour slot between 7:00 and 22:00.</span></span></label>
                <label className="co-option"><input type="radio" name="method" checked={method === 'express'} disabled={!info?.express} onChange={() => setMethod('express')} data-testid="delivery-express" />
                  <span><span className="co-option__title">Express (within 2 hours) · {formatINR(delivery.expressFee)}</span><span className="small muted">{info?.express ? 'Delivered within 2 hours of placing your order.' : 'Available only in Pune and Mumbai.'}</span></span></label>
              </fieldset>
              {method === 'standard' && (
                <>
                  <fieldset className="co-saved">
                    <legend>Delivery day</legend>
                    <div className="co-days">
                      {[0, 1, 2, 3].map((o) => (
                        <button type="button" key={o} className={`chip${dayOffset === o ? ' is-active' : ''}`} aria-pressed={dayOffset === o} disabled={o === 0 && !sameDayOk} onClick={() => setDayOffset(o)} data-testid={`slot-day-${o}`}>{dayLabel(o)}</button>
                      ))}
                    </div>
                    {!sameDayOk && <p className="small muted" style={{ margin: 0 }}>Same-day delivery closes at 14:00. Choose tomorrow or later.</p>}
                  </fieldset>
                  <fieldset className="co-slots" aria-describedby={fieldErr.slot ? 'slot-err' : undefined}>
                    <legend className="sr-only">Delivery slot</legend>
                    {slots.length === 0 && <p>No slots left for this day. Choose another day.</p>}
                    {slots.map((s) => (
                      <label className="co-slot" key={s.id}><input type="radio" name="slot" value={s.id} checked={slotId === s.id} onChange={() => { setSlotId(s.id); setErrors((x) => ({ ...x, slot: '' })); }} data-testid={`slot-${s.id}`} /><span>{s.label}</span></label>
                    ))}
                  </fieldset>
                  {fieldErr.slot && <p className="field__error" id="slot-err" role="alert">{fieldErr.slot}</p>}
                </>
              )}
              <div className="co-nav"><button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>Back</button><button type="button" className="btn btn--primary btn--lg" onClick={next} data-testid="checkout-next-2">Continue to payment</button></div>
            </section>
          )}

          {step === 3 && (
            <section className="card co-card" aria-labelledby="co-h3" data-testid="checkout-payment">
              <h2 id="co-h3" tabIndex={-1} ref={headingRef}>Payment</h2>
              <div className="panel co-review small">
                <strong>Delivering to</strong>
                <span>{addr.name}, {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city} {addr.pincode}</span>
                <span>{method === 'express' ? 'Express, within 2 hours' : `${dayLabel(dayOffset)}, ${DELIVERY_SLOTS.find((s) => s.id === slotId)?.label}`}</span>
              </div>
              <fieldset className="co-saved">
                <legend>Payment method</legend>
                {paymentMethods.map((m) => {
                  const disabled = m.id === 'cod' && !codAllowed;
                  return (
                    <label className="co-option" key={m.id}>
                      <input type="radio" name="pay" checked={pay.method === m.id} disabled={disabled} onChange={() => { setPay((p) => ({ ...p, method: m.id })); setErrors({}); }} data-testid={`pay-${m.id}`} />
                      <span><span className="co-option__title">{m.label}</span><span className="small muted">{disabled ? `Not available: orders above ${formatINR(delivery.codMaxOrder)} cannot use cash on delivery.` : m.hint}</span></span>
                    </label>
                  );
                })}
              </fieldset>
              {pay.method === 'upi' && <Field label="UPI ID" name="upi" value={pay.upi} onChange={setP('upi')} error={fieldErr.upi} placeholder="name@okbank" autoComplete="off" required testId="pay-upi-id" />}
              {pay.method === 'card' && (
                <div className="co-grid" data-testid="card-fields">
                  <Field label="Card number" name="cardNumber" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={pay.cardNumber} onChange={(e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 16); setPay((p) => ({ ...p, cardNumber: d.replace(/(.{4})/g, '$1 ').trim() })); setErrors((x) => ({ ...x, cardNumber: '' })); }} error={fieldErr.cardNumber} required testId="pay-card-number" />
                  <Field label="Name on card" name="cardName" autoComplete="cc-name" value={pay.cardName} onChange={setP('cardName')} error={fieldErr.cardName} required testId="pay-card-name" />
                  <Field label="Expiry (MM/YY)" name="expiry" autoComplete="cc-exp" placeholder="08/29" maxLength={5} value={pay.expiry} onChange={(e) => { let v = e.target.value.replace(/[^\d/]/g, ''); if (/^\d{3,}$/.test(v)) v = `${v.slice(0, 2)}/${v.slice(2, 4)}`; setPay((p) => ({ ...p, expiry: v })); setErrors((x) => ({ ...x, expiry: '' })); }} error={fieldErr.expiry} required testId="pay-card-expiry" />
                  <Field label="CVV" name="cvv" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={pay.cvv} onChange={(e) => { setPay((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '') })); setErrors((x) => ({ ...x, cvv: '' })); }} error={fieldErr.cvv} required testId="pay-card-cvv" />
                  <p className="small muted" style={{ gridColumn: '1 / -1', margin: 0 }}>This is a demo store. No real payment is taken. Try the test card 4242 4242 4242 4242 with any future expiry.</p>
                </div>
              )}
              {pay.method === 'netbanking' && (
                <Field label="Select your bank" as="select" name="bank" value={pay.bank} onChange={setP('bank')} error={fieldErr.bank} required testId="pay-bank">
                  <option value="">Choose a bank</option>{BANKS.map((b) => <option key={b}>{b}</option>)}
                </Field>
              )}
              {pay.method === 'wallet' && (
                <div>
                  {isLoggedIn ? <p>Larder Wallet balance: <strong>{formatINR(user.walletBalance)}</strong></p> : <p>Please <Link to="/account">log in</Link> to use your wallet.</p>}
                  {fieldErr.wallet && <p className="field__error" role="alert">{fieldErr.wallet}</p>}
                </div>
              )}
              {pay.method === 'cod' && <p className="alert alert--info" style={{ margin: 0 }}>Pay in cash when your order arrives. Cash on delivery is available on orders up to {formatINR(delivery.codMaxOrder)}.</p>}
              <div className="co-nav">
                <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}>Back</button>
                <button type="submit" className="btn btn--primary btn--lg" disabled={submitting} data-testid="checkout-submit">Place order · {formatINR(totals.total)}</button>
              </div>
            </section>
          )}
        </form>

        <aside className="card co-summary" aria-label="Order summary" data-testid="checkout-summary">
          <h2 className="card__title">Order summary</h2>
          <ul>{lines.map((l) => <li key={l.key}><span>{l.product.name} × {l.qty}</span><span className="nowrap">{formatINR(l.lineTotal)}</span></li>)}</ul>
          <dl>
            <dt>Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd>
            {totals.discount > 0 && (<><dt>Discount ({totals.promoCode})</dt><dd>-{formatINR(totals.discount)}</dd></>)}
            <dt>Delivery{method === 'express' ? ' (express)' : ''}</dt><dd data-testid="checkout-delivery">{totals.delivery === 0 ? 'Free' : formatINR(totals.delivery)}</dd>
          </dl>
          <div className="row row--between co-total"><span>Total</span><span data-testid="checkout-total">{formatINR(totals.total)}</span></div>
          <Link to="/cart" className="small">Edit cart</Link>
        </aside>
      </div>
    </div>
  );
}

function Confirmation({ order, points }) {
  usePageMeta('Order confirmed', 'Your Larder & Lane Market order has been placed.');
  return (
    <div className="container page">
      <section className="co-done" aria-labelledby="co-done-h" data-testid="order-confirmation">
        <div className="co-done__icon" aria-hidden="true">🎉</div>
        <h1 id="co-done-h">Thank you, your order is placed!</h1>
        <p>Your order id is</p>
        <p className="co-done__id" data-testid="order-id">{order.id}</p>
        <p className="muted">A confirmation will be sent to <strong>{order.email}</strong>. Use the order id and this email to track it.</p>
        <div className="card co-done__detail">
          <dl className="kv">
            <dt>Delivery</dt><dd>{order.deliveryMethod === 'express' ? 'Express, within 2 hours' : `${formatDate(order.slotDay)}, ${order.slot}`}</dd>
            <dt>Address</dt><dd>{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city} {order.address.pincode}</dd>
            <dt>Payment</dt><dd>{order.payment.method}</dd>
            <dt>Total</dt><dd data-testid="order-total">{formatINR(order.total)}</dd>
            {points > 0 && (<><dt>Lane Club points earned</dt><dd>{points}</dd></>)}
          </dl>
          <ul style={{ marginTop: '1rem' }}>{order.items.map((i) => <li key={`${i.sku}${i.variantId || ''}`}>{i.name} × {i.qty}</li>)}</ul>
        </div>
        <div className="row" style={{ justifyContent: 'center', gap: '1rem' }}>
          <Link className="btn btn--primary" to={`/track-order?id=${order.id}`} data-testid="track-this-order">Track this order</Link>
          <Link className="btn btn--outline" to="/shop">Continue shopping</Link>
        </div>
      </section>
    </div>
  );
}
