import { useId, useState } from 'react';

// <Tabs tabs={[{id:'a', label:'Details', content: <X/>}, ...]} defaultId="a" testId="product-tabs" />
// Only the active panel is rendered in the DOM. Arrow keys / Home / End move between tabs.
export default function Tabs({ tabs, defaultId, onChange, testId = 'tabs', label = 'Sections' }) {
  const base = useId();
  const [active, setActive] = useState(defaultId || tabs[0]?.id);
  const select = (id) => { setActive(id); onChange?.(id); };
  const onKey = (e, i) => {
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    if (n != null) { e.preventDefault(); select(tabs[n].id); document.getElementById(`${base}-tab-${tabs[n].id}`)?.focus(); }
  };
  const current = tabs.find((t) => t.id === active) || tabs[0];
  return (
    <div className="tabs" data-testid={testId}>
      <div className="tabs__list" role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button key={t.id} id={`${base}-tab-${t.id}`} role="tab" type="button" className={`tabs__tab${t.id === current.id ? ' is-active' : ''}`}
            aria-selected={t.id === current.id} aria-controls={`${base}-panel-${t.id}`} tabIndex={t.id === current.id ? 0 : -1}
            data-testid={`${testId}-tab-${t.id}`} onClick={() => select(t.id)} onKeyDown={(e) => onKey(e, i)}>{t.label}</button>
        ))}
      </div>
      <div className="tabs__panel" role="tabpanel" id={`${base}-panel-${current.id}`} aria-labelledby={`${base}-tab-${current.id}`} tabIndex={0} data-testid={`${testId}-panel-${current.id}`}>
        {current.content}
      </div>
    </div>
  );
}
