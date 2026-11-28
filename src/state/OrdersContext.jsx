import { createContext, useCallback, useContext, useMemo } from 'react';
import { hardcodedOrders } from '../data/orders.js';
import { KEYS, load, save } from '../lib/storage.js';
import { usePersistentState } from './usePersistentState.js';

const OrdersContext = createContext(null);
const eq = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

export function OrdersProvider({ children }) {
  const [placed, setPlaced] = usePersistentState(KEYS.orders, []);

  // order: { email, items:[{sku,variantId?,name,price,qty,unit}], subtotal, discount, promo, deliveryFee, total, address, slot, slotDay, payment:{method,detail}, deliveryMethod }
  const placeOrder = useCallback((order) => {
    const seq = (load(KEYS.orderSeq, 30000) || 30000) + 1;
    save(KEYS.orderSeq, seq);
    const now = new Date().toISOString();
    const full = { note: '', ...order, id: `LL-${seq}`, status: 'placed', placedAt: now, timeline: [{ status: 'placed', label: 'Order placed', at: now }] };
    setPlaced((p) => [full, ...p]);
    return full;
  }, [setPlaced]);

  const allOrders = useMemo(() => [...placed, ...hardcodedOrders], [placed]);
  // Tracking: both id and email must match.
  const findOrder = useCallback((id, email) => allOrders.find((o) => eq(o.id, id) && eq(o.email, email)) || null, [allOrders]);
  const ordersForUser = useCallback((email) => (email ? allOrders.filter((o) => eq(o.email, email)) : []), [allOrders]);

  const value = useMemo(() => ({ placedOrders: placed, placeOrder, findOrder, ordersForUser }), [placed, placeOrder, findOrder, ordersForUser]);
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}
export const useOrders = () => useContext(OrdersContext);
