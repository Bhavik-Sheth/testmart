import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, Breadcrumbs } from '../components';
import { useMarketList, useCart } from '../state';
import { usePageMeta, searchProducts, getProductBySku, formatINR, pluralize } from '../lib';
import '../styles/pages/MarketList.css';

export default function MarketList() {
  usePageMeta('Market List', 'Build shopping lists with free-text and catalogue items, group them by aisle, check them off, estimate the total and add everything to your cart.');
  const ml = useMarketList();
  const cart = useCart();
  const { lists, activeList, activeId } = ml;
  const [newName, setNewName] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState('');
  const [text, setText] = useState('');
  const [textQty, setTextQty] = useState(1);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(true);
  const [msg, setMsg] = useState('');

  const results = useMemo(() => (q.trim().length >= 2 ? searchProducts(q, { limit: 6 }) : []), [q]);
  const items = activeList.items;
  const matched = items.filter((i) => i.type === 'catalogue' && !i.checked);
  const groups = useMemo(() => {
    if (!group) return [['All items', items]];
    const m = {};
    items.forEach((i) => { const a = ml.itemAisle(i); (m[a] = m[a] || []).push(i); });
    return Object.entries(m).sort((a, b) => (a[0] === 'Other') - (b[0] === 'Other') || a[0].localeCompare(b[0]));
  }, [items, group, ml]);

  const addText = (e) => { e.preventDefault(); if (!text.trim()) return; ml.addItem(activeId, { text }, Number(textQty) || 1); setText(''); setTextQty(1); };
  const addAll = () => {
    let n = 0;
    matched.forEach((i) => { const p = getProductBySku(i.sku); if (p && cart.add(p, i.qty).ok) n += 1; });
    setMsg(n ? `Added ${pluralize(n, 'item')} to your cart.` : 'No matching items could be added (they may be out of stock or discontinued).');
  };
  const doneCount = items.filter((i) => i.checked).length;

  return (
    <div className="container page ml-page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Market List' }]} />
      <header className="page__head ml-no-print">
        <h1>Market List</h1>
        <p className="page__lead">Plan your shop. Keep several lists, mix free-text notes with catalogue items, tick things off as you go and send the lot to your cart.</p>
      </header>

      <div className="ml-layout">
        <aside className="ml-lists ml-no-print" aria-label="Your lists">
          <h2 className="ml-h2">Your lists</h2>
          <ul className="ml-list-tabs" data-testid="ml-lists">
            {lists.map((l) => (
              <li key={l.id}>
                <button type="button" className={`ml-list-btn${l.id === activeId ? ' is-active' : ''}`} aria-pressed={l.id === activeId} data-testid={`ml-select-${l.id}`}
                  onClick={() => { ml.setActive(l.id); setRenaming(false); }}>
                  <span>{l.name}</span><span className="badge badge--muted">{l.items.length}</span>
                </button>
              </li>
            ))}
          </ul>
          <form className="ml-create" onSubmit={(e) => { e.preventDefault(); ml.createList(newName); setNewName(''); }}>
            <label htmlFor="ml-new-name" className="field__label">New list name</label>
            <div className="row">
              <input id="ml-new-name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Diwali party" data-testid="ml-new-name" className="grow" />
              <button className="btn btn--primary" type="submit" data-testid="ml-create">Create</button>
            </div>
          </form>
        </aside>

        <section className="ml-main" aria-labelledby="ml-active-title">
          <div className="ml-head">
            {renaming ? (
              <form className="row" onSubmit={(e) => { e.preventDefault(); ml.renameList(activeId, renameVal); setRenaming(false); }}>
                <label htmlFor="ml-rename" className="sr-only">List name</label>
                <input id="ml-rename" value={renameVal} onChange={(e) => setRenameVal(e.target.value)} data-testid="ml-rename-input" className="grow" />
                <button className="btn btn--primary btn--sm" type="submit" data-testid="ml-rename-save">Save</button>
                <button className="btn btn--ghost btn--sm" type="button" onClick={() => setRenaming(false)}>Cancel</button>
              </form>
            ) : (
              <div className="row row--between">
                <h2 id="ml-active-title" className="ml-h2" data-testid="ml-active-name">{activeList.name}</h2>
                <div className="row ml-no-print">
                  <button className="btn btn--outline btn--sm" type="button" data-testid="ml-rename" onClick={() => { setRenameVal(activeList.name); setRenaming(true); }}>Rename</button>
                  <button className="btn btn--danger btn--sm" type="button" data-testid="ml-delete"
                    onClick={() => { if (window.confirm(`Delete the list "${activeList.name}"?`)) ml.deleteList(activeId); }}>Delete list</button>
                </div>
              </div>
            )}
          </div>

          <div className="ml-add ml-no-print">
            <form className="ml-add__text" onSubmit={addText} aria-label="Add a free-text item">
              <label htmlFor="ml-text" className="field__label">Add an item (free text)</label>
              <div className="row">
                <input id="ml-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Fresh coriander" className="grow" data-testid="ml-text-input" />
                <label htmlFor="ml-text-qty" className="sr-only">Quantity</label>
                <input id="ml-text-qty" type="number" min="1" max="99" value={textQty} onChange={(e) => setTextQty(e.target.value)} className="ml-qty-input" data-testid="ml-text-qty" />
                <button className="btn btn--primary" type="submit" data-testid="ml-text-add">Add</button>
              </div>
            </form>
            <div className="ml-add__search">
              <label htmlFor="ml-search" className="field__label">Search the catalogue</label>
              <input id="ml-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, e.g. basmati" data-testid="ml-search" />
              {q.trim().length >= 2 && (
                <ul className="ml-results" data-testid="ml-results" aria-label="Search results">
                  {results.length === 0 && <li className="muted small">No products match "{q}".</li>}
                  {results.map((p) => (
                    <li key={p.sku}>
                      <span className="grow">{p.name} <span className="muted small">({formatINR(p.price)}/{p.unit})</span></span>
                      <button type="button" className="btn btn--outline btn--sm" data-testid={`ml-add-${p.sku}`} onClick={() => { ml.addItem(activeId, { sku: p.sku }, 1); }}>Add</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {items.length === 0 ? (
            <EmptyState icon="📝" title="This list is empty" message="Add a note above or search the catalogue to start building your list." actionLabel="Browse the shop" actionTo="/shop" testId="ml-empty" />
          ) : (
            <>
              <div className="ml-toolbar ml-no-print row row--between">
                <label className="check"><input type="checkbox" checked={group} onChange={(e) => setGroup(e.target.checked)} data-testid="ml-group-toggle" /> Group by aisle</label>
                <div className="row">
                  <button className="btn btn--outline btn--sm" type="button" onClick={() => ml.clearChecked(activeId)} disabled={!doneCount} data-testid="ml-clear-checked">Clear checked ({doneCount})</button>
                  <button className="btn btn--outline btn--sm" type="button" onClick={() => window.print()} data-testid="ml-print">Print list</button>
                </div>
              </div>
              <h2 className="ml-print-title">{activeList.name}</h2>
              {groups.map(([aisle, list]) => (
                <section key={aisle} className="ml-group" aria-label={aisle}>
                  {group && <h3 className="ml-group__title">{aisle}</h3>}
                  <ul className="ml-items">
                    {list.map((i) => (
                      <li key={i.id} className={`ml-item${i.checked ? ' is-done' : ''}`} data-testid={`ml-item-${i.id}`}>
                        <label className="check ml-item__label">
                          <input type="checkbox" checked={i.checked} onChange={() => ml.toggleItem(activeId, i.id)} data-testid={`ml-check-${i.id}`} />
                          <span className="ml-item__text">{i.type === 'catalogue' ? <Link to={`/product/${getProductBySku(i.sku)?.slug}`}>{i.text}</Link> : i.text}</span>
                        </label>
                        <span className="ml-item__est muted small">{i.type === 'catalogue' ? formatINR(ml.itemEstimate(i)) : 'no price'}</span>
                        <span className="ml-item__qty ml-no-print">
                          <button type="button" className="icon-btn" aria-label={`Decrease quantity of ${i.text}`} onClick={() => ml.updateItem(activeId, i.id, { qty: Math.max(1, i.qty - 1) })}>−</button>
                          <span data-testid={`ml-qty-${i.id}`} aria-live="polite">{i.qty}</span>
                          <button type="button" className="icon-btn" aria-label={`Increase quantity of ${i.text}`} onClick={() => ml.updateItem(activeId, i.id, { qty: Math.min(99, i.qty + 1) })}>+</button>
                        </span>
                        <span className="ml-print-qty">× {i.qty}</span>
                        <button type="button" className="icon-btn ml-no-print" aria-label={`Remove ${i.text}`} data-testid={`ml-remove-${i.id}`} onClick={() => ml.removeItem(activeId, i.id)}>×</button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <div className="panel ml-summary">
                <div className="row row--between"><span>{pluralize(items.length, 'item')}, {doneCount} checked</span>
                  <strong data-testid="ml-estimate">Estimated total: {formatINR(ml.listEstimate(activeList))}</strong></div>
                <p className="muted small">Estimate covers catalogue items only, at current prices. Free-text items are not priced.</p>
                <div className="ml-no-print row">
                  <button type="button" className="btn btn--primary" onClick={addAll} disabled={!matched.length} data-testid="ml-add-all">Add all matched items to cart ({matched.length})</button>
                  <Link to="/cart" className="btn btn--ghost">View cart</Link>
                </div>
                {msg && <p role="status" className="alert alert--info" data-testid="ml-msg">{msg}</p>}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
