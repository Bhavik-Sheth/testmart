// Formatting helpers. Pure functions.
const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// formatINR(1249) => "₹1,249"; formatINR(0) => "₹0"; pass {decimals:true} for paise.
export function formatINR(amount, { decimals = false } = {}) {
  const n = Number(amount) || 0;
  const sign = n < 0 ? '-' : '';
  return `${sign}₹${(decimals ? inr2 : inr).format(Math.abs(n))}`;
}
export const formatNumber = (n) => inr.format(Number(n) || 0);

export function formatDate(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', opts);
}
export function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
export const pluralize = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const toTestId = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
