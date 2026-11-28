// Eight catalogue categories. `code` is the 3-letter SKU segment: LL-<CODE>-###.
export const categories = [
  {
    slug: 'produce', code: 'PRO', name: 'Fresh Produce', emoji: '🥬', color: '#4f9d4a',
    tagline: 'Picked in the morning, packed by noon.',
    description: 'Seasonal fruit, vegetables, leafy greens and herbs from partner farms around Pune, Nashik and the Western Ghats.',
    subcategories: [
      { slug: 'fruits', name: 'Fruits' },
      { slug: 'vegetables', name: 'Vegetables' },
      { slug: 'leafy-greens', name: 'Leafy Greens' },
      { slug: 'herbs-exotics', name: 'Herbs & Exotics' },
      { slug: 'organic', name: 'Organic Picks' },
    ],
  },
  {
    slug: 'dairy-eggs', code: 'DAI', name: 'Dairy & Eggs', emoji: '🥛', color: '#4a8fd6',
    tagline: 'Cold-chain fresh, from farm to fridge.',
    description: 'Fresh milk, curd, paneer, butter, ghee, cheese and farm eggs, delivered in insulated packaging.',
    subcategories: [
      { slug: 'milk', name: 'Milk & Cream' },
      { slug: 'curd-yogurt', name: 'Curd & Yogurt' },
      { slug: 'paneer-cheese', name: 'Paneer & Cheese' },
      { slug: 'butter-ghee', name: 'Butter & Ghee' },
      { slug: 'eggs', name: 'Eggs' },
    ],
  },
  {
    slug: 'bakery', code: 'BAK', name: 'Bakery', emoji: '🍞', color: '#c8863a',
    tagline: 'Baked at dawn in our own ovens.',
    description: 'Breads, pav, cakes, pastries and cookies baked daily at our Pune bakehouse.',
    subcategories: [
      { slug: 'bread', name: 'Breads' },
      { slug: 'buns-pav', name: 'Buns & Pav' },
      { slug: 'cakes-pastries', name: 'Cakes & Pastries' },
      { slug: 'cookies-rusks', name: 'Cookies & Rusks' },
    ],
  },
  {
    slug: 'pantry', code: 'PAN', name: 'Pantry', emoji: '🫙', color: '#b5651d',
    tagline: 'Everything the kitchen cupboard needs.',
    description: 'Rice, atta, dals, oils, spices, sauces, breakfast staples and sweeteners from trusted millers and small producers.',
    subcategories: [
      { slug: 'rice-grains', name: 'Rice & Grains' },
      { slug: 'atta-flours', name: 'Atta & Flours' },
      { slug: 'pulses-dals', name: 'Pulses & Dals' },
      { slug: 'oils', name: 'Oils' },
      { slug: 'spices-masalas', name: 'Spices & Masalas' },
      { slug: 'sauces-spreads', name: 'Sauces & Spreads' },
      { slug: 'breakfast', name: 'Breakfast & Cereals' },
      { slug: 'sweeteners', name: 'Sweeteners & Pulps' },
    ],
  },
  {
    slug: 'beverages', code: 'BEV', name: 'Beverages', emoji: '☕', color: '#7a4b2a',
    tagline: 'Tea, coffee and everything to sip.',
    description: 'Single-estate teas, filter coffee, cold-pressed juices, sparkling water and health drinks.',
    subcategories: [
      { slug: 'tea', name: 'Tea' },
      { slug: 'coffee', name: 'Coffee' },
      { slug: 'juices', name: 'Juices' },
      { slug: 'water-soda', name: 'Water & Soda' },
      { slug: 'health-drinks', name: 'Health Drinks' },
    ],
  },
  {
    slug: 'snacks', code: 'SNA', name: 'Snacks', emoji: '🥜', color: '#d98324',
    tagline: 'Crunchy, salty, sweet and a little healthy.',
    description: 'Namkeen, chips, biscuits, nuts, chocolates and wholesome bars for every mood.',
    subcategories: [
      { slug: 'chips-namkeen', name: 'Chips & Namkeen' },
      { slug: 'biscuits', name: 'Biscuits' },
      { slug: 'nuts-dried-fruit', name: 'Nuts & Dried Fruit' },
      { slug: 'chocolates', name: 'Chocolates' },
      { slug: 'healthy-bars', name: 'Healthy Bars' },
    ],
  },
  {
    slug: 'household', code: 'HOU', name: 'Household', emoji: '🧼', color: '#2f9e9e',
    tagline: 'Gentle on homes, kinder to the planet.',
    description: 'Cleaning, laundry, paper goods and personal care, with plenty of plant-based and refill options.',
    subcategories: [
      { slug: 'cleaning', name: 'Cleaning' },
      { slug: 'laundry', name: 'Laundry' },
      { slug: 'paper-disposables', name: 'Paper & Disposables' },
      { slug: 'personal-care', name: 'Personal Care' },
    ],
  },
  {
    slug: 'kitchenware', code: 'KIT', name: 'Kitchenware', emoji: '🍳', color: '#6b6f7a',
    tagline: 'Tools that make cooking a pleasure.',
    description: 'Cookware, small appliances, storage, tableware and tools. Appliances carry a 1-year manufacturer warranty.',
    subcategories: [
      { slug: 'cookware', name: 'Cookware' },
      { slug: 'appliances', name: 'Appliances' },
      { slug: 'storage', name: 'Storage' },
      { slug: 'tableware', name: 'Tableware' },
      { slug: 'tools', name: 'Kitchen Tools' },
    ],
  },
];

export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
export const getCategory = (slug) => categoryBySlug[slug] || null;
export const getSubcategory = (catSlug, subSlug) =>
  categoryBySlug[catSlug]?.subcategories.find((s) => s.slug === subSlug) || null;
