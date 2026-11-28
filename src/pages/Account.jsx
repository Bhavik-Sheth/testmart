import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages/Account.css';
import { Field, Tabs, EmptyState } from '../components';
import { useAuth, useOrders, useToast } from '../state';
import { ORDER_STATUSES } from '../data/orders.js';
import { TIERS } from '../data/users.js';
import { formatINR, formatDate, formatNumber, nextTier, pointsToRupees, usePageMeta } from '../lib';

export default function Account() {
  const { isLoggedIn } = useAuth();
  usePageMeta(isLoggedIn ? 'My account' : 'Log in or register', 'Log in to Larder & Lane Market to see your orders, saved addresses, Lane Club points and preferences, or create a free account.');
  return <div className="container page account">{isLoggedIn ? <Dashboard /> : <AuthScreen />}</div>;
}

/* ---------------------------------- auth ---------------------------------- */
function AuthScreen() {
  const { login, register, demoCredentials } = useAuth();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '', name: '', phone: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: '' })); setFormError(''); };
  const go = (m) => { setMode(m); setErrors({}); setFormError(''); setSent(false); };
  const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v.trim());

  const doLogin = (e) => {
    e.preventDefault();
    const er = {};
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.';
    if (!f.password) er.password = 'Enter your password.';
    setErrors(er);
    if (Object.keys(er).length) return;
    const r = login(f.email, f.password);
    if (!r.ok) setFormError(r.error);
  };
  const doRegister = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Enter your full name.';
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.';
    if (f.phone && !/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(f.phone.trim())) er.phone = 'Enter a valid 10-digit mobile number.';
    if (f.password.length < 8) er.password = 'Password must be at least 8 characters.';
    if (f.confirm !== f.password) er.confirm = 'Passwords do not match.';
    setErrors(er);
    if (Object.keys(er).length) return;
    const r = register({ name: f.name, email: f.email, password: f.password, phone: f.phone });
    if (!r.ok) setFormError(r.error);
  };
  const doForgot = (e) => {
    e.preventDefault();
    if (!emailOk(f.email)) { setErrors({ email: 'Enter a valid email address.' }); return; }
    setSent(true);
  };

  return (
    <div className="acc-auth">
      <div>
        <h1>{mode === 'login' ? 'Log in' : mode === 'register' ? 'Create your account' : 'Reset your password'}</h1>
        <p className="page__lead">{mode === 'register' ? 'Join Lane Club, earn 1 point for every ₹10 you spend and save your addresses.' : 'Access your orders, addresses, wallet and Lane Club points.'}</p>
        {mode === 'login' && (
          <div className="alert alert--info acc-hint" data-testid="demo-hint">
            <strong>Test account (for demo use)</strong><br />
            Email: <code>{demoCredentials.email}</code><br />
            Password: <code>{demoCredentials.password}</code>
            <div style={{ marginTop: '.5rem' }}>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setF((x) => ({ ...x, email: demoCredentials.email, password: demoCredentials.password }))} data-testid="fill-demo">Fill test credentials</button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        {mode === 'login' && (
          <form className="acc-form" onSubmit={doLogin} noValidate data-testid="login-form">
            <Field label="Email" name="email" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" required testId="login-email" />
            <Field label="Password" name="password" type="password" value={f.password} onChange={set('password')} error={errors.password} autoComplete="current-password" required testId="login-password" />
            {formError && <p className="alert alert--error" role="alert" data-testid="login-error">{formError}</p>}
            <button type="submit" className="btn btn--primary btn--lg btn--block" data-testid="login-submit">Log in</button>
            <div className="acc-switch">
              <button type="button" className="link-btn" onClick={() => go('forgot')} data-testid="goto-forgot">Forgot password?</button>
              <button type="button" className="link-btn" onClick={() => go('register')} data-testid="goto-register">Create an account</button>
            </div>
          </form>
        )}
        {mode === 'register' && (
          <form className="acc-form" onSubmit={doRegister} noValidate data-testid="register-form">
            <Field label="Full name" name="name" value={f.name} onChange={set('name')} error={errors.name} autoComplete="name" required testId="register-name" />
            <Field label="Email" name="email" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" required testId="register-email" />
            <Field label="Mobile number (optional)" name="phone" type="tel" value={f.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" testId="register-phone" />
            <Field label="Password" name="password" type="password" value={f.password} onChange={set('password')} error={errors.password} help="At least 8 characters." autoComplete="new-password" required testId="register-password" />
            <Field label="Confirm password" name="confirm" type="password" value={f.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" required testId="register-confirm" />
            {formError && <p className="alert alert--error" role="alert" data-testid="register-error">{formError}</p>}
            <button type="submit" className="btn btn--primary btn--lg btn--block" data-testid="register-submit">Create account</button>
            <button type="button" className="link-btn" onClick={() => go('login')}>I already have an account</button>
          </form>
        )}
        {mode === 'forgot' && (
          sent ? (
            <div className="acc-form" data-testid="forgot-success">
              <p className="alert alert--success" role="status">If an account exists for <strong>{f.email}</strong>, we have sent a link to reset your password. This is a demo, so no email is actually sent.</p>
              <button type="button" className="btn btn--primary" onClick={() => go('login')}>Back to log in</button>
            </div>
          ) : (
            <form className="acc-form" onSubmit={doForgot} noValidate data-testid="forgot-form">
              <p className="muted" style={{ margin: 0 }}>Enter your email and we will send a reset link.</p>
              <Field label="Email" name="email" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" required testId="forgot-email" />
              <button type="submit" className="btn btn--primary btn--lg btn--block" data-testid="forgot-submit">Send reset link</button>
              <button type="button" className="link-btn" onClick={() => go('login')}>Back to log in</button>
            </form>
          )
        )}
      </div>
    </div>
  );
}

/* -------------------------------- dashboard -------------------------------- */
function Dashboard() {
  const { user, logout } = useAuth();
  const tabs = [
    { id: 'overview', label: 'Overview', content: <Overview /> },
    { id: 'orders', label: 'Orders', content: <OrdersTab /> },
    { id: 'addresses', label: 'Addresses', content: <AddressesTab /> },
    { id: 'preferences', label: 'Preferences', content: <PreferencesTab /> },
    { id: 'signout', label: 'Sign out', content: (
      <div className="card" style={{ maxWidth: 480 }}>
        <h2>Sign out</h2>
        <p>You will need to log in again to see your orders and points.</p>
        <button type="button" className="btn btn--danger" onClick={logout} data-testid="logout-confirm">Sign out</button>
      </div>) },
  ];
  return (
    <>
      <header className="acc-welcome">
        <div><h1 style={{ marginBottom: 0 }}>Hello, {user.name.split(' ')[0]}</h1><p className="muted" style={{ margin: 0 }}>{user.email} · Member since {formatDate(user.memberSince, { month: 'long', year: 'numeric' })}</p></div>
        <button type="button" className="btn btn--outline" onClick={logout} data-testid="logout">Sign out</button>
      </header>
      <Tabs tabs={tabs} defaultId="overview" testId="account-tabs" label="Account sections" />
    </>
  );
}

function Overview() {
  const { user, updateProfile, redeemPoints } = useAuth();
  const { ordersForUser } = useOrders();
  const { toast } = useToast();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [err, setErr] = useState('');
  const orders = ordersForUser(user.email);
  const nt = nextTier(user.points);
  const tier = TIERS.find((t) => t.name === user.tier) || TIERS[0];
  const redeemable = Math.floor(user.points / 100) * 100;
  const saveProfile = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) { setErr('Enter your name.'); return; }
    setErr(''); updateProfile({ name: name.trim(), phone: phone.trim() }); toast('Profile updated', { type: 'success' });
  };
  return (
    <div>
      <div className="acc-stats">
        <div className="acc-stat"><p className="acc-stat__label">Lane Club tier</p><p className="acc-stat__value" data-testid="account-tier"><span className="acc-tier">{user.tier}</span></p></div>
        <div className="acc-stat"><p className="acc-stat__label">Points</p><p className="acc-stat__value" data-testid="account-points">{formatNumber(user.points)}</p></div>
        <div className="acc-stat"><p className="acc-stat__label">Larder Wallet</p><p className="acc-stat__value" data-testid="account-wallet">{formatINR(user.walletBalance)}</p></div>
        <div className="acc-stat"><p className="acc-stat__label">Orders</p><p className="acc-stat__value">{orders.length}</p></div>
      </div>
      <section className="card" aria-labelledby="acc-club">
        <h2 id="acc-club" className="card__title">Lane Club</h2>
        <p>You earn 1 point for every ₹10 you spend. 100 points equal ₹10 of wallet credit. Points expire after 12 months.</p>
        {nt ? (
          <>
            <progress className="acc-progress" max={nt.tier.min - tier.min} value={user.points - tier.min} aria-label={`Progress to ${nt.tier.name}`} />
            <p className="small muted">{formatNumber(nt.pointsNeeded)} more points to reach {nt.tier.name}.</p>
          </>
        ) : <p className="small muted">You have reached the top tier.</p>}
        <p>Your points are worth <strong>{formatINR(pointsToRupees(user.points))}</strong> in wallet credit.</p>
        <button type="button" className="btn btn--accent" disabled={redeemable < 100} onClick={() => { redeemPoints(redeemable); toast(`Redeemed ${formatNumber(redeemable)} points for ${formatINR(redeemable / 10)} wallet credit`, { type: 'success' }); }} data-testid="redeem-points">
          Redeem {formatNumber(redeemable)} points
        </button>
      </section>
      <section className="card acc-sub" aria-labelledby="acc-prof">
        <h2 id="acc-prof" className="card__title">Profile</h2>
        <form className="acc-form" onSubmit={saveProfile} noValidate data-testid="profile-form">
          <div className="acc-grid">
            <Field label="Full name" name="profileName" value={name} onChange={(e) => setName(e.target.value)} error={err} required testId="profile-name" />
            <Field label="Mobile number" name="profilePhone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} testId="profile-phone" />
            <Field label="Email" name="profileEmail" type="email" value={user.email} readOnly help="Email cannot be changed." testId="profile-email" />
          </div>
          <div><button type="submit" className="btn btn--primary" data-testid="profile-save">Save profile</button></div>
        </form>
      </section>
    </div>
  );
}

function OrdersTab() {
  const { user } = useAuth();
  const { ordersForUser } = useOrders();
  const orders = ordersForUser(user.email).sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt));
  if (!orders.length) return <EmptyState icon="📦" title="No orders yet" message="When you place an order it will appear here." actionLabel="Start shopping" actionTo="/shop" testId="orders-empty" />;
  return (
    <ul className="acc-list" data-testid="order-history">
      {orders.map((o) => (
        <li key={o.id} className="acc-order" data-testid={`order-${o.id}`}>
          <div className="acc-order__head">
            <div><strong>{o.id}</strong><div className="small muted">Placed {formatDate(o.placedAt)} · {formatINR(o.total)}</div></div>
            <span className={`status-pill${o.status === 'cancelled' ? ' status-pill--bad' : o.status === 'delivered' ? '' : ' status-pill--warn'}`}>{ORDER_STATUSES[o.status] || o.status}</span>
            <Link className="btn btn--outline btn--sm" to={`/track-order?id=${o.id}&email=${encodeURIComponent(o.email)}`}>Track</Link>
          </div>
          <p className="small muted" style={{ margin: '.5rem 0 0' }}>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
        </li>
      ))}
    </ul>
  );
}

const emptyAddr = { label: 'Home', name: '', phone: '', line1: '', line2: '', city: '', state: 'Maharashtra', pincode: '' };
function AddressesTab() {
  const { user, addAddress, removeAddress, setDefaultAddress } = useAuth();
  const [open, setOpen] = useState(false);
  const [a, setA] = useState(emptyAddr);
  const [er, setEr] = useState({});
  const set = (k) => (e) => { setA((x) => ({ ...x, [k]: e.target.value })); setEr((x) => ({ ...x, [k]: '' })); };
  const save = (e) => {
    e.preventDefault();
    const x = {};
    if (!a.name.trim()) x.name = 'Enter the recipient name.';
    if (!/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(a.phone.trim())) x.phone = 'Enter a valid 10-digit mobile number.';
    if (a.line1.trim().length < 5) x.line1 = 'Enter the address.';
    if (!a.city.trim()) x.city = 'Enter the city.';
    if (!/^\d{6}$/.test(a.pincode.trim())) x.pincode = 'Enter a 6-digit pincode.';
    setEr(x);
    if (Object.keys(x).length) return;
    addAddress(a); setA(emptyAddr); setOpen(false);
  };
  return (
    <div>
      {user.addresses.length === 0 && <p className="muted">You have no saved addresses yet.</p>}
      <ul className="acc-list" data-testid="address-list">
        {user.addresses.map((ad) => (
          <li className="acc-addr" key={ad.id} data-testid={`address-${ad.id}`}>
            <address>
              <strong>{ad.label}</strong>{ad.isDefault && <span className="tag" style={{ marginLeft: '.5rem' }}>Default</span>}<br />
              {ad.name}<br />{ad.line1}{ad.line2 ? `, ${ad.line2}` : ''}<br />{ad.city}, {ad.state} {ad.pincode}
            </address>
            <div className="acc-addr__btns">
              {!ad.isDefault && <button type="button" className="btn btn--outline btn--sm" onClick={() => setDefaultAddress(ad.id)}>Make default</button>}
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeAddress(ad.id)} aria-label={`Remove ${ad.label} address`}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="acc-sub">
        {!open ? <button type="button" className="btn btn--primary" onClick={() => setOpen(true)} data-testid="address-add">Add a new address</button> : (
          <form className="card acc-form" onSubmit={save} noValidate data-testid="address-form">
            <h2 className="card__title">New address</h2>
            <div className="acc-grid">
              <Field label="Label" name="label" value={a.label} onChange={set('label')} help="For example Home or Office." testId="address-label" />
              <Field label="Recipient name" name="name" value={a.name} onChange={set('name')} error={er.name} required testId="address-name" />
              <Field label="Mobile number" name="phone" type="tel" value={a.phone} onChange={set('phone')} error={er.phone} required testId="address-phone" />
            </div>
            <Field label="Address line 1" name="line1" value={a.line1} onChange={set('line1')} error={er.line1} required testId="address-line1" />
            <Field label="Address line 2" name="line2" value={a.line2} onChange={set('line2')} testId="address-line2" />
            <div className="acc-grid">
              <Field label="City" name="city" value={a.city} onChange={set('city')} error={er.city} required testId="address-city" />
              <Field label="State" as="select" name="state" value={a.state} onChange={set('state')} testId="address-state">{['Maharashtra', 'Karnataka', 'Telangana', 'Gujarat'].map((s) => <option key={s}>{s}</option>)}</Field>
              <Field label="Pincode" name="pincode" inputMode="numeric" maxLength={6} value={a.pincode} onChange={set('pincode')} error={er.pincode} required testId="address-pincode" />
            </div>
            <div className="row" style={{ gap: '.75rem' }}><button type="submit" className="btn btn--primary" data-testid="address-save">Save address</button><button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>Cancel</button></div>
          </form>
        )}
      </div>
    </div>
  );
}

const DIETS = ['vegetarian', 'vegan', 'gluten-free', 'organic'];
function PreferencesTab() {
  const { user, updatePreferences } = useAuth();
  const { toast } = useToast();
  const p = user.preferences || {};
  const [prefs, setPrefs] = useState({ newsletter: !!p.newsletter, sms: !!p.sms, dietary: p.dietary || [], substitutions: p.substitutions || 'ask' });
  const toggleDiet = (d) => setPrefs((x) => ({ ...x, dietary: x.dietary.includes(d) ? x.dietary.filter((y) => y !== d) : [...x.dietary, d] }));
  const save = (e) => { e.preventDefault(); updatePreferences(prefs); toast('Preferences saved', { type: 'success' }); };
  return (
    <form className="card acc-form" onSubmit={save} data-testid="preferences-form" style={{ maxWidth: 560 }}>
      <fieldset className="acc-prefs">
        <legend>Communication</legend>
        <label className="check"><input type="checkbox" checked={prefs.newsletter} onChange={(e) => setPrefs({ ...prefs, newsletter: e.target.checked })} data-testid="pref-newsletter" /><span>Weekly newsletter with offers and recipes</span></label>
        <label className="check"><input type="checkbox" checked={prefs.sms} onChange={(e) => setPrefs({ ...prefs, sms: e.target.checked })} data-testid="pref-sms" /><span>SMS updates about my deliveries</span></label>
      </fieldset>
      <fieldset className="acc-prefs">
        <legend>Dietary preferences</legend>
        {DIETS.map((d) => <label className="check" key={d}><input type="checkbox" checked={prefs.dietary.includes(d)} onChange={() => toggleDiet(d)} data-testid={`pref-diet-${d}`} /><span style={{ textTransform: 'capitalize' }}>{d}</span></label>)}
      </fieldset>
      <Field label="If an item is unavailable" as="select" name="substitutions" value={prefs.substitutions} onChange={(e) => setPrefs({ ...prefs, substitutions: e.target.value })} testId="pref-substitutions">
        <option value="ask">Ask me before substituting</option>
        <option value="auto">Substitute with the closest match</option>
        <option value="none">Do not substitute, refund the item</option>
      </Field>
      <div><button type="submit" className="btn btn--primary" data-testid="pref-save">Save preferences</button></div>
    </form>
  );
}
