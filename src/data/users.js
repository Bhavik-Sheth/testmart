// The test account (SPEC section 4). Registered users are stored in localStorage by AuthContext.
export const TIERS = [
  { id: 'sprout', name: 'Sprout', min: 0, max: 2999 },
  { id: 'harvest', name: 'Harvest', min: 3000, max: 9999 },
  { id: 'orchard', name: 'Orchard', min: 10000, max: Infinity },
];

export const demoUser = {
  id: 'u-demo',
  name: 'Asha Verma',
  email: 'demo@larderlane.test',
  password: 'Spark@123',
  phone: '+91 98765 43210',
  memberSince: '2021-03-14',
  tier: 'Harvest',
  points: 4820,
  walletBalance: 250,
  isDemo: true,
  addresses: [
    { id: 'a1', label: 'Home', name: 'Asha Verma', phone: '+91 98765 43210', line1: 'Flat 402, Lotus Heights, Lane 5', line2: 'Viman Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411014', isDefault: true },
    { id: 'a2', label: 'Office', name: 'Asha Verma', phone: '+91 98765 43210', line1: '3rd Floor, Orchid Tech Park, Baner Road', line2: 'Baner', city: 'Pune', state: 'Maharashtra', pincode: '411045', isDefault: false },
  ],
  preferences: { newsletter: true, sms: false, dietary: ['vegetarian'], substitutions: 'ask' },
  orderIds: ['LL-10021', 'LL-10022', 'LL-10023', 'LL-10024', 'LL-10025'],
};

export const users = [demoUser];
export const findUserByEmail = (email) => users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase()) || null;
