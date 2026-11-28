// Generates public/api/products.json, public/api/search-index.json and public/img/products/<slug>.svg
// from src/data/products.js. Runs at prebuild. SITE_URL (default http://localhost:4173) is used for absolute URLs.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products } from '../src/data/products.js';
import { categories, getCategory } from '../src/data/categories.js';
import { productSvgString } from '../src/lib/productSvg.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (process.env.SITE_URL || 'http://localhost:4173').replace(/\/$/, '');
const apiDir = join(root, 'public', 'api');
const imgDir = join(root, 'public', 'img', 'products');
rmSync(imgDir, { recursive: true, force: true });
mkdirSync(apiDir, { recursive: true });
mkdirSync(imgDir, { recursive: true });

const availability = (p) => (p.discontinued ? 'discontinued' : p.stock > 0 ? 'in_stock' : 'out_of_stock');

const items = products.map((p) => {
  writeFileSync(join(imgDir, `${p.slug}.svg`), productSvgString(p, 400));
  return {
    id: p.id, sku: p.sku, slug: p.slug, name: p.name, brand: p.brand,
    category: p.category, categoryName: getCategory(p.category).name, subcategory: p.subcategory,
    price: p.price, mrp: p.mrp, currency: 'INR', unit: p.unit,
    url: `/product/${p.slug}`, absoluteUrl: `${SITE_URL}/product/${p.slug}`,
    image: `/img/products/${p.slug}.svg`, absoluteImage: `${SITE_URL}/img/products/${p.slug}.svg`,
    availability: availability(p), stock: p.stock, discontinued: p.discontinued,
    tags: p.tags, rating: p.rating, reviewCount: p.reviewCount, description: p.description,
    variants: p.variants.map((v) => ({ id: v.id, sku: v.sku, label: v.label, price: v.price, currency: 'INR', inStock: v.stock > 0 })),
    allergens: p.allergens, origin: p.origin,
  };
});

writeFileSync(join(apiDir, 'products.json'), JSON.stringify({ generatedAt: new Date().toISOString(), siteUrl: SITE_URL, currency: 'INR', count: items.length, products: items }, null, 2));

const searchIndex = items.map((p) => ({
  sku: p.sku, name: p.name, brand: p.brand, category: p.category, subcategory: p.subcategory,
  price: p.price, currency: 'INR', url: p.url, image: p.image, availability: p.availability, tags: p.tags,
  keywords: [p.name, p.brand, p.categoryName, p.subcategory.replace(/-/g, ' '), ...p.tags].join(' ').toLowerCase(),
}));
writeFileSync(join(apiDir, 'search-index.json'), JSON.stringify({ count: searchIndex.length, categories: categories.map((c) => c.slug), items: searchIndex }));

console.log(`gen-api: ${items.length} products, ${items.length} images (SITE_URL=${SITE_URL})`);
