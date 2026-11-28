// Deals page data. Deal items are existing catalogue products (their listed price already reflects the saving
// versus MRP), so cart prices always match product pages.
import { products } from './products.js';
import { PROMOS } from './promos.js';

const bySku = Object.fromEntries(products.map((p) => [p.sku, p]));

// Next Sunday 23:59:59 local time: end of the weekly deals window.
export function weeklyDealsEnd(from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  d.setHours(23, 59, 59, 0);
  if (d <= from) d.setDate(d.getDate() + 7);
  return d.toISOString();
}
// A rolling 6-hour flash window (resets on page load).
export const flashDealEnd = () => new Date(Date.now() + 6 * 3600 * 1000).toISOString();

export const weeklyDealSkus = ['LL-PRO-001', 'LL-PRO-004', 'LL-DAI-014', 'LL-BAK-003', 'LL-PAN-014', 'LL-PAN-033', 'LL-SNA-008', 'LL-BEV-006', 'LL-KIT-001', 'LL-KIT-005', 'LL-HOU-004', 'LL-SNA-015'];
export const flashDealSkus = ['LL-PRO-006', 'LL-DAI-011', 'LL-BAK-009', 'LL-BEV-009'];
export const membersOnlySkus = ['LL-KIT-004', 'LL-PAN-015', 'LL-SNA-010', 'LL-KIT-010'];

export const bundles = [
  { id: 'b-breakfast', title: 'Weekday Breakfast Bundle', description: 'Everything for a quick, filling start: oats, muesli, honey, Greek yogurt and a dozen-egg pair.',
    skus: ['LL-PAN-029', 'LL-PAN-030', 'LL-PAN-033', 'LL-DAI-007', 'LL-DAI-016'] },
  { id: 'b-dal-chawal', title: 'Dal-Chawal Comfort Kit', description: 'Basmati, toor dal, turmeric, cumin and ghee: the five things behind a thousand dinners.',
    skus: ['LL-PAN-001', 'LL-PAN-009', 'LL-PAN-018', 'LL-PAN-021', 'LL-DAI-014'] },
  { id: 'b-chai', title: 'Chai-Time Hamper', description: 'Assam CTC, masala chai blend, rusks, nankhatai and a pack of Marie Gold biscuits.',
    skus: ['LL-BEV-001', 'LL-BEV-003', 'LL-BAK-015', 'LL-BAK-013', 'LL-SNA-007'] },
  { id: 'b-clean', title: 'Clean Home Starter', description: 'Dishwash, floor cleaner, laundry detergent and kitchen paper towels.',
    skus: ['LL-HOU-001', 'LL-HOU-002', 'LL-HOU-004', 'LL-HOU-006'] },
];

export function bundleTotals(bundle) {
  const items = bundle.skus.map((s) => bySku[s]).filter(Boolean);
  const price = items.reduce((s, p) => s + p.price, 0);
  const mrp = items.reduce((s, p) => s + p.mrp, 0);
  return { items, price, mrp, saving: mrp - price };
}

export const couponCodes = ['FRESH10', 'WELCOME100', 'FREESHIP', 'MEMBERS15'].map((c) => PROMOS[c]);
