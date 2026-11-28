import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import CookieBanner from './CookieBanner.jsx';

// Route shell: skip link, header, <main id="main">, footer, cookie banner. Scrolls to top on navigation (or to #hash).
export default function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <a href="#main" className="skip-link" data-testid="skip-link">Skip to main content</a>
      <Header />
      <main id="main" tabIndex={-1} className="site-main" data-testid="main">
        <Outlet />
      </main>
      <Footer />
      <CookieBanner />
    </>
  );
}
