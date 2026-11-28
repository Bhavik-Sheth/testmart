// ~40 Q&As grouped by category. Consistent with SPEC section 4.
export const faqCategories = [
  { id: 'delivery', name: 'Orders & Delivery' },
  { id: 'returns', name: 'Returns & Refunds' },
  { id: 'payments', name: 'Payments & Promo Codes' },
  { id: 'loyalty', name: 'Lane Club Loyalty' },
  { id: 'account', name: 'Account & Support' },
  { id: 'products', name: 'Products & Allergens' },
  { id: 'stores', name: 'Stores' },
];

const q = (id, category, question, answer) => ({ id, category, question, answer });

export const faqs = [
  q('d1', 'delivery', 'How much does delivery cost?', 'Standard delivery costs ₹49. It is free on orders of ₹999 or more. Express delivery costs ₹99.'),
  q('d2', 'delivery', 'What is the free delivery threshold?', 'Orders of ₹999 or more get free standard delivery.'),
  q('d3', 'delivery', 'Which cities do you deliver to?', 'We deliver in Pune, Mumbai, Bengaluru, Hyderabad and Ahmedabad. Pincodes outside these cities show "not serviceable".'),
  q('d4', 'delivery', 'What is express delivery and where is it available?', 'Express delivery brings your order within 2 hours for ₹99. It is available only in Pune and Mumbai.'),
  q('d5', 'delivery', 'How long are the delivery slots?', 'Delivery slots are 2 hours long, between 7:00 and 22:00. You choose a slot at checkout.'),
  q('d6', 'delivery', 'Can I get same-day delivery?', 'Yes. Order before 14:00 and choose a slot later that day, subject to availability.'),
  q('d7', 'delivery', 'How do I track my order?', 'Open the Track Order page and enter your order ID (like LL-10021) and the email you used at checkout. Logged-in customers can also see status in their account.'),
  q('d8', 'delivery', 'What do the order statuses mean?', 'Placed means we have your order, packed means it is ready, in transit means it is on its way to your area, out for delivery means the rider is nearby, and delivered means it has reached you.'),
  q('d9', 'delivery', 'Can I change my delivery slot after ordering?', 'Contact support before your order is packed and we will move it to another available slot.'),
  q('d10', 'delivery', 'Does the FREESHIP code work on express delivery?', 'FREESHIP waives the standard delivery fee on any order. Express delivery is a flat ₹99.'),

  q('r1', 'returns', 'What is your return policy for fresh items?', 'Report fresh and perishable items within 48 hours of delivery with a photo. We refund or replace them and you do not need to send the item back.'),
  q('r2', 'returns', 'How long do I have to return non-perishable items?', 'Unopened non-perishable items can be returned within 30 days.'),
  q('r3', 'returns', 'What is the return policy for kitchenware?', 'Kitchenware can be returned within 30 days. Appliances also carry a 1-year manufacturer warranty.'),
  q('r4', 'returns', 'Which items cannot be returned?', 'Opened baby food, gift cards, and personal-care items with a broken seal cannot be returned.'),
  q('r5', 'returns', 'How long do refunds take?', 'Refunds to your original payment method take 5-7 business days. Refunds to Larder Wallet are instant.'),
  q('r6', 'returns', 'How do refunds work for cash on delivery orders?', 'COD refunds go to your Larder Wallet or a bank account. Wallet refunds are instant and bank refunds take 7 days.'),
  q('r7', 'returns', 'My order was cancelled. Where is my money?', 'Cancelled prepaid orders are refunded to the original payment method in 5-7 business days, or instantly to your Larder Wallet if you choose it. For example, order LL-10024 was refunded to the wallet.'),

  q('p1', 'payments', 'Which payment methods do you accept?', 'UPI, cards (Visa, Mastercard, RuPay, Amex), net banking, Larder Wallet and cash on delivery.'),
  q('p2', 'payments', 'Is cash on delivery available on all orders?', 'COD is available only on orders of ₹5,000 or less.'),
  q('p3', 'payments', 'Can I use more than one promo code?', 'No. Only one promo code can be used per order.'),
  q('p4', 'payments', 'How does FRESH10 work?', 'FRESH10 gives 10% off on orders of ₹500 or more, up to a maximum discount of ₹150.'),
  q('p5', 'payments', 'How does WELCOME100 work?', 'WELCOME100 gives ₹100 off your first order when the order is ₹799 or more.'),
  q('p6', 'payments', 'What does FREESHIP do?', 'FREESHIP gives free standard delivery on any order, with no minimum.'),
  q('p7', 'payments', 'Who can use MEMBERS15?', 'MEMBERS15 gives 15% off and is only for Lane Club members. You need to be logged in to use it.'),
  q('p8', 'payments', 'Why does my promo code say expired?', 'Codes like EXPIRED20 have ended and cannot be applied. Check the Deals page for current codes.'),

  q('l1', 'loyalty', 'What is Lane Club?', 'Lane Club is our free loyalty programme. You earn points on every order and redeem them for Larder Wallet credit.'),
  q('l2', 'loyalty', 'How do I earn Lane Club points?', 'You earn 1 point for every ₹10 you spend.'),
  q('l3', 'loyalty', 'How much are my points worth?', '100 points equal ₹10 of Larder Wallet credit.'),
  q('l4', 'loyalty', 'What are the Lane Club tiers?', 'Sprout is 0-2,999 points, Harvest is 3,000-9,999 points and Orchard is 10,000 points and above.'),
  q('l5', 'loyalty', 'Do my points expire?', 'Yes, points expire after 12 months.'),

  q('a1', 'account', 'How do I create an account?', 'Go to the Account page and choose Register. Creating an account makes you a Lane Club member.'),
  q('a2', 'account', 'What are your support hours?', 'Monday to Saturday 8:00-21:00 IST and Sunday 9:00-18:00 IST. Live chat is staffed in the same hours.'),
  q('a3', 'account', 'How can I contact support?', 'Email support@larderlane.test, call +91 20 4000 1234, message us on WhatsApp at +91 98000 12345 or use the Contact page.'),
  q('a4', 'account', 'Where can I see my past orders?', 'Log in and open your Account dashboard, where your order history is listed.'),
  q('a5', 'account', 'Can I save more than one delivery address?', 'Yes. Save as many addresses as you like in your Account, such as Home and Office.'),

  q('pr1', 'products', 'Where can I find allergen information?', 'Every food product page lists its allergens. See also our Allergen & Food Safety policy.'),
  q('pr2', 'products', 'What does the organic tag mean?', 'Organic items are certified organic by the producer and are marked with an organic tag on their product page.'),
  q('pr3', 'products', 'Why is a product shown as out of stock?', 'It has sold out for now. Add it to your wishlist and check back later, or look at similar items on the same category page.'),
  q('pr4', 'products', 'Are discontinued products still shown?', 'Yes, the page stays up for reference but a discontinued product cannot be added to your cart.'),
  q('pr5', 'products', 'Do appliances come with a warranty?', 'Yes. Small appliances carry a 1-year manufacturer warranty.'),

  q('s1', 'stores', 'How many stores do you have?', 'We have six stores: Pune Koregaon Park (flagship), Pune Baner, Mumbai Bandra West, Mumbai Powai, Bengaluru Indiranagar and Hyderabad Jubilee Hills.'),
  q('s2', 'stores', 'What are the store opening hours?', 'Most stores are open daily from 7:00 to 23:00. Mumbai Powai is open 24x7.'),
  q('s3', 'stores', 'Which store has a cafe and pharmacy?', 'The Pune Koregaon Park flagship has a cafe and a pharmacy.'),
  q('s4', 'stores', 'Can I pick up my order from a store?', 'Yes. All six stores offer click and collect, and also deliver.'),
];

export const getFaqsByCategory = (id) => faqs.filter((f) => f.category === id);
