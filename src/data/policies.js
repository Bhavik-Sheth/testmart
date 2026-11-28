// Policy pages, rendered by /policies and /policies/:slug.
// Section shape: { id, heading, paragraphs?: string[], list?: string[], table?: { headers: string[], rows: string[][] } }
// All facts follow SPEC section 4. Do not add facts that are not in the spec.
export const policies = [
  {
    slug: 'shipping', title: 'Shipping & Delivery Policy', icon: '🚚', updated: '2026-01-15',
    summary: 'Delivery options, fees, slots, cut-off times and where we deliver.',
    sections: [
      { id: 'where', heading: 'Where we deliver', paragraphs: ['Larder & Lane Market delivers in Pune, Mumbai, Bengaluru, Hyderabad and Ahmedabad. Enter your pincode on the cart or checkout page to confirm your area. Pincodes outside these cities show "not serviceable" and we cannot accept an order for them at this time.'] },
      { id: 'options', heading: 'Delivery options and fees', table: { headers: ['Option', 'Fee', 'Timing', 'Availability'], rows: [
        ['Standard delivery', '₹49 (free on orders of ₹999 or more)', 'Within your chosen 2-hour slot', 'All five service cities'],
        ['Express delivery', '₹99', 'Within 2 hours of placing the order', 'Pune and Mumbai only'],
      ] }, paragraphs: ['Orders of ₹999 or more qualify for free standard delivery. The FREESHIP promo code also waives the standard delivery fee on any order. Express delivery is charged at a flat ₹99.'] },
      { id: 'slots', heading: 'Delivery slots and same-day delivery', paragraphs: ['Delivery slots are 2 hours long and run between 7:00 and 22:00. Choose your slot at checkout.', 'Place your order before 14:00 for same-day delivery. Orders placed after 14:00 are scheduled for the next available slot, usually the following morning.'] },
      { id: 'cold-chain', heading: 'Fresh and chilled items', paragraphs: ['Dairy, eggs and fresh produce travel in insulated packaging and are packed last so they reach you cold and fresh. Please bring perishables indoors soon after delivery.'] },
      { id: 'track', heading: 'Tracking your order', paragraphs: ['You can follow your order on the Track Order page with your order ID (for example LL-10021) and the email used at checkout. You will also see status updates in your account.'] },
      { id: 'contact', heading: 'Questions about delivery', paragraphs: ['Reach our support team at support@larderlane.test or +91 20 4000 1234. Support is available Monday to Saturday 8:00-21:00 IST and Sunday 9:00-18:00 IST.'] },
    ],
  },
  {
    slug: 'returns', title: 'Returns Policy', icon: '↩️', updated: '2026-01-15',
    summary: 'What you can return, how long you have, and what cannot be returned.',
    sections: [
      { id: 'windows', heading: 'Return windows', table: { headers: ['Item type', 'Return window', 'Conditions'], rows: [
        ['Fresh and perishable items', 'Report within 48 hours of delivery', 'Send a photo. You do not need to return the item. We refund or replace it.'],
        ['Non-perishable, unopened items', '30 days', 'Unopened and in original packaging.'],
        ['Kitchenware', '30 days', 'Unused and in original packaging. Appliances carry a 1-year manufacturer warranty.'],
      ] } },
      { id: 'perishables', heading: 'Fresh and perishable items', paragraphs: ['If a fresh or perishable item arrives damaged, spoiled or not as described, report it within 48 hours of delivery with a photo, through your account or by contacting support. We will refund or replace it and there is no need to send the item back.'] },
      { id: 'non-perishable', heading: 'Non-perishable items', paragraphs: ['Unopened non-perishable items can be returned within 30 days of delivery. Keep them in original packaging with the label intact.'] },
      { id: 'kitchenware', heading: 'Kitchenware and warranty', paragraphs: ['Kitchenware can be returned within 30 days. Small appliances such as mixer grinders, kettles and air fryers come with a 1-year manufacturer warranty. For warranty claims, contact support with your order ID and a description of the fault.'] },
      { id: 'non-returnable', heading: 'Items that cannot be returned', list: ['Opened baby food', 'Gift cards', 'Personal-care items with a broken seal'] },
      { id: 'how', heading: 'How to start a return', list: ['Go to your Account and open the order, or contact support with your order ID.', 'Select the item and the reason, and attach a photo for perishables.', 'We confirm the outcome by email. Approved refunds follow our Refund Policy.'] },
    ],
  },
  {
    slug: 'refunds', title: 'Refund Policy', icon: '💸', updated: '2026-01-15',
    summary: 'How and when refunds reach you, by payment method.',
    sections: [
      { id: 'timelines', heading: 'Refund timelines', table: { headers: ['Refund destination', 'Timeline'], rows: [
        ['Original payment method (UPI, card, net banking)', '5-7 business days'],
        ['Larder Wallet', 'Instant'],
        ['Cash on delivery orders (to Larder Wallet or a bank account)', 'Wallet instantly; bank account within 7 days'],
      ] } },
      { id: 'original', heading: 'Refunds to your original payment method', paragraphs: ['Approved refunds are sent to the payment method you used and typically appear within 5-7 business days. The exact time depends on your bank or card issuer.'] },
      { id: 'wallet', heading: 'Larder Wallet', paragraphs: ['Choose Larder Wallet for an instant refund. Wallet credit can be used on any future order.'] },
      { id: 'cod', heading: 'Cash on delivery orders', paragraphs: ['Refunds for COD orders go to your Larder Wallet or, if you prefer, a bank account you provide. Bank transfers take 7 days.'] },
      { id: 'cancelled', heading: 'Cancelled orders', paragraphs: ['If you cancel an order before it is dispatched, the amount is returned to the original payment method, or to your Larder Wallet instantly if you choose.'] },
    ],
  },
  {
    slug: 'privacy', title: 'Privacy Policy', icon: '🔒', updated: '2026-01-15',
    summary: 'What personal information we collect, why, and the choices you have.',
    sections: [
      { id: 'collect', heading: 'Information we collect', list: ['Account details: name, email, phone number and saved addresses.', 'Order details: items, delivery slot, payment method type and order history.', 'Usage data: pages viewed and cookie preferences on this site.', 'Messages you send to our support team, including attachments.'] },
      { id: 'use', heading: 'How we use it', paragraphs: ['We use your information to process and deliver orders, provide customer support, run the Lane Club loyalty programme, prevent fraud and improve the store. We send marketing messages only if you opt in.'] },
      { id: 'payments', heading: 'Payments', paragraphs: ['Card and UPI details are handled by our payment partners. Larder & Lane does not store full card numbers.'] },
      { id: 'cookies', heading: 'Cookies', paragraphs: ['On your first visit we ask for cookie consent. You can accept all, reject non-essential cookies or choose preferences. Essential cookies keep your cart and login working and cannot be turned off.'] },
      { id: 'sharing', heading: 'Sharing', paragraphs: ['We share information only with delivery partners, payment processors and service providers who help us run the store. We do not sell your personal data.'] },
      { id: 'rights', heading: 'Your choices', paragraphs: ['You can view and update your details in your Account, opt out of marketing at any time and ask us to correct or delete your data by writing to support@larderlane.test.'] },
    ],
  },
  {
    slug: 'terms', title: 'Terms of Service', icon: '📄', updated: '2026-01-15',
    summary: 'The rules for using Larder & Lane Market and placing orders.',
    sections: [
      { id: 'about', heading: 'About these terms', paragraphs: ['These terms apply when you browse the site or place an order with Larder & Lane Market, founded in Pune in 2016. By placing an order you agree to them.'] },
      { id: 'orders', heading: 'Orders and pricing', paragraphs: ['All prices are in Indian rupees (₹) and include applicable taxes. Product availability can change; if an item is out of stock we will contact you with options. We may refuse or cancel orders that appear fraudulent.'] },
      { id: 'payments', heading: 'Payment', paragraphs: ['We accept UPI, cards (Visa, Mastercard, RuPay and Amex), net banking, Larder Wallet and cash on delivery. Cash on delivery is available only on orders of ₹5,000 or less.'] },
      { id: 'promos', heading: 'Promo codes', paragraphs: ['Only one promo code can be used per order. Codes have minimum order values and expiry dates shown at the time of use, and some are restricted to first orders or to Lane Club members. Expired codes cannot be applied.'] },
      { id: 'delivery-returns', heading: 'Delivery, returns and refunds', paragraphs: ['Delivery, returns and refunds are governed by our Shipping & Delivery, Returns and Refund policies, which form part of these terms.'] },
      { id: 'accounts', heading: 'Your account', paragraphs: ['Keep your login details secure. You are responsible for activity on your account. Please tell us immediately if you suspect unauthorised use.'] },
      { id: 'changes', heading: 'Changes', paragraphs: ['We may update these terms from time to time. The current version is always on this page.'] },
    ],
  },
  {
    slug: 'allergens', title: 'Allergen & Food Safety', icon: '⚠️', updated: '2026-01-15',
    summary: 'How we label allergens and keep food safe from our shelves to your door.',
    sections: [
      { id: 'labelling', heading: 'Allergen labelling', paragraphs: ['Every food product page lists its allergens. We highlight the major allergens: milk, egg, gluten (wheat), peanuts, tree nuts, soy and sesame. A product with no allergens listed contains none of the declared allergens but may still be made in a shared facility.'] },
      { id: 'cross-contact', heading: 'Cross-contact', paragraphs: ['Our bakehouse handles wheat, milk, egg, nuts, sesame and soy. Items labelled gluten-free or vegan are made with care, but we cannot guarantee zero cross-contact. If you have a severe allergy, check the label on the pack you receive.'] },
      { id: 'storage', heading: 'Storage and handling', paragraphs: ['Chilled products are packed in insulated bags with ice packs. Please refrigerate dairy, eggs and fresh produce on arrival, and follow the shelf life and storage guidance on each product page.'] },
      { id: 'perishables', heading: 'Perishable quality issues', paragraphs: ['If any fresh or perishable item arrives spoiled, report it within 48 hours of delivery with a photo and we will refund or replace it.'] },
      { id: 'baby-food', heading: 'Baby food', paragraphs: ['Please check the age guidance on baby food. Opened baby food cannot be returned.'] },
      { id: 'contact', heading: 'Questions', paragraphs: ['If you are unsure about an ingredient, contact support at support@larderlane.test before ordering.'] },
    ],
  },
  {
    slug: 'loyalty', title: 'Lane Club Loyalty Programme', icon: '🌱', updated: '2026-01-15',
    summary: 'Earn points on every order and redeem them as wallet credit.',
    sections: [
      { id: 'earn', heading: 'Earning points', paragraphs: ['Lane Club members earn 1 point for every ₹10 spent. Redeem points as Larder Wallet credit: 100 points equal ₹10.'] },
      { id: 'tiers', heading: 'Tiers', table: { headers: ['Tier', 'Points'], rows: [['Sprout', '0 - 2,999'], ['Harvest', '3,000 - 9,999'], ['Orchard', '10,000 and above']] }, paragraphs: ['Your tier updates automatically as your points balance changes.'] },
      { id: 'redeem', heading: 'Redeeming points', paragraphs: ['Convert points to wallet credit from your Account. The credit is applied instantly and can be used on any order.'] },
      { id: 'expiry', heading: 'Points expiry', paragraphs: ['Points expire after 12 months.'] },
      { id: 'join', heading: 'Joining', paragraphs: ['Joining is free: create an account and you are a Lane Club member. Members can also use member-only offers such as the MEMBERS15 code when logged in.'] },
    ],
  },
  {
    slug: 'accessibility', title: 'Accessibility Statement', icon: '♿', updated: '2026-01-15',
    summary: 'Our commitment to making Larder & Lane Market usable by everyone.',
    sections: [
      { id: 'commitment', heading: 'Our commitment', paragraphs: ['We want everyone to be able to shop with us. We design the site to meet WCAG 2.1 AA guidelines wherever we can.'] },
      { id: 'features', heading: 'What we have built in', list: ['Semantic page structure with a skip link to the main content.', 'Keyboard navigation with visible focus on every control.', 'Labels on every form field and live announcements when your cart changes.', 'Light and dark themes, plus responsive layouts that work from small phones upward.'] },
      { id: 'help', heading: 'Need help ordering?', paragraphs: ['If you find a barrier, or would rather place an order by phone, contact us at support@larderlane.test or +91 20 4000 1234. Support is available Monday to Saturday 8:00-21:00 IST and Sunday 9:00-18:00 IST.'] },
    ],
  },
];

export const getPolicy = (slug) => policies.find((p) => p.slug === slug) || null;
