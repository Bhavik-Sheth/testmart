import { Link } from 'react-router-dom';

// <EmptyState icon="🛒" title="Your cart is empty" message="..." actionLabel="Start shopping" actionTo="/shop" testId="cart-empty" />
export default function EmptyState({ icon = '🧺', title, message, actionLabel, actionTo, onAction, children, testId = 'empty-state' }) {
  return (
    <div className="empty-state" data-testid={testId}>
      <div className="empty-state__icon" aria-hidden="true">{icon}</div>
      <h2 className="empty-state__title">{title}</h2>
      {message && <p className="empty-state__message">{message}</p>}
      {actionLabel && actionTo && <Link className="btn btn--primary" to={actionTo}>{actionLabel}</Link>}
      {actionLabel && onAction && <button type="button" className="btn btn--primary" onClick={onAction}>{actionLabel}</button>}
      {children}
    </div>
  );
}
