// Generates public/sitemap.xml (every route, product, category, subcategory-less, recipe, policy) and updates robots.txt.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products } from '../src/data/products.js';
import { categories } from '../src/data/categories.js';
import { recipes } from '../src/data/recipes.js';
import { policies } from '../src/data/policies.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (process.env.SITE_URL || 'http://localhost:4173').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

const entries = [];
const add = (path, priority = '0.5', changefreq = 'weekly') => entries.push({ path, priority, changefreq });

[['/', '1.0', 'daily'], ['/shop', '0.9', 'daily'], ['/cart', '0.3'], ['/checkout', '0.3'], ['/track-order', '0.4'], ['/account', '0.4'], ['/wishlist', '0.3'],
  ['/market-list', '0.5'], ['/deals', '0.8', 'daily'], ['/recipes', '0.7'], ['/stores', '0.6'], ['/help', '0.7'], ['/contact', '0.6'], ['/policies', '0.6'], ['/lab', '0.2']]
  .forEach(([p, pr, cf]) => add(p, pr, cf));
categories.forEach((c) => add(`/shop/${c.slug}`, '0.8', 'daily'));
products.forEach((p) => add(`/product/${p.slug}`, p.discontinued ? '0.3' : '0.6'));
recipes.forEach((r) => add(`/recipes/${r.slug}`, '0.6'));
policies.forEach((p) => add(`/policies/${p.slug}`, '0.5', 'monthly'));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
  .map((e) => `  <url><loc>${esc(SITE_URL + encodeURI(e.path))}</loc><lastmod>${today}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`)
  .join('\n')}\n</urlset>\n`;
writeFileSync(join(root, 'public', 'sitemap.xml'), xml);
writeFileSync(join(root, 'public', 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`gen-sitemap: ${entries.length} URLs (SITE_URL=${SITE_URL})`);
