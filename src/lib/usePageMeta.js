import { useEffect } from 'react';

// usePageMeta(title, description, jsonLd?)
//  - sets document.title to "<title> | Larder & Lane Market" (pass {raw:true} style by giving a title containing '|' to skip suffix)
//  - sets <meta name="description">
//  - jsonLd: object or array of objects, injected as <script type="application/ld+json" data-page-jsonld> and removed on unmount
const SUFFIX = 'Larder & Lane Market';

export function usePageMeta(title, description, jsonLd) {
  useEffect(() => {
    document.title = !title ? SUFFIX : title.includes(SUFFIX) ? title : `${title} | ${SUFFIX}`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'description'); document.head.appendChild(meta); }
    if (description) meta.setAttribute('content', description);
  }, [title, description]);

  const ldString = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    if (!ldString) return undefined;
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-page-jsonld', '');
    s.text = ldString;
    document.head.appendChild(s);
    return () => { s.remove(); };
  }, [ldString]);
}

// Builders for structured data
export function productJsonLd(p, origin = typeof window !== 'undefined' ? window.location.origin : '') {
  return {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, description: p.description, brand: { '@type': 'Brand', name: p.brand },
    url: `${origin}/product/${p.slug}`,
    offers: { '@type': 'Offer', price: String(p.price), priceCurrency: 'INR', availability: p.stock > 0 && !p.discontinued ? 'https://schema.org/InStock' : p.discontinued ? 'https://schema.org/Discontinued' : 'https://schema.org/OutOfStock', url: `${origin}/product/${p.slug}` },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: String(p.rating), reviewCount: String(p.reviewCount) },
  };
}
export function faqJsonLd(faqs) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) };
}
export function breadcrumbJsonLd(items, origin = typeof window !== 'undefined' ? window.location.origin : '') {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: it.to ? `${origin}${it.to}` : undefined })) };
}
