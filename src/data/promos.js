// Promo codes (SPEC section 4). Rules are enforced in src/lib/promo.js, only one code per order.
// `cap` for MEMBERS15 is a logic-only value: never render it on a page.
export const PROMOS = {
  FRESH10: { code: 'FRESH10', type: 'percent', value: 10, minOrder: 500, maxDiscount: 150,
    title: '10% off your basket', description: '10% off, up to ₹150, on orders of ₹500 or more.' },
  WELCOME100: { code: 'WELCOME100', type: 'flat', value: 100, minOrder: 799, firstOrderOnly: true,
    title: '₹100 off your first order', description: '₹100 off your first order of ₹799 or more.' },
  FREESHIP: { code: 'FREESHIP', type: 'freeship', value: 0, minOrder: 0,
    title: 'Free delivery', description: 'Free standard delivery on any order, any size.' },
  MEMBERS15: { code: 'MEMBERS15', type: 'percent', value: 15, minOrder: 0, membersOnly: true, cap: 300,
    title: '15% off for Lane Club members', description: '15% off for Lane Club members. Log in to use it.' },
  EXPIRED20: { code: 'EXPIRED20', type: 'percent', value: 20, minOrder: 0, expired: true, expiredOn: '2025-12-31',
    title: '20% off (expired)', description: 'This offer has ended.' },
};
export const promoList = Object.values(PROMOS);
