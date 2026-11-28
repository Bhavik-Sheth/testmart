// Brand, contact, hours and delivery rules. Canonical facts: SPEC section 4.
export const site = {
  name: 'Larder & Lane Market',
  shortName: 'Larder & Lane',
  tagline: 'Fresh from the farm lane to your larder.',
  founded: 2016,
  foundedCity: 'Pune, India',
  currency: 'INR',
  currencySymbol: '₹',
  email: 'support@larderlane.test',
  phone: '+91 20 4000 1234',
  phoneHref: 'tel:+912040001234',
  whatsapp: '+91 98000 12345',
  whatsappHref: 'https://wa.me/919800012345',
  timezone: 'Asia/Kolkata',
  social: [
    { name: 'Instagram', href: '#' }, { name: 'Facebook', href: '#' },
    { name: 'YouTube', href: '#' }, { name: 'X', href: '#' },
  ],
};

// Support hours (also live chat). Day index follows Date#getDay(): 0 = Sunday.
export const supportHours = {
  label: 'Mon-Sat 8:00-21:00 IST, Sun 9:00-18:00 IST',
  days: {
    0: { open: '09:00', close: '18:00' },
    1: { open: '08:00', close: '21:00' }, 2: { open: '08:00', close: '21:00' }, 3: { open: '08:00', close: '21:00' },
    4: { open: '08:00', close: '21:00' }, 5: { open: '08:00', close: '21:00' }, 6: { open: '08:00', close: '21:00' },
  },
};

// True if support is staffed at `date`, evaluated in IST regardless of viewer timezone.
export function isSupportOpen(date = new Date()) {
  const ist = new Date(date.getTime() + (date.getTimezoneOffset() + 330) * 60000);
  const h = supportHours.days[ist.getDay()];
  const mins = ist.getHours() * 60 + ist.getMinutes();
  const [oh, om] = h.open.split(':').map(Number);
  const [ch, cm] = h.close.split(':').map(Number);
  return mins >= oh * 60 + om && mins < ch * 60 + cm;
}

export const delivery = {
  standardFee: 49,
  freeThreshold: 999,
  expressFee: 99,
  expressCities: ['Pune', 'Mumbai'],
  expressWindowHours: 2,
  sameDayCutoffHour: 14, // order before 14:00 for same-day delivery
  slotLengthHours: 2,
  firstSlotHour: 7,
  lastSlotEndHour: 22,
  cities: ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Ahmedabad'],
  codMaxOrder: 5000,
};

// 2-hour slots between 7:00 and 22:00. The final slot is 20:00-22:00.
export const DELIVERY_SLOTS = [
  { id: '07-09', label: '7:00 - 9:00', start: 7, end: 9 },
  { id: '09-11', label: '9:00 - 11:00', start: 9, end: 11 },
  { id: '11-13', label: '11:00 - 13:00', start: 11, end: 13 },
  { id: '13-15', label: '13:00 - 15:00', start: 13, end: 15 },
  { id: '15-17', label: '15:00 - 17:00', start: 15, end: 17 },
  { id: '17-19', label: '17:00 - 19:00', start: 17, end: 19 },
  { id: '19-21', label: '19:00 - 21:00', start: 19, end: 21 },
  { id: '20-22', label: '20:00 - 22:00', start: 20, end: 22 },
];

// Serviceable pincode ranges (inclusive). Used by isServiceablePincode and the zones document.
export const DELIVERY_ZONES = [
  { city: 'Pune', from: 411001, to: 411062, express: true },
  { city: 'Mumbai', from: 400001, to: 400104, express: true },
  { city: 'Bengaluru', from: 560001, to: 560103, express: false },
  { city: 'Hyderabad', from: 500001, to: 500096, express: false },
  { city: 'Ahmedabad', from: 380001, to: 380063, express: false },
];

export const paymentMethods = [
  { id: 'upi', label: 'UPI', hint: 'Google Pay, PhonePe, Paytm or any UPI app' },
  { id: 'card', label: 'Credit / debit card', hint: 'Visa, Mastercard, RuPay and Amex' },
  { id: 'netbanking', label: 'Net banking', hint: 'All major Indian banks' },
  { id: 'wallet', label: 'Larder Wallet', hint: 'Pay from your wallet balance' },
  { id: 'cod', label: 'Cash on delivery', hint: 'Orders up to ₹5,000 only' },
];

export const nav = [
  { label: 'Deals', to: '/deals' },
  { label: 'Recipes', to: '/recipes' },
  { label: 'Market List', to: '/market-list' },
  { label: 'Stores', to: '/stores' },
  { label: 'Help', to: '/help' },
];
