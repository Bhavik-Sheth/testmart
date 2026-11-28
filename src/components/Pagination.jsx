// <Pagination page={2} totalPages={9} onPage={(n)=>...} />  Renders buttons (use with URL-synced ?page=).
export default function Pagination({ page, totalPages, onPage, testId = 'pagination' }) {
  if (totalPages <= 1) return null;
  const nums = [];
  for (let i = 1; i <= totalPages; i++) if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i);
  const out = [];
  nums.forEach((n, i) => { if (i && n - nums[i - 1] > 1) out.push('gap'); out.push(n); });
  return (
    <nav className="pagination" aria-label="Pagination" data-testid={testId}>
      <button type="button" className="btn btn--ghost btn--sm" disabled={page <= 1} onClick={() => onPage(page - 1)} data-testid={`${testId}-prev`}>Previous</button>
      {out.map((n, i) => (n === 'gap'
        ? <span key={`g${i}`} className="pagination__gap" aria-hidden="true">…</span>
        : <button key={n} type="button" className={`pagination__num${n === page ? ' is-active' : ''}`} aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => onPage(n)} data-testid={`${testId}-page-${n}`}>{n}</button>))}
      <button type="button" className="btn btn--ghost btn--sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)} data-testid={`${testId}-next`}>Next</button>
    </nav>
  );
}
