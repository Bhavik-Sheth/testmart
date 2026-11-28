import { createContext, useCallback, useContext, useMemo } from 'react';
import { bySku } from '../lib/catalogue.js';
import { getCategory } from '../data/categories.js';
import { KEYS } from '../lib/storage.js';
import { useToast } from '../components/Toast.jsx';
import { usePersistentState } from './usePersistentState.js';

const MarketListContext = createContext(null);
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const DEFAULT = { activeId: 'l-default', lists: [{ id: 'l-default', name: 'Weekly shop', items: [] }] };

// Item: { id, type: 'catalogue'|'text', sku?, text, qty, checked }
export const itemAisle = (item) => (item.type === 'catalogue' && bySku[item.sku] ? getCategory(bySku[item.sku].category).name : 'Other');
export const itemEstimate = (item) => (item.type === 'catalogue' && bySku[item.sku] ? bySku[item.sku].price * item.qty : 0);
export const listEstimate = (list) => list.items.reduce((s, i) => s + itemEstimate(i), 0);

export function MarketListProvider({ children }) {
  const [state, setState] = usePersistentState(KEYS.lists, DEFAULT);
  const { announce } = useToast();
  const lists = state.lists;
  const activeList = lists.find((l) => l.id === state.activeId) || lists[0];

  const patchList = useCallback((id, fn) => setState((s) => ({ ...s, lists: s.lists.map((l) => (l.id === id ? fn(l) : l)) })), [setState]);
  const createList = useCallback((name = 'New list') => { const id = `l-${uid()}`; setState((s) => ({ activeId: id, lists: [...s.lists, { id, name: name.trim() || 'New list', items: [] }] })); announce(`List ${name} created.`); return id; }, [setState, announce]);
  const renameList = useCallback((id, name) => patchList(id, (l) => ({ ...l, name: name.trim() || l.name })), [patchList]);
  const deleteList = useCallback((id) => setState((s) => { const rest = s.lists.filter((l) => l.id !== id); const next = rest.length ? rest : DEFAULT.lists; return { activeId: next.find((l) => l.id === s.activeId)?.id || next[0].id, lists: next }; }), [setState]);
  const setActive = useCallback((id) => setState((s) => ({ ...s, activeId: id })), [setState]);
  // addItem(listId, { sku } | { text }, qty = 1)
  const addItem = useCallback((listId, entry, qty = 1) => {
    const id = listId || activeList.id;
    patchList(id, (l) => {
      if (entry.sku) {
        const ex = l.items.find((i) => i.sku === entry.sku);
        if (ex) return { ...l, items: l.items.map((i) => (i === ex ? { ...i, qty: i.qty + qty } : i)) };
        return { ...l, items: [...l.items, { id: uid(), type: 'catalogue', sku: entry.sku, text: bySku[entry.sku]?.name || entry.sku, qty, checked: false }] };
      }
      const text = (entry.text || '').trim();
      if (!text) return l;
      return { ...l, items: [...l.items, { id: uid(), type: 'text', text, qty, checked: false }] };
    });
    announce('Item added to your market list.');
  }, [patchList, activeList, announce]);
  const toggleItem = useCallback((listId, itemId) => patchList(listId, (l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, checked: !i.checked } : i)) })), [patchList]);
  const updateItem = useCallback((listId, itemId, patch) => patchList(listId, (l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) })), [patchList]);
  const removeItem = useCallback((listId, itemId) => patchList(listId, (l) => ({ ...l, items: l.items.filter((i) => i.id !== itemId) })), [patchList]);
  const clearChecked = useCallback((listId) => patchList(listId, (l) => ({ ...l, items: l.items.filter((i) => !i.checked) })), [patchList]);

  const value = useMemo(() => ({ lists, activeList, activeId: activeList.id, createList, renameList, deleteList, setActive, addItem, toggleItem, updateItem, removeItem, clearChecked, itemAisle, itemEstimate, listEstimate, totalItems: lists.reduce((s, l) => s + l.items.length, 0) }),
    [lists, activeList, createList, renameList, deleteList, setActive, addItem, toggleItem, updateItem, removeItem, clearChecked]);
  return <MarketListContext.Provider value={value}>{children}</MarketListContext.Provider>;
}
export const useMarketList = () => useContext(MarketListContext);
