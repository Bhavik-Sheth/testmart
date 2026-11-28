// <Rating value={4.3} count={120} />  Accessible star rating.
export default function Rating({ value = 0, count, size = 'md', className = '' }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={`rating rating--${size} ${className}`} data-testid="rating">
      <span className="rating__stars" aria-hidden="true">
        <span className="rating__bg">★★★★★</span>
        <span className="rating__fg" style={{ width: `${pct}%` }}>★★★★★</span>
      </span>
      <span className="sr-only">Rated {value} out of 5{count != null ? ` from ${count} reviews` : ''}</span>
      <span className="rating__value" aria-hidden="true">{Number(value).toFixed(1)}</span>
      {count != null && <span className="rating__count" aria-hidden="true">({count})</span>}
    </span>
  );
}
