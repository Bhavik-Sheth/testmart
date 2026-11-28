// Small dependency-free helpers shared by data files, scripts and the app.
// Keep this file free of JSX / browser APIs so Node scripts can import it.

export function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

// Deterministic 32-bit string hash (FNV-1a).
export function hash(str) {
  let h = 2166136261;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// Relative dates for fixtures that must always look "current".
export function daysFromNow(days, hour = 12, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
