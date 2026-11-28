import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const Product = lazy(() => import('./pages/Product.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const TrackOrder = lazy(() => import('./pages/TrackOrder.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'));
const MarketList = lazy(() => import('./pages/MarketList.jsx'));
const Deals = lazy(() => import('./pages/Deals.jsx'));
const Recipes = lazy(() => import('./pages/Recipes.jsx'));
const RecipeDetail = lazy(() => import('./pages/RecipeDetail.jsx'));
const Stores = lazy(() => import('./pages/Stores.jsx'));
const Help = lazy(() => import('./pages/Help.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Policies = lazy(() => import('./pages/Policies.jsx'));
const Lab = lazy(() => import('./pages/Lab.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function Loading() {
  return <div className="container page page--loading" role="status" aria-live="polite" data-testid="page-loading">Loading…</div>;
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="shop/:category" element={<Shop />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="track-order" element={<TrackOrder />} />
          <Route path="account" element={<Account />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="market-list" element={<MarketList />} />
          <Route path="deals" element={<Deals />} />
          <Route path="recipes" element={<Recipes />} />
          <Route path="recipes/:slug" element={<RecipeDetail />} />
          <Route path="stores" element={<Stores />} />
          <Route path="help" element={<Help />} />
          <Route path="contact" element={<Contact />} />
          <Route path="policies" element={<Policies />} />
          <Route path="policies/:slug" element={<Policies />} />
          <Route path="lab" element={<Lab />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
