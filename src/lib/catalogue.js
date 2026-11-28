// Catalogue queries. Pure functions over src/data/products.js.
import { products } from '../data/products.js';
import { categories, getCategory } from '../data/categories.js';

export const bySku = Object.fromEntries(products.map((p) => [p.sku, p]));
export const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));

export const getProductBySlug = (slug) => bySlug[slug] || null;
export const getProductBySku = (sku) => bySku[sku] || null;
export const productUrl = (p) => `/product/${p.slug}`;
export const getProductsByCategory = (cat) => products.filter((p) => p.category === cat);
export const getFeaturedProducts = (n = 10) => products.filter((p) => p.featured && !p.discontinued).slice(0, n);
export const getBestsellers = (n = 8) => products.filter((p) => p.tags.includes('bestseller') && !p.discontinued && p.stock > 0).slice(0, n);
export const getNewProducts = (n = 8) => products.filter((p) => p.tags.includes('new') && !p.discontinued).slice(0, n);

// Pricing helpers
export const discountPercent = (p) => (p.mrp > p.price && p.mrp > 0 ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);
export const isOnSale = (p) => p.mrp > p.price;
export const isInStock = (p) => p.stock > 0 && !p.discontinued;
export const isFree = (p) => p.price === 0;
export const hasVariants = (p) => p.variants && p.variants.length > 0;
export const getVariant = (p, variantId) => (hasVariants(p) ? p.variants.find((v) => v.id === variantId) || p.variants[0] : null);
// Price/stock for a product + optional variant id
export function unitPricing(p, variantId) {
  const v = hasVariants(p) ? getVariant(p, variantId) : null;
  return { price: v ? v.price : p.price, mrp: v ? v.mrp : p.mrp, stock: v ? v.stock : p.stock, label: v ? v.label : p.unit, sku: v ? v.sku : p.sku, variantId: v ? v.id : null };
}
export const stockStatus = (p) => (p.discontinued ? 'discontinued' : p.stock === 0 ? 'out-of-stock' : p.stock <= 10 ? 'low-stock' : 'in-stock');

// ---------- search ----------
const SYNONYMS = { dahi: 'curd', flour: 'atta', yoghurt: 'yogurt', chai: 'tea', gud: 'jaggery', doodh: 'milk', anda: 'eggs', egg: 'eggs', cookies: 'biscuits', coriander: 'coriander', cilantro: 'coriander', capsicum: 'chilli', soap: 'soap' };
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ऀ-ॿ\s]/g, ' ').replace(/\s+/g, ' ').trim();

function lev(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

const index = products.map((p) => ({
  p,
  name: norm(p.name),
  words: norm(p.name).split(' '),
  brand: norm(p.brand),
  cat: norm(`${getCategory(p.category)?.name} ${p.category} ${p.subcategory}`),
  tags: p.tags.join(' '),
  desc: norm(p.description),
  sku: p.sku.toLowerCase(),
}));

function scoreEntry(e, tokens, full) {
  let score = 0;
  if (e.sku === full) return 1000;
  if (e.name === full) score += 120;
  else if (e.name.startsWith(full)) score += 80;
  else if (e.name.includes(full)) score += 55;
  for (const raw of tokens) {
    const t = SYNONYMS[raw] || raw;
    let best = 0;
    if (e.words.includes(t) || e.words.includes(raw)) best = 30;
    else if (e.words.some((w) => w.startsWith(t))) best = 22;
    else if (e.name.includes(t)) best = 16;
    else if (e.brand.includes(t)) best = 12;
    else if (e.cat.includes(t)) best = 10;
    else if (e.tags.includes(t)) best = 9;
    else if (e.desc.includes(t)) best = 5;
    else if (t.length >= 4) {
      const d = Math.min(...e.words.map((w) => lev(t, w.slice(0, t.length + 1), 2)));
      if (d === 1) best = 14; else if (d === 2 && t.length >= 6) best = 8;
    }
    if (best === 0) return 0; // every token must match something
    score += best;
  }
  return score;
}

// searchProducts('mango') -> products sorted by relevance. Fuzzy: tolerates typos ("alphonso" / "alphanso"),
// synonyms (dahi -> curd), brand/category/tag/description matches. Every token must match.
export function searchProducts(query, { limit = 0, includeDiscontinued = true } = {}) {
  const full = norm(query);
  if (!full) return [];
  const tokens = full.split(' ');
  const out = [];
  for (const e of index) {
    if (!includeDiscontinued && e.p.discontinued) continue;
    const s = scoreEntry(e, tokens, full);
    if (s > 0) out.push([s + (e.p.stock > 0 ? 2 : 0) + e.p.rating / 10, e.p]);
  }
  out.sort((a, b) => b[0] - a[0]);
  const list = out.map((x) => x[1]);
  return limit ? list.slice(0, limit) : list;
}

// Header suggestions: { products: [...], categories: [...] }
export function suggest(query, limit = 6) {
  const full = norm(query);
  if (full.length < 2) return { products: [], categories: [] };
  return {
    products: searchProducts(query, { limit, includeDiscontinued: false }),
    categories: categories.filter((c) => norm(c.name).includes(full) || c.subcategories.some((s) => norm(s.name).includes(full))).slice(0, 3),
  };
}

// ---------- listing: filter + sort (used by /shop) ----------
// filters: { category, sub, q, tags: string[], min, max, inStock, onSale }
export function filterProducts(filters = {}, list = products) {
  const { category, sub, q, tags = [], min, max, inStock, onSale } = filters;
  let out = q ? searchProducts(q) : list;
  if (category) out = out.filter((p) => p.category === category);
  if (sub) out = out.filter((p) => p.subcategory === sub);
  if (tags.length) out = out.filter((p) => tags.every((t) => p.tags.includes(t)));
  if (min != null && min !== '') out = out.filter((p) => p.price >= Number(min));
  if (max != null && max !== '') out = out.filter((p) => p.price <= Number(max));
  if (inStock) out = out.filter(isInStock);
  if (onSale) out = out.filter(isOnSale);
  return out;
}

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'name', label: 'Name: A to Z' },
];
export function sortProducts(list, sort = 'featured', hasQuery = false) {
  const arr = [...list];
  switch (sort) {
    case 'price-asc': return arr.sort((a, b) => a.price - b.price);
    case 'price-desc': return arr.sort((a, b) => b.price - a.price);
    case 'rating': return arr.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'discount': return arr.sort((a, b) => discountPercent(b) - discountPercent(a));
    case 'name': return arr.sort((a, b) => a.name.localeCompare(b.name));
    default: return hasQuery ? arr : arr.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount);
  }
}
export function paginate(list, page = 1, perPage = 12) {
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(Math.max(1, Number(page) || 1), totalPages);
  return { items: list.slice((current - 1) * perPage, current * perPage), page: current, totalPages, total: list.length, perPage };
}

// ---------- related ----------
export function relatedProducts(p, n = 4) {
  return products.filter((x) => x.sku !== p.sku && x.category === p.category && !x.discontinued && (x.subcategory === p.subcategory)).slice(0, n)
    .concat(products.filter((x) => x.sku !== p.sku && x.category === p.category && x.subcategory !== p.subcategory && !x.discontinued)).slice(0, n);
}
// "Frequently bought together": deterministic complementary picks from other categories/subcategories.
const PAIRS = { milk: ['bread', 'tea'], 'curd-yogurt': ['rice-grains', 'fruits'], 'paneer-cheese': ['bread', 'vegetables'], eggs: ['bread', 'butter-ghee'], bread: ['butter-ghee', 'eggs'], 'buns-pav': ['vegetables', 'spices-masalas'], 'rice-grains': ['pulses-dals', 'spices-masalas'], 'atta-flours': ['pulses-dals', 'butter-ghee'], 'pulses-dals': ['rice-grains', 'spices-masalas'], tea: ['cookies-rusks', 'milk'], coffee: ['milk', 'cookies-rusks'], fruits: ['curd-yogurt', 'nuts-dried-fruit'], vegetables: ['spices-masalas', 'oils'], 'cakes-pastries': ['coffee', 'milk'] };
export function boughtTogether(p, n = 3) {
  const wanted = PAIRS[p.subcategory] || [];
  const pool = products.filter((x) => x.sku !== p.sku && !x.discontinued && x.stock > 0);
  const picks = wanted.map((sub) => pool.find((x) => x.subcategory === sub)).filter(Boolean);
  const fill = pool.filter((x) => x.category !== p.category && x.tags.includes('bestseller'));
  return [...picks, ...fill].filter((x, i, a) => a.findIndex((y) => y.sku === x.sku) === i).slice(0, n);
}

// Sample reviews and Q&A are generated deterministically so product pages always have content.
const REVIEWERS = ['Priya K.', 'Rahul M.', 'Sneha R.', 'Arjun N.', 'Meera S.', 'Vikram D.', 'Ananya I.', 'Farhan Q.', 'Kavita P.', 'Rohit B.'];
const SNIPPETS = [
  ['Great quality', 'Exactly as described and the packaging was careful. Will order again.'],
  ['Good value', 'Fair price for what you get. Fresh and well sorted.'],
  ['Family favourite', 'Everyone at home liked it. Reordering for next week.'],
  ['Decent, not perfect', 'Good overall, though one piece was smaller than I expected.'],
  ['Arrived fresh', 'Delivered in the slot I picked and in perfect condition.'],
  ['Worth it', 'Better than what I find at my local shop. Happy with the purchase.'],
];
export function sampleReviews(p, n = 4) {
  let h = 0; for (const c of p.slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: n }, (_, i) => {
    const s = SNIPPETS[(h + i) % SNIPPETS.length];
    return { id: `${p.sku}-r${i + 1}`, author: REVIEWERS[(h + i * 3) % REVIEWERS.length], rating: Math.max(3, Math.min(5, Math.round(p.rating) - (i === 3 ? 1 : 0))), title: s[0], body: s[1], date: `2026-0${1 + ((h + i) % 9)}-${String(3 + ((h + i * 5) % 24)).padStart(2, '0')}`, verified: i !== 2 };
  });
}
export function sampleQA(p) {
  const shelf = p.shelfLife ? `Shelf life: ${p.shelfLife}.` : 'Check the pack for the best-before date.';
  return [
    { q: `How long does ${p.name.split(' (')[0].slice(0, 40)} stay fresh?`, a: shelf },
    { q: 'Where does it come from?', a: `Origin: ${p.origin}.` },
    { q: 'Can I return it?', a: p.returnNote ? `${p.returnNote} ${p.returnWindow}.` : `${p.returnWindow}.` },
  ];
}

export { products, categories };
