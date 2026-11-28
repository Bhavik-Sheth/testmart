// Six stores. Mirrors docs/store-directory.csv exactly (ids, names, addresses, pincodes, hours, services).
// NOTE: `phone`, `lat` and `lng` are doc-only facts. They are kept in data but MUST NOT be rendered on pages.
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const daily = (open, close) => Object.fromEntries(DAYS.map((d) => [d, { open, close }]));

export const SERVICES = [
  { id: 'delivery', label: 'Home delivery' },
  { id: 'pickup', label: 'Click & collect' },
  { id: 'cafe', label: 'Cafe' },
  { id: 'pharmacy', label: 'Pharmacy' },
];

export const stores = [
  { id: 'st-pune-koregaon', slug: 'pune-koregaon-park', name: 'Larder & Lane Koregaon Park (Flagship)', shortName: 'Koregaon Park', city: 'Pune', state: 'Maharashtra',
    address: 'Shop 1-4, Lane 6, North Main Road, Koregaon Park, Pune, Maharashtra', pincode: '411001', hoursLabel: 'Daily 7:00-23:00', hours: daily('07:00', '23:00'), open24x7: false,
    phone: '+91 20 4000 1201', services: ['cafe', 'pickup', 'pharmacy', 'delivery'], lat: 18.5362, lng: 73.8938, flagship: true, notes: 'Flagship store' },
  { id: 'st-pune-baner', slug: 'pune-baner', name: 'Larder & Lane Baner', shortName: 'Baner', city: 'Pune', state: 'Maharashtra',
    address: 'Ground Floor, Orchid Plaza, Baner Road, Baner, Pune, Maharashtra', pincode: '411045', hoursLabel: 'Daily 7:00-23:00', hours: daily('07:00', '23:00'), open24x7: false,
    phone: '+91 20 4000 1202', services: ['pickup', 'delivery'], lat: 18.559, lng: 73.7868, flagship: false, notes: '' },
  { id: 'st-mumbai-bandra', slug: 'mumbai-bandra-west', name: 'Larder & Lane Bandra West', shortName: 'Bandra West', city: 'Mumbai', state: 'Maharashtra',
    address: '14 Linking Road, Bandra West, Mumbai, Maharashtra', pincode: '400050', hoursLabel: 'Daily 7:00-23:00', hours: daily('07:00', '23:00'), open24x7: false,
    phone: '+91 22 4000 1203', services: ['pickup', 'delivery'], lat: 19.0596, lng: 72.8295, flagship: false, notes: '' },
  { id: 'st-mumbai-powai', slug: 'mumbai-powai', name: 'Larder & Lane Powai', shortName: 'Powai', city: 'Mumbai', state: 'Maharashtra',
    address: 'Hiranandani Gardens Market, Central Avenue, Powai, Mumbai, Maharashtra', pincode: '400076', hoursLabel: 'Open 24x7', hours: daily('00:00', '24:00'), open24x7: true,
    phone: '+91 22 4000 1204', services: ['pickup', 'delivery'], lat: 19.1176, lng: 72.906, flagship: false, notes: 'Open 24 hours all days' },
  { id: 'st-blr-indiranagar', slug: 'bengaluru-indiranagar', name: 'Larder & Lane Indiranagar', shortName: 'Indiranagar', city: 'Bengaluru', state: 'Karnataka',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka', pincode: '560038', hoursLabel: 'Daily 7:00-23:00', hours: daily('07:00', '23:00'), open24x7: false,
    phone: '+91 80 4000 1205', services: ['pickup', 'delivery'], lat: 12.9784, lng: 77.6408, flagship: false, notes: '' },
  { id: 'st-hyd-jubilee', slug: 'hyderabad-jubilee-hills', name: 'Larder & Lane Jubilee Hills', shortName: 'Jubilee Hills', city: 'Hyderabad', state: 'Telangana',
    address: 'Road No. 36, Jubilee Hills, Hyderabad, Telangana', pincode: '500033', hoursLabel: 'Daily 7:00-23:00', hours: daily('07:00', '23:00'), open24x7: false,
    phone: '+91 40 4000 1206', services: ['pickup', 'delivery'], lat: 17.4326, lng: 78.4071, flagship: false, notes: '' },
];

export const getStore = (id) => stores.find((s) => s.id === id || s.slug === id) || null;
export const storeServiceLabel = (id) => SERVICES.find((s) => s.id === id)?.label || id;

// Is the store open at `date` (local time of the viewer, treated as IST)?
export function isStoreOpen(store, date = new Date()) {
  if (store.open24x7) return true;
  const mins = date.getHours() * 60 + date.getMinutes();
  const [oh, om] = store.hours.mon.open.split(':').map(Number);
  const [ch, cm] = store.hours.mon.close.split(':').map(Number);
  return mins >= oh * 60 + om && mins < ch * 60 + cm;
}
