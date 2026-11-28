import { productSvgInner } from '../lib/productSvg.js';

// <ProductImage product={p} size={200} className="" />  or  <ProductImage name="X" color="#abc" category="pantry" />
// Renders a deterministic inline SVG (no network requests). Decorative when `decorative` is true.
export default function ProductImage({ product, name, color, category, className = '', decorative = false, size }) {
  const n = product?.name || name || 'Product';
  const c = product?.color || color || '#8fb36a';
  const cat = product?.category || category || 'pantry';
  const inner = productSvgInner({ name: n, color: c, category: cat });
  return (
    <svg
      className={`product-image ${className}`}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role={decorative ? 'presentation' : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : n}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
