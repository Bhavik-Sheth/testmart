import { PROMOS } from '../data/promos.js';
import { deliveryFee } from './delivery.js';
import { formatINR } from './format.js';

export const cartSubtotal = (cart) =>
  Array.isArray(cart) ? cart.reduce((s, l) => s + l.price * l.qty, 0) : Number(cart?.subtotal) || 0;

// applyPromo(cart, code, user, { orderCount })
//  cart: array of lines {price, qty} or an object {subtotal}
//  user: the logged-in user or null. orderCount: past orders (defaults to user.orderIds.length, or 0 for guests)
// Returns { ok, code, discount, freeShipping, message, error }
export function applyPromo(cart, code, user = null, opts = {}) {
  const key = String(code || '').trim().toUpperCase();
  const fail = (error) => ({ ok: false, code: key, discount: 0, freeShipping: false, message: '', error });
  if (!key) return fail('Enter a promo code.');
  const promo = PROMOS[key];
  if (!promo) return fail(`"${key}" is not a valid promo code.`);
  if (promo.expired) return fail(`${key} has expired and can no longer be used.`);
  const subtotal = cartSubtotal(cart);
  if (subtotal <= 0) return fail('Add items to your cart before applying a code.');
  if (promo.membersOnly && !user) return fail(`${key} is for Lane Club members. Please log in to use it.`);
  if (promo.firstOrderOnly) {
    const count = opts.orderCount ?? user?.orderIds?.length ?? 0;
    if (count > 0) return fail(`${key} is valid on your first order only.`);
  }
  if (subtotal < promo.minOrder) return fail(`${key} needs a minimum order of ${formatINR(promo.minOrder)}. Add ${formatINR(promo.minOrder - subtotal)} more.`);

  if (promo.type === 'freeship') {
    return { ok: true, code: key, discount: 0, freeShipping: true, message: 'Free delivery applied.', error: '' };
  }
  let discount = promo.type === 'percent' ? Math.floor((subtotal * promo.value) / 100) : promo.value;
  if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
  if (promo.cap) discount = Math.min(discount, promo.cap);
  discount = Math.min(discount, subtotal);
  return { ok: true, code: key, discount, freeShipping: false, message: `${key} applied. You save ${formatINR(discount)}.`, error: '' };
}

// Full order totals: { subtotal, discount, delivery, total, promo, freeShipping, ... }
export function computeTotals(lines, { promoCode = null, user = null, method = 'standard', orderCount } = {}) {
  const subtotal = cartSubtotal(lines);
  const promo = promoCode ? applyPromo(lines, promoCode, user, { orderCount }) : null;
  const discount = promo?.ok ? promo.discount : 0;
  const validCode = promo?.ok ? promo.code : null;
  const afterDiscount = Math.max(0, subtotal - discount);
  // Free-delivery threshold is measured on the merchandise subtotal before promo discounts.
  const delivery = lines.length === 0 ? 0 : deliveryFee(subtotal, validCode, method);
  return { subtotal, discount, delivery, total: afterDiscount + delivery, promo, promoCode: validCode, method };
}
