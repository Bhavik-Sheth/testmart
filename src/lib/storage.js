// Safe localStorage wrappers (private mode / SSR safe). Keys are namespaced with "ll.".
export const KEYS = {
  cart: 'll.cart', promo: 'll.promo', wishlist: 'll.wishlist', lists: 'll.marketlists', session: 'll.session',
  users: 'll.users', profiles: 'll.profiles', orders: 'll.orders', theme: 'll.theme', cookies: 'll.cookies',
  newsletter: 'll.newsletter', orderSeq: 'll.orderSeq',
};
export function load(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}
export function save(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}
export function remove(key) {
  try { window.localStorage.removeItem(key); } catch { /* ignore */ }
}
