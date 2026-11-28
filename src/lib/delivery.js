import { delivery, DELIVERY_ZONES, DELIVERY_SLOTS } from '../data/site.js';

// Standard: Rs 49, free at >= Rs 999 or with FREESHIP. Express: flat Rs 99 (Pune and Mumbai only).
export function deliveryFee(subtotal, promoCode = null, method = 'standard') {
  if (method === 'express') return delivery.expressFee;
  if (promoCode && String(promoCode).toUpperCase() === 'FREESHIP') return 0;
  return subtotal >= delivery.freeThreshold ? 0 : delivery.standardFee;
}
export const amountToFreeDelivery = (subtotal) => Math.max(0, delivery.freeThreshold - subtotal);

// isServiceablePincode('411001') => { serviceable: true, city: 'Pune', express: true }
export function isServiceablePincode(pincode) {
  const pin = String(pincode || '').trim();
  if (!/^\d{6}$/.test(pin)) return { serviceable: false, city: null, express: false, reason: 'invalid' };
  const n = Number(pin);
  const zone = DELIVERY_ZONES.find((z) => n >= z.from && n <= z.to);
  return zone
    ? { serviceable: true, city: zone.city, express: zone.express, reason: null }
    : { serviceable: false, city: null, express: false, reason: 'not-serviceable' };
}

// Slots for a given date. Today's slots that already started are dropped and, after 14:00, same-day is closed.
export function availableSlots(dayOffset = 0, now = new Date()) {
  if (dayOffset > 0) return DELIVERY_SLOTS;
  if (now.getHours() >= delivery.sameDayCutoffHour) return [];
  return DELIVERY_SLOTS.filter((s) => s.start > now.getHours());
}
export const canSameDay = (now = new Date()) => now.getHours() < delivery.sameDayCutoffHour;
