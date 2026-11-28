// Generates docs/product-catalogue.csv and public/docs/product-catalogue.csv from src/data/products.js
// Run from repo root: node scripts/gen-docs/catalogue-csv.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const mod = await import(pathToFileURL(path.join(root, 'src/data/products.js')).href);
const products = mod.products || mod.default || Object.values(mod).find(Array.isArray);
if (!Array.isArray(products)) throw new Error('src/data/products.js must export a products array');

const cols = ['sku','name','brand','category','subcategory','price_inr','mrp_inr','unit','in_stock','tags','rating','origin','allergens','url'];
const esc = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const list = v => Array.isArray(v) ? v.join(';') : (v ?? '');
const rows = products.map(p => [
  p.sku, p.name, p.brand, p.category, p.subcategory, p.price, p.mrp, p.unit,
  (p.stock ?? 0) > 0 ? 'yes' : 'no', list(p.tags), p.rating, p.origin, list(p.allergens),
  p.url || '/product/' + p.slug,
].map(esc).join(','));
const csv = [cols.join(','), ...rows].join('\n') + '\n';
for (const d of ['docs', 'public/docs']) {
  mkdirSync(path.join(root, d), { recursive: true });
  writeFileSync(path.join(root, d, 'product-catalogue.csv'), csv);
}
console.log(`wrote ${products.length} products`);
