import { formatINR } from '../lib/format.js';

// <Price price={129} mrp={160} size="lg" />  (price 0 renders "Free")
export default function Price({ price, mrp, size = 'md', from = false, className = '' }) {
  const off = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return (
    <span className={`price price--${size} ${className}`} data-testid="price">
      {from && <span className="price__from">From </span>}
      <span className="price__now" data-testid="price-now">{price === 0 ? 'Free' : formatINR(price)}</span>
      {off > 0 && (
        <>
          <s className="price__mrp" data-testid="price-mrp"><span className="sr-only">MRP </span>{formatINR(mrp)}</s>
          <span className="price__off" data-testid="price-off">{off}% off</span>
        </>
      )}
    </span>
  );
}
