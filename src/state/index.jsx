import { ToastProvider } from '../components/Toast.jsx';
import { ThemeProvider } from './ThemeContext.jsx';
import { AuthProvider } from './AuthContext.jsx';
import { OrdersProvider } from './OrdersContext.jsx';
import { CartProvider } from './CartContext.jsx';
import { WishlistProvider } from './WishlistContext.jsx';
import { MarketListProvider } from './MarketListContext.jsx';

export { useTheme } from './ThemeContext.jsx';
export { useAuth } from './AuthContext.jsx';
export { useOrders } from './OrdersContext.jsx';
export { useCart, MAX_LINE_QTY } from './CartContext.jsx';
export { useWishlist } from './WishlistContext.jsx';
export { useMarketList, itemAisle, itemEstimate, listEstimate } from './MarketListContext.jsx';
export { useToast } from '../components/Toast.jsx';

export function AppProviders({ children }) {
  return (
    <ThemeProvider><ToastProvider><AuthProvider><OrdersProvider><CartProvider><WishlistProvider><MarketListProvider>
      {children}
    </MarketListProvider></WishlistProvider></CartProvider></OrdersProvider></AuthProvider></ToastProvider></ThemeProvider>
  );
}
