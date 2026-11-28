import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { bySku, unitPricing, hasVariants } from '../lib/catalogue.js';
import { applyPromo, computeTotals } from '../lib/promo.js';
import { formatINR } from '../lib/format.js';
import { KEYS } from '../lib/storage.js';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from './AuthContext.jsx';
import { useOrders } from './OrdersContext.jsx';
import { usePersistentState } from './usePersistentState.js';

const CartContext = createContext(null);
export const MAX_LINE_QTY = 20;
const lineKey = (sku, variantId) => `${sku}${variantId ? `::${variantId}` : ''}`;

export function CartProvider({ children }) {
  const [items, setItems] = usePersistentState(KEYS.cart, []); // [{sku, variantId, qty}]
  const [promoCode, setPromoCode] = usePersistentState(KEYS.promo, null);
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const { user } = useAuth();
  const { ordersForUser } = useOrders();
  const { toast, announce } = useToast();

  const lines = useMemo(() => items.map((it) => {
    const product = bySku[it.sku];
    if (!product) return null;
    const u = unitPricing(product, it.variantId);
    return { key: lineKey(it.sku, it.variantId), sku: it.sku, variantId: it.variantId || null, product, qty: it.qty, price: u.price, mrp: u.mrp, label: u.label, stock: u.stock, lineTotal: u.price * it.qty };
  }).filter(Boolean), [items]);

  const orderCount = user ? ordersForUser(user.email).length : 0;
  const totals = useMemo(() => computeTotals(lines, { promoCode, user, method: deliveryMethod, orderCount }), [lines, promoCode, user, deliveryMethod, orderCount]);
  const promoError = promoCode && totals.promo && !totals.promo.ok ? totals.promo.error : '';
  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);

  // add(skuOrProduct, qty = 1, variantId?) -> { ok, reason? }
  const add = useCallback((skuOrProduct, qty = 1, variantId = null) => {
    const product = typeof skuOrProduct === 'string' ? bySku[skuOrProduct] : skuOrProduct;
    if (!product) return { ok: false, reason: 'not-found' };
    if (product.discontinued) { announce(`${product.name} is discontinued and cannot be added.`); return { ok: false, reason: 'discontinued' }; }
    const vId = hasVariants(product) ? (variantId || product.variants[0].id) : null;
    const u = unitPricing(product, vId);
    if (u.stock <= 0) { announce(`${product.name} is out of stock.`); return { ok: false, reason: 'out-of-stock' }; }
    const limit = product.price === 0 ? 1 : Math.min(u.stock, MAX_LINE_QTY);
    const k = lineKey(product.sku, vId);
    const have = items.find((i) => lineKey(i.sku, i.variantId) === k)?.qty || 0;
    const next = Math.min(limit, have + qty);
    const added = next - have;
    const label = u.label && vId ? ` (${u.label})` : '';
    if (added <= 0) { announce(`Maximum quantity for ${product.name} already in cart.`); toast(`Maximum quantity reached for ${product.name}`); return { ok: false, reason: 'max-qty' }; }
    setItems((cur) => {
      const idx = cur.findIndex((i) => lineKey(i.sku, i.variantId) === k);
      if (idx >= 0) return cur.map((i, n) => (n === idx ? { ...i, qty: next } : i));
      return [...cur, { sku: product.sku, variantId: vId, qty: next }];
    });
    toast(`Added ${product.name}${label} to cart`, { type: 'success' });
    announce(`${product.name}${label} added to cart.`);
    return { ok: true };
  }, [items, setItems, toast, announce]);

  const update = useCallback((key, qty) => {
    setItems((cur) => cur.map((i) => {
      if (lineKey(i.sku, i.variantId) !== key) return i;
      const u = unitPricing(bySku[i.sku], i.variantId);
      const limit = bySku[i.sku].price === 0 ? 1 : Math.min(u.stock, MAX_LINE_QTY);
      return { ...i, qty: Math.max(1, Math.min(limit, qty)) };
    }));
    announce('Cart updated.');
  }, [setItems, announce]);

  const remove = useCallback((key) => {
    const l = lines.find((x) => x.key === key);
    setItems((cur) => cur.filter((i) => lineKey(i.sku, i.variantId) !== key));
    if (l) { toast(`Removed ${l.product.name} from cart`); announce(`${l.product.name} removed from cart.`); }
  }, [lines, setItems, toast, announce]);

  const clear = useCallback(() => { setItems([]); setPromoCode(null); announce('Cart emptied.'); }, [setItems, setPromoCode, announce]);

  // applyCode('FRESH10') -> result of applyPromo. Only valid codes are stored (one code per order).
  const applyCode = useCallback((code) => {
    const res = applyPromo(lines, code, user, { orderCount });
    if (res.ok) { setPromoCode(res.code); announce(res.message); } else announce(res.error);
    return res;
  }, [lines, user, orderCount, setPromoCode, announce]);
  const removeCode = useCallback(() => { setPromoCode(null); announce('Promo code removed.'); }, [setPromoCode, announce]);

  const value = useMemo(() => ({
    items, lines, count, totals, promoCode, promoError, deliveryMethod, setDeliveryMethod,
    add, update, remove, clear, applyCode, removeCode, formatINR,
    inCart: (sku) => items.some((i) => i.sku === sku),
  }), [items, lines, count, totals, promoCode, promoError, deliveryMethod, add, update, remove, clear, applyCode, removeCode]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
