// Deterministic inline SVG product placeholders. No external images. Pure string output (Node + browser).
import { hash } from './utils.js';

function shade(hex, amt) {
  const n = parseInt(hex.replace('#', ''), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const SHAPES = {
  produce: (c) => `<circle cx="100" cy="104" r="44" fill="${c}"/><path d="M100 60c4-18 18-26 32-24-2 16-14 26-32 24z" fill="#3f8f4a"/><ellipse cx="84" cy="92" rx="10" ry="16" fill="#fff" opacity=".22"/>`,
  'dairy-eggs': (c) => `<rect x="68" y="58" width="64" height="94" rx="10" fill="#fff"/><path d="M68 58l32-22 32 22z" fill="${c}"/><rect x="68" y="92" width="64" height="30" fill="${c}" opacity=".85"/><circle cx="100" cy="107" r="9" fill="#fff" opacity=".8"/>`,
  bakery: (c) => `<path d="M46 118c0-34 24-54 54-54s54 20 54 54c0 10-6 16-16 16H62c-10 0-16-6-16-16z" fill="${c}"/><path d="M72 84c6 6 12 6 18 0M100 80c6 6 12 6 18 0" stroke="#fff" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>`,
  pantry: (c) => `<rect x="62" y="44" width="76" height="14" rx="5" fill="#6b4a2a"/><rect x="58" y="58" width="84" height="94" rx="16" fill="${c}"/><rect x="72" y="84" width="56" height="40" rx="6" fill="#fff" opacity=".85"/><rect x="80" y="94" width="40" height="5" rx="2" fill="${c}"/><rect x="80" y="106" width="28" height="5" rx="2" fill="${c}" opacity=".6"/>`,
  beverages: (c) => `<rect x="88" y="34" width="24" height="22" rx="4" fill="#444"/><path d="M84 56h32l12 24v62c0 8-6 14-14 14H86c-8 0-14-6-14-14V80z" fill="${c}"/><rect x="76" y="96" width="48" height="34" rx="6" fill="#fff" opacity=".85"/>`,
  snacks: (c) => `<path d="M58 44h84l-6 108H64z" fill="${c}"/><path d="M58 44h84v14H58z" fill="#000" opacity=".15"/><circle cx="100" cy="100" r="22" fill="#fff" opacity=".85"/><path d="M90 100h20M100 90v20" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  household: (c) => `<rect x="76" y="64" width="48" height="88" rx="12" fill="${c}"/><rect x="84" y="40" width="32" height="24" rx="4" fill="#4a4f57"/><path d="M116 46h26v10h-26z" fill="#4a4f57"/><rect x="84" y="92" width="32" height="30" rx="6" fill="#fff" opacity=".85"/>`,
  kitchenware: (c) => `<ellipse cx="100" cy="78" rx="52" ry="14" fill="${shade(c, 30)}"/><path d="M48 78v40c0 14 24 26 52 26s52-12 52-26V78c0 14-24 22-52 22S48 92 48 78z" fill="${c}"/><rect x="148" y="86" width="30" height="9" rx="4" fill="#4a4f57"/><rect x="22" y="86" width="30" height="9" rx="4" fill="#4a4f57"/>`,
};

export function productSvgInner({ name = '', color = '#8fb36a', category = 'pantry', id = 'x' }) {
  const h = hash(name);
  const gid = `g${h.toString(36)}`;
  const light = shade(color, 70), dark = shade(color, -40);
  const draw = (SHAPES[category] || SHAPES.pantry)(color);
  const dots = [0, 1, 2].map((i) => `<circle cx="${20 + ((h >> (i * 4)) % 160)}" cy="${14 + ((h >> (i * 3 + 2)) % 40)}" r="${6 + (i * 3)}" fill="#fff" opacity=".18"/>`).join('');
  const label = name.replace(/\s*[(/].*$/, '').split(/\s+/).slice(0, 2).join(' ').slice(0, 16);
  return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}" stop-opacity=".55"/><stop offset="1" stop-color="${dark}" stop-opacity=".35"/></linearGradient></defs>`
    + `<rect width="200" height="200" fill="${shade(color, 95)}"/><rect width="200" height="200" fill="url(#${gid})"/>${dots}`
    + `<ellipse cx="100" cy="162" rx="52" ry="7" fill="#000" opacity=".12"/>${draw}`
    + `<text x="100" y="186" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="${dark}">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
}

export function productSvgString(p, size = 200) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="${String(p.name).replace(/"/g, '&quot;').replace(/&/g, '&amp;')}">${productSvgInner(p)}</svg>`;
}
export const productSvgDataUri = (p) => `data:image/svg+xml;utf8,${encodeURIComponent(productSvgString(p))}`;
