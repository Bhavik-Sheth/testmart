# FOUNDATION.md: guide for page builders

Stack: Vite + React 18 + react-router-dom v6, plain CSS. Read `SPEC.md` first. This file documents what the foundation gives you. Do not edit foundation files (components, state, data, lib, styles/base.css, App.jsx); ask for changes instead. Your page is a default-exported component in `src/pages/<Name>.jsx` (stubs exist, replace them). Page CSS: `src/styles/pages/<Name>.css`, imported by the page.

Every page should: wrap content in `<div className="container page">`, have one `<h1>`, call `usePageMeta(title, description[, jsonLd])`.

## Hard rules
- Never render store `phone`, `lat`, `lng` (doc-only facts). Do not state: MEMBERS15 max discount, Lane Club birthday/referral bonuses, grievance officer, data retention, governing law, delivery attempts, 24h damage report, food-safety helpline.
- Keep bottom-right 120x120px clear (only /lab may use it). Toasts and cookie banner sit bottom-left.
- Currency: always `formatINR()`. Product price 0 renders "Free" (`<Price>` does it).

## Routes (in App.jsx, all lazy)
`/`, `/shop`, `/shop/:category`, `/product/:slug`, `/cart`, `/checkout`, `/track-order`, `/account`, `/wishlist`, `/market-list`, `/deals`, `/recipes`, `/recipes/:slug`, `/stores`, `/help`, `/contact`, `/policies`, `/policies/:slug`, `/lab`, `*`.
Shop and Policies each handle both of their routes (`useParams()`; no param = hub). Policy slugs: `shipping returns refunds privacy terms allergens loyalty accessibility`.

### URL conventions for /shop (contract between Shop and everything linking to it)
`?q=` text search, `?sub=<subcategory slug>`, `?tags=organic,vegan` (comma list, all must match), `?min=` `?max=` price, `?instock=1`, `?sale=1`, `?sort=featured|price-asc|price-desc|rating|discount|name`, `?page=`. Category is the path segment. Header search goes to `/shop?q=...`; mega menu links to `/shop/<cat>?sub=<sub>`. Wishlist share link: `/wishlist?items=SKU1,SKU2` (use `useWishlist().shareUrl`, read `items` param on load).

## Components (`import { X } from '../components'` or from `../components/X.jsx`)
| Component | Props | Notes / testids |
|---|---|---|
| `Layout` | none | Route shell (already in App). `<main id="main">`. |
| `ProductCard` | `product` | `product-card-<sku>`, `add-to-cart-<sku>` (single-variant, in stock), `view-<sku>` (variants / OOS / discontinued), `wishlist-toggle-<sku>`. |
| `ProductImage` | `product` or `name,color,category`; `className`, `decorative`, `size` | inline SVG, fills its container. |
| `Price` | `price, mrp, size('sm'|'md'|'lg'), from` | `price`, `price-now`, `price-mrp`, `price-off`. |
| `Rating` | `value, count, size` | accessible stars. |
| `Breadcrumbs` | `items=[{label,to?}]` | last item is current page. |
| `QuantityStepper` | `value,onChange,min=1,max=20,label,testId='qty',size,disabled` | `<testId>-dec/-input/-inc`. Use `qty-<sku>` style ids. |
| `EmptyState` | `icon,title,message,actionLabel,actionTo,onAction,children,testId` | |
| `Modal` | `open,onClose,title,children,footer,size('sm'|'md'|'lg'),testId` | portal, focus trap, Esc; `<testId>`, `<testId>-close`. |
| `Tabs` | `tabs=[{id,label,content}],defaultId,onChange,testId,label` | inactive panels not in DOM. |
| `Accordion` | `items=[{id,title,content}],multiple=true,defaultOpen=[],testId,headingLevel=3` | collapsed content not in DOM. `<testId>-trigger-<id>`. |
| `Pagination` | `page,totalPages,onPage,testId` | `pagination-next/-prev/-page-N`. |
| `Field` | `label, as('input'|'select'|'textarea'), error, help, required, testId, ...inputProps` | label + aria wiring. testid defaults `field-<name>`. |
| `Carousel` | `label, children` | scroll-snap; children are cards. |
| `NewsletterForm` | `idPrefix, compact` | `newsletter-email`, `newsletter-submit`, `newsletter-success`. |
| `SearchBox`, `Header`, `Footer`, `CookieBanner` | none | Header testids: `menu-toggle`, `search-input`, `search-submit`, `search-suggestions`, `search-suggestion-<sku>`, `theme-toggle`, `wishlist-link`/`wishlist-count`, `account-link`, `cart-link`/`cart-count`, `nav-shop`, `mega-menu`, `nav-deals`, `nav-recipes`, `nav-market-list`, `nav-stores`, `nav-help`. Footer: `footer-lab-link`. Cookie: `cookie-banner`, `cookie-accept`, `cookie-reject`, `cookie-preferences`, `cookie-save`. |
| `ToastProvider`/`useToast` | | see state. |

CSS classes you can reuse (all in `styles/base.css`): layout `container page page__head page__lead section section--alt section__head stack stack-sm row row--between grow grid grid--products grid--2 grid--3 grid--4 layout-2col layout-2col--right card card--flat panel hero prose table-wrap kv`; buttons `btn btn--primary|outline|ghost|accent|danger btn--sm|lg btn--block link-btn icon-btn`; feedback `alert alert--error|success|warning|info`, `status-pill (--warn|--bad)`, `tag`, `chip` (+`is-active`/`aria-pressed`), `badge badge--inline`; forms `field field__label field__control field__error field__help check`, plain `input/select/textarea` are styled; utils `sr-only muted small center nowrap`. Tokens: `--bg --surface --surface-2 --text --text-muted --border --primary --primary-soft --accent --accent-soft --danger --warning --radius --shadow --space-1..8`, all dark-mode aware. Use tokens, never hard-coded colours. Page CSS must prefix its own classes (e.g. `.shop-...`).

## State (`import { useCart, ... } from '../state'`), all persisted in localStorage (`ll.*`)
- **useCart()** -> `{ items, lines, count, totals, promoCode, promoError, deliveryMethod, setDeliveryMethod('standard'|'express'), add(productOrSku, qty=1, variantId?) -> {ok,reason?}, update(lineKey, qty), remove(lineKey), clear(), applyCode(code) -> {ok,error,message,discount,freeShipping}, removeCode(), inCart(sku) }`. A `line` = `{key, sku, variantId, product, qty, price, mrp, label, stock, lineTotal}`. `totals` = `{subtotal, discount, delivery, total, promoCode, promo, method}` (promo is revalidated live, e.g. after logout). `add` blocks discontinued/out-of-stock, caps qty at min(stock, 20), free sample capped at 1, and shows a toast + aria-live announcement. Call `add(product, qty, variantId)` (variantId required to pick a non-first variant). Cart count element testid is in the Header.
- **useWishlist()** -> `{ skus, products, count, has(sku), add, remove, toggle, clear, setAll(skus), shareUrl }`.
- **useAuth()** -> `{ user|null, isLoggedIn, login(email,pw) -> {ok,error}, register({name,email,password,phone}) -> {ok,error}, logout(), updateProfile(fields), addAddress(addr), removeAddress(id), setDefaultAddress(id), updatePreferences(p), addPoints(n), adjustWallet(delta), redeemPoints(points), demoCredentials }`. `user` = `{id,name,email,phone,memberSince,tier,points,walletBalance,addresses[],preferences,orderIds[]}`. Demo: `demo@larderlane.test` / `Spark@123`. Registered users persist locally; edits persist per email. After placing an order call `addPoints(pointsEarned(total))`.
- **useOrders()** -> `{ placedOrders, placeOrder(order) -> fullOrder (id LL-3xxxx), findOrder(id, email) -> order|null, ordersForUser(email) }`. `placeOrder` input: `{ email, items:[{sku,variantId?,name,price,qty,unit}], subtotal, discount, promo, deliveryFee, total, address, slot, slotDay, payment:{method,detail}, deliveryMethod }`. Order shape (also hardcoded ones): `{id,email,status,placedAt,items,subtotal,discount,promo,deliveryFee,total,address,slot,slotDay,payment,note,timeline:[{status,label,at}]}`.
- **useMarketList()** -> `{ lists, activeList, activeId, createList(name)->id, renameList(id,name), deleteList(id), setActive(id), addItem(listId|null, {sku}|{text}, qty=1), toggleItem(listId,itemId), updateItem(listId,itemId,patch), removeItem, clearChecked(listId), itemAisle(item), itemEstimate(item), listEstimate(list), totalItems }`. Item = `{id,type:'catalogue'|'text',sku?,text,qty,checked}`. Aisle = category name or "Other".
- **useTheme()** -> `{ theme(null|'light'|'dark'), resolved, setTheme, toggleTheme }`.
- **useToast()** -> `{ toast(msg,{type:'info'|'success'|'error',duration}), announce(msg) }`. `announce` only updates the polite live region (`data-testid="live-region"`). Call it for any dynamic status change you add (e.g. "Order placed").

## Data (`src/data`)
- `products.js`: `products` (147). Product: `{id,sku,slug,name,brand,category,subcategory,price,mrp,unit,variants:[{id,sku,label,price,mrp,stock}],stock,tags,rating,reviewCount,description,origin,shelfLife,nutrition|null{basis,servingSize,calories,protein,carbohydrates,sugars,fat,saturatedFat,fibre,sodium},allergens[],color,perishable,returnWindow,returnNote,warrantyMonths,discontinued,featured}`. `product.price` is the first variant's price when variants exist (show "From"). Tricky items: `alphonso-mango` vs `alphonso-mango-pulp`; very long name (`small-batch-stone-ground-multigrain-...`, bakery); `desi-ghee` ("Desi Ghee / देसी घी", 3 variants); `free-sample-masala-chai-trial-sachet` (₹0); `sharbati-whole-wheat-atta` (6 variants, 25 kg sold out); discontinued: `rainbow-birthday-cupcakes`, `cling-film-wrap-100-m`, `classic-manual-juice-press`; out of stock: `cherry-tomatoes`, `hand-blender-400-w`.
- `categories.js`: `categories` (8: `{slug,code,name,emoji,color,tagline,description,subcategories:[{slug,name}]}`), `getCategory(slug)`, `getSubcategory(cat,sub)`.
- `stores.js`: `stores`, `getStore`, `isStoreOpen(store)`, `SERVICES`. Fields: `id,slug,name,shortName,city,address,pincode,hoursLabel,hours,open24x7,services,flagship` (+ doc-only `phone,lat,lng`: do not render).
- `site.js`: `site`, `supportHours`, `isSupportOpen()`, `delivery` (fees/threshold), `DELIVERY_SLOTS`, `DELIVERY_ZONES`, `paymentMethods`, `nav`.
- `promos.js`: `PROMOS`, `promoList`. `deals.js`: `weeklyDealSkus, flashDealSkus, membersOnlySkus, bundles, bundleTotals(bundle), couponCodes, weeklyDealsEnd(), flashDealEnd()`. Deal items are normal products (prices consistent with cart).
- `orders.js`: `hardcodedOrders`, `getHardcodedOrder`, `ORDER_STATUSES`, `ORDER_FLOW`. `users.js`: `demoUser`, `TIERS`. `recipes.js`: `recipes`, `getRecipe(slug)` (ingredients `{sku|null,amount,unit,name,buyQty}`, steps, `servings` base). `policies.js`: `policies`, `getPolicy(slug)` (sections `{id,heading,paragraphs?,list?,table?{headers,rows}}`). `faqs.js`: `faqs`, `faqCategories`, `getFaqsByCategory`. `testimonials.js`.

## Lib (`src/lib`, barrel `../lib`)
- `formatINR(n,{decimals})`, `formatDate(iso)`, `formatDateTime(iso)`, `pluralize(n,one,many)`, `toTestId(s)`.
- Catalogue: `getProductBySlug`, `getProductBySku`, `getProductsByCategory(cat)`, `getFeaturedProducts(n)`, `getBestsellers(n)`, `getNewProducts(n)`, `discountPercent(p)`, `isOnSale`, `isInStock`, `hasVariants`, `getVariant(p,id)`, `unitPricing(p,variantId)`, `stockStatus(p)` ('in-stock'|'low-stock'|'out-of-stock'|'discontinued'), `searchProducts(q,{limit})` (fuzzy, synonyms, every token must match), `suggest(q,limit)`, `filterProducts({category,sub,q,tags[],min,max,inStock,onSale})`, `sortProducts(list,sort,hasQuery)`, `SORT_OPTIONS`, `paginate(list,page,perPage=12)` -> `{items,page,totalPages,total}`, `relatedProducts(p,n)`, `boughtTogether(p,n)`, `sampleReviews(p,n)`, `sampleQA(p)`.
- `applyPromo(cart,code,user,{orderCount})` -> `{ok,code,discount,freeShipping,message,error}` (cart = lines array or `{subtotal}`); `computeTotals(lines,{promoCode,user,method,orderCount})`; `cartSubtotal`.
- `deliveryFee(subtotal,promoCode,method)`, `amountToFreeDelivery(subtotal)`, `isServiceablePincode(pin)` -> `{serviceable,city,express,reason}` (test: 411001 ok, 400050 ok, 560038 ok, 500033 ok, 380001 ok, 110001 not), `availableSlots(dayOffset,now)`, `canSameDay(now)`.
- Loyalty: `pointsEarned(amount)`, `pointsToRupees(points)`, `tierForPoints`, `nextTier`.
- `usePageMeta(title, description, jsonLd?)`, `productJsonLd(p)`, `faqJsonLd(faqs)`, `breadcrumbJsonLd(items)`. Title gets " | Larder & Lane Market" appended.
- `load/save/remove(key)`, `KEYS` (storage), `slugify`, `hash`, `daysFromNow`.

## data-testid conventions
`add-to-cart-<sku>`, `cart-count`, `wishlist-count`, `checkout-submit`, `product-card-<sku>`, `qty-<sku>-inc|dec|input`, `search-input`. Use kebab-case, stable names; per-item suffix is the sku (or id). Suggested page ids: `shop-filter-<name>`, `shop-sort`, `cart-promo-input`, `cart-promo-apply`, `cart-subtotal`, `cart-total`, `checkout-step-<n>`, `checkout-place-order`, `order-id`, `track-order-id`, `track-email`, `track-submit`, `login-email`, `login-password`, `login-submit`, `faq-search`, `contact-submit`.

## Build / generated files
`npm run dev` (5173), `npm run build` (prebuild runs `scripts/gen-api.mjs` -> `public/api/products.json`, `public/api/search-index.json`, `public/img/products/*.svg`; and `scripts/gen-sitemap.mjs` -> `public/sitemap.xml`, `public/robots.txt`). `SITE_URL` env var sets absolute URLs (default http://localhost:4173). If you add a route, add it in `scripts/gen-sitemap.mjs`. Spark: `public/spark-config.js` (disabled by default), `public/spark-loader.js`, `?spark=off`.
