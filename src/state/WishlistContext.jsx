import { createContext, useCallback, useContext, useMemo } from 'react';
import { bySku } from '../lib/catalogue.js';
import { KEYS } from '../lib/storage.js';
import { useToast } from '../components/Toast.jsx';
import { usePersistentState } from './usePersistentState.js';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [skus, setSkus] = usePersistentState(KEYS.wishlist, []);
  const { toast, announce } = useToast();
  const has = useCallback((sku) => skus.includes(sku), [skus]);
  const add = useCallback((sku) => { setSkus((c) => (c.includes(sku) ? c : [...c, sku])); announce(`${bySku[sku]?.name || 'Item'} added to wishlist.`); toast('Saved to wishlist'); }, [setSkus, toast, announce]);
  const remove = useCallback((sku) => { setSkus((c) => c.filter((s) => s !== sku)); announce(`${bySku[sku]?.name || 'Item'} removed from wishlist.`); }, [setSkus, announce]);
  const toggle = useCallback((sku) => (skus.includes(sku) ? remove(sku) : add(sku)), [skus, add, remove]);
  const clear = useCallback(() => setSkus([]), [setSkus]);
  const setAll = useCallback((list) => setSkus(list.filter((s) => bySku[s])), [setSkus]);
  const products = useMemo(() => skus.map((s) => bySku[s]).filter(Boolean), [skus]);
  const shareUrl = useMemo(() => `${typeof window !== 'undefined' ? window.location.origin : ''}/wishlist?items=${skus.join(',')}`, [skus]);
  const value = useMemo(() => ({ skus, products, count: products.length, has, add, remove, toggle, clear, setAll, shareUrl }), [skus, products, has, add, remove, toggle, clear, setAll, shareUrl]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
export const useWishlist = () => useContext(WishlistContext);
