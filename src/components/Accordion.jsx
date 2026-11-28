import { useId, useState } from 'react';

// <Accordion items={[{id, title, content}]} multiple defaultOpen={['a']} testId="faq" />
// Collapsed content is NOT rendered in the DOM until opened (hidden-until-expanded).
export default function Accordion({ items, multiple = true, defaultOpen = [], testId = 'accordion', headingLevel = 3 }) {
  const base = useId();
  const [open, setOpen] = useState(defaultOpen);
  const toggle = (id) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : multiple ? [...o, id] : [id]));
  const H = `h${headingLevel}`;
  return (
    <div className="accordion" data-testid={testId}>
      {items.map((it) => {
        const isOpen = open.includes(it.id);
        return (
          <div key={it.id} className={`accordion__item${isOpen ? ' is-open' : ''}`} data-testid={`${testId}-item-${it.id}`}>
            <H className="accordion__heading">
              <button type="button" className="accordion__trigger" id={`${base}-t-${it.id}`} aria-expanded={isOpen} aria-controls={`${base}-p-${it.id}`}
                data-testid={`${testId}-trigger-${it.id}`} onClick={() => toggle(it.id)}>
                <span>{it.title}</span><span className="accordion__chevron" aria-hidden="true">▾</span>
              </button>
            </H>
            {isOpen && (
              <div className="accordion__panel" role="region" id={`${base}-p-${it.id}`} aria-labelledby={`${base}-t-${it.id}`} data-testid={`${testId}-panel-${it.id}`}>{it.content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
