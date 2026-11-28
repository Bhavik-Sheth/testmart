// Hardcoded orders for tracking and the account dashboard (SPEC section 4).
// Dates are relative to "now" so the fixtures always look current.
import { products } from './products.js';
import { daysFromNow } from '../lib/utils.js';

export const ORDER_STATUSES = {
  placed: 'Order placed',
  packed: 'Packed',
  in_transit: 'In transit',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
export const ORDER_FLOW = ['placed', 'packed', 'in_transit', 'out_for_delivery', 'delivered'];

const bySku = Object.fromEntries(products.map((p) => [p.sku, p]));
const homeAddress = { name: 'Asha Verma', phone: '+91 98765 43210', line1: 'Flat 402, Lotus Heights, Lane 5', line2: 'Viman Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411014' };

function mk({ id, email, status, placedDaysAgo, lines, discount = 0, promo = null, slot, slotDay, payment, address = homeAddress, note, hour = 10 }) {
  const items = lines.map(([sku, qty]) => ({ sku, qty, name: bySku[sku].name, price: bySku[sku].price, unit: bySku[sku].unit }));
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee = subtotal >= 999 || promo === 'FREESHIP' ? 0 : 49;
  const total = subtotal - discount + deliveryFee;
  const placedAt = daysFromNow(-placedDaysAgo, hour, 12);
  const idx = ORDER_FLOW.indexOf(status);
  const timeline = [];
  if (status === 'cancelled') {
    timeline.push({ status: 'placed', label: ORDER_STATUSES.placed, at: placedAt });
    timeline.push({ status: 'cancelled', label: 'Cancelled at your request. Refunded to Larder Wallet', at: daysFromNow(-placedDaysAgo, hour + 1, 5) });
  } else {
    ORDER_FLOW.forEach((s, i) => {
      if (i <= idx) timeline.push({ status: s, label: ORDER_STATUSES[s], at: daysFromNow(-placedDaysAgo + Math.floor(i / 2), hour + i * 2, 10) });
    });
  }
  return { id, email, status, placedAt, items, subtotal, discount, promo, deliveryFee, total, address, slot, slotDay, payment, note: note || '', timeline };
}

export const hardcodedOrders = [
  mk({ id: 'LL-10021', email: 'demo@larderlane.test', status: 'delivered', placedDaysAgo: 12,
    lines: [['LL-PAN-001', 2], ['LL-PAN-009', 1], ['LL-DAI-001', 4], ['LL-PRO-009', 2], ['LL-BAK-003', 1]],
    discount: 0, slot: '9:00 - 11:00', slotDay: daysFromNow(-11, 9).slice(0, 10), payment: { method: 'UPI', detail: 'UPI ending @okbank' } }),
  mk({ id: 'LL-10022', email: 'demo@larderlane.test', status: 'out_for_delivery', placedDaysAgo: 0,
    lines: [['LL-PRO-001', 1], ['LL-DAI-014', 1], ['LL-DAI-016', 2], ['LL-BEV-003', 1]], discount: 100, promo: 'WELCOME100',
    slot: '15:00 - 17:00', slotDay: daysFromNow(0, 15).slice(0, 10), payment: { method: 'Card', detail: 'Visa ending 4242' }, hour: 8,
    note: 'Your delivery partner is nearby.' }),
  mk({ id: 'LL-10023', email: 'demo@larderlane.test', status: 'packed', placedDaysAgo: 0,
    lines: [['LL-PRO-016', 2], ['LL-PRO-013', 1], ['LL-DAI-009', 2], ['LL-PAN-018', 1]],
    slot: '17:00 - 19:00', slotDay: daysFromNow(0, 17).slice(0, 10), payment: { method: 'Cash on delivery', detail: 'Pay on delivery' }, hour: 9 }),
  mk({ id: 'LL-10024', email: 'demo@larderlane.test', status: 'cancelled', placedDaysAgo: 5,
    lines: [['LL-KIT-005', 1], ['LL-SNA-008', 1]], discount: 0,
    slot: '11:00 - 13:00', slotDay: daysFromNow(-4, 11).slice(0, 10), payment: { method: 'Larder Wallet', detail: 'Refunded to Larder Wallet instantly' } }),
  mk({ id: 'LL-10025', email: 'demo@larderlane.test', status: 'placed', placedDaysAgo: 0,
    lines: [['LL-PAN-006', 1], ['LL-PAN-014', 1], ['LL-SNA-014', 1], ['LL-BEV-006', 1], ['LL-DAI-002', 3]], hour: 11,
    slot: '9:00 - 11:00', slotDay: daysFromNow(1, 9).slice(0, 10), payment: { method: 'UPI', detail: 'UPI ending @okbank' },
    note: 'Scheduled for delivery tomorrow, 9:00 - 11:00.' }),
  mk({ id: 'LL-20001', email: 'guest@example.test', status: 'in_transit', placedDaysAgo: 1,
    lines: [['LL-PAN-029', 1], ['LL-BEV-001', 1], ['LL-SNA-012', 2]],
    address: { name: 'Guest Shopper', phone: '+91 90000 11111', line1: '12 MG Road', line2: 'Indiranagar', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
    slot: '13:00 - 15:00', slotDay: daysFromNow(0, 13).slice(0, 10), payment: { method: 'Net banking', detail: 'Net banking' } }),
];

export const getHardcodedOrder = (id) => hardcodedOrders.find((o) => o.id.toLowerCase() === String(id).trim().toLowerCase()) || null;
