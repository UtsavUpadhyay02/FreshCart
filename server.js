/**
 * FreshCart Grocery App — Express Server
 * Agent 2: Backend Logic
 *
 * Provides REST API for products, cart, and orders.
 * Uses in-memory storage for demo purposes.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Seed Data: Products ────────────────────────────────
const products = [
  // Fruits
  { id: 1,  name: 'Organic Apples',      price: 4.99, category: 'fruits',     emoji: '🍎', unit: 'lb',    inStock: true,  description: 'Crisp and sweet organic Fuji apples, perfect for snacking or baking.',       rating: 4.8 },
  { id: 2,  name: 'Ripe Bananas',        price: 1.29, category: 'fruits',     emoji: '🍌', unit: 'bunch', inStock: true,  description: 'Naturally ripened bananas, great source of potassium and energy.',            rating: 4.6 },
  { id: 3,  name: 'Fresh Strawberries',  price: 5.49, category: 'fruits',     emoji: '🍓', unit: 'box',   inStock: true,  description: 'Sweet, juicy strawberries picked at peak ripeness.',                         rating: 4.9 },
  { id: 4,  name: 'Navel Oranges',       price: 3.99, category: 'fruits',     emoji: '🍊', unit: 'bag',   inStock: true,  description: 'Seedless navel oranges bursting with Vitamin C.',                            rating: 4.7 },
  { id: 5,  name: 'Wild Blueberries',    price: 6.99, category: 'fruits',     emoji: '🫐', unit: 'box',   inStock: true,  description: 'Antioxidant-rich wild blueberries, smaller and more flavorful.',              rating: 4.8 },
  // Vegetables
  { id: 6,  name: 'Fresh Broccoli',      price: 2.49, category: 'vegetables', emoji: '🥦', unit: 'head',  inStock: true,  description: 'Tender green broccoli florets, loaded with vitamins.',                       rating: 4.5 },
  { id: 7,  name: 'Baby Carrots',        price: 1.99, category: 'vegetables', emoji: '🥕', unit: 'bag',   inStock: true,  description: 'Sweet and crunchy baby carrots, perfect for snacking.',                      rating: 4.4 },
  { id: 8,  name: 'Roma Tomatoes',       price: 2.99, category: 'vegetables', emoji: '🍅', unit: 'lb',    inStock: true,  description: 'Firm Roma tomatoes ideal for sauces, salads, and cooking.',                  rating: 4.6 },
  { id: 9,  name: 'Baby Spinach',        price: 3.49, category: 'vegetables', emoji: '🥬', unit: 'bag',   inStock: true,  description: 'Tender baby spinach leaves, ready to eat and rich in iron.',                 rating: 4.7 },
  { id: 10, name: 'Bell Peppers',        price: 4.29, category: 'vegetables', emoji: '🫑', unit: 'pack',  inStock: true,  description: 'Colorful tri-pack of red, yellow, and green bell peppers.',                  rating: 4.5 },
  { id: 11, name: 'Hass Avocados',       price: 5.99, category: 'vegetables', emoji: '🥑', unit: 'bag',   inStock: true,  description: 'Perfectly ripe Hass avocados, creamy and ready to eat.',                     rating: 4.9 },
  // Dairy
  { id: 12, name: 'Whole Milk',          price: 4.49, category: 'dairy',      emoji: '🥛', unit: 'gal',   inStock: true,  description: 'Farm-fresh whole milk, pasteurized and vitamin D fortified.',                rating: 4.6 },
  { id: 13, name: 'Cheddar Cheese',      price: 5.99, category: 'dairy',      emoji: '🧀', unit: 'block', inStock: true,  description: 'Aged sharp cheddar cheese with rich, complex flavor.',                      rating: 4.8 },
  { id: 14, name: 'Greek Yogurt',        price: 5.49, category: 'dairy',      emoji: '🍦', unit: 'tub',   inStock: true,  description: 'Thick, creamy Greek yogurt with live active cultures.',                      rating: 4.7 },
  { id: 15, name: 'Organic Butter',      price: 6.29, category: 'dairy',      emoji: '🧈', unit: 'pack',  inStock: true,  description: 'European-style organic butter made from grass-fed cream.',                   rating: 4.8 },
  { id: 16, name: 'Free-Range Eggs',     price: 5.99, category: 'dairy',      emoji: '🥚', unit: 'dozen', inStock: true,  description: 'Cage-free, pasture-raised eggs with deep orange yolks.',                    rating: 4.9 },
  // Bakery
  { id: 17, name: 'Sourdough Bread',     price: 5.49, category: 'bakery',     emoji: '🍞', unit: 'loaf',  inStock: true,  description: 'Artisan sourdough with a crispy crust and tangy flavor.',                    rating: 4.8 },
  { id: 18, name: 'Butter Croissants',   price: 6.99, category: 'bakery',     emoji: '🥐', unit: 'pack',  inStock: true,  description: 'Flaky, golden croissants made with real French butter.',                     rating: 4.9 },
  { id: 19, name: 'Everything Bagels',   price: 4.49, category: 'bakery',     emoji: '🥯', unit: 'pack',  inStock: true,  description: 'Classic everything bagels topped with sesame, poppy, and garlic.',           rating: 4.6 },
  { id: 20, name: 'Blueberry Muffins',   price: 5.99, category: 'bakery',     emoji: '🧁', unit: 'pack',  inStock: true,  description: 'Moist muffins bursting with fresh blueberries and a crumb topping.',         rating: 4.7 },
  // Beverages
  { id: 21, name: 'Fresh Orange Juice',  price: 6.49, category: 'beverages',  emoji: '🧃', unit: 'bottle',inStock: true,  description: 'Not-from-concentrate orange juice, cold-pressed daily.',                     rating: 4.7 },
  { id: 22, name: 'Arabica Coffee',      price: 12.99,category: 'beverages',  emoji: '☕', unit: 'bag',   inStock: true,  description: 'Single-origin Arabica coffee beans, medium roast.',                          rating: 4.9 },
  { id: 23, name: 'Green Tea',           price: 7.99, category: 'beverages',  emoji: '🍵', unit: 'box',   inStock: true,  description: 'Premium Japanese Sencha green tea, antioxidant-rich.',                       rating: 4.6 },
  { id: 24, name: 'Berry Smoothie',      price: 5.99, category: 'beverages',  emoji: '🥤', unit: 'bottle',inStock: true,  description: 'Cold-pressed berry smoothie with açaí, banana, and strawberry.',             rating: 4.8 },
  // Snacks
  { id: 25, name: 'Honey Granola',       price: 7.49, category: 'snacks',     emoji: '🥣', unit: 'bag',   inStock: true,  description: 'Crunchy oat granola with raw honey, almonds, and dried fruit.',              rating: 4.7 },
  { id: 26, name: 'Dark Chocolate',      price: 4.99, category: 'snacks',     emoji: '🍫', unit: 'bar',   inStock: true,  description: '72% cacao dark chocolate, smooth with a hint of vanilla.',                   rating: 4.8 },
  { id: 27, name: 'Mixed Nuts',          price: 9.99, category: 'snacks',     emoji: '🥜', unit: 'jar',   inStock: true,  description: 'Roasted mix of almonds, cashews, pecans, and walnuts.',                      rating: 4.6 },
  { id: 28, name: 'Trail Mix',           price: 6.49, category: 'snacks',     emoji: '🍿', unit: 'bag',   inStock: true,  description: 'Energizing trail mix with nuts, seeds, chocolate chips, and cranberries.',   rating: 4.5 },
];

// ─── In-Memory State ────────────────────────────────────
let cart = [];          // Array of { productId, quantity }
let orders = [];        // Array of order objects
let nextOrderId = 1001;

// ─── Helper: Find product by ID ─────────────────────────
function findProduct(id) {
  return products.find(p => p.id === parseInt(id));
}

// ─── Helper: Calculate cart total ────────────────────────
function getCartWithDetails() {
  const items = cart.map(item => {
    const product = findProduct(item.productId);
    return {
      productId: item.productId,
      quantity: item.quantity,
      product,
      subtotal: product ? +(product.price * item.quantity).toFixed(2) : 0,
    };
  }).filter(item => item.product);

  const total = +items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, total, itemCount };
}

// ═══════════════════════════════════════════════════════════
// PRODUCTS API
// ═══════════════════════════════════════════════════════════

/**
 * GET /api/products
 * Query: ?category=fruits&search=apple
 */
app.get('/api/products', (req, res) => {
  let filtered = [...products];

  if (req.query.category && req.query.category !== 'all') {
    filtered = filtered.filter(p =>
      p.category === req.query.category.toLowerCase()
    );
  }

  if (req.query.search) {
    const search = req.query.search.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(search) ||
      p.description.toLowerCase().includes(search)
    );
  }

  res.json({ products: filtered, total: filtered.length });
});

/**
 * GET /api/products/:id
 */
app.get('/api/products/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

/**
 * GET /api/categories
 */
app.get('/api/categories', (req, res) => {
  const categories = [
    { id: 'all',        name: 'All Items',   emoji: '🛒' },
    { id: 'fruits',     name: 'Fruits',      emoji: '🍎' },
    { id: 'vegetables', name: 'Vegetables',  emoji: '🥦' },
    { id: 'dairy',      name: 'Dairy',       emoji: '🥛' },
    { id: 'bakery',     name: 'Bakery',      emoji: '🍞' },
    { id: 'beverages',  name: 'Beverages',   emoji: '☕' },
    { id: 'snacks',     name: 'Snacks',      emoji: '🍿' },
  ];
  res.json(categories);
});

// ═══════════════════════════════════════════════════════════
// CART API
// ═══════════════════════════════════════════════════════════

/**
 * GET /api/cart
 */
app.get('/api/cart', (req, res) => {
  res.json(getCartWithDetails());
});

/**
 * POST /api/cart
 * Body: { productId, quantity }
 */
app.post('/api/cart', (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'productId is required' });
  }

  const product = findProduct(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (!product.inStock) {
    return res.status(400).json({ error: 'Product is out of stock' });
  }

  const existing = cart.find(item => item.productId === parseInt(productId));
  if (existing) {
    existing.quantity += parseInt(quantity);
  } else {
    cart.push({ productId: parseInt(productId), quantity: parseInt(quantity) });
  }

  res.status(201).json({
    message: `${product.name} added to cart`,
    cart: getCartWithDetails(),
  });
});

/**
 * PUT /api/cart/:productId
 * Body: { quantity }
 */
app.put('/api/cart/:productId', (req, res) => {
  const { quantity } = req.body;
  const productId = parseInt(req.params.productId);

  const item = cart.find(i => i.productId === productId);
  if (!item) {
    return res.status(404).json({ error: 'Item not in cart' });
  }

  if (quantity <= 0) {
    cart = cart.filter(i => i.productId !== productId);
  } else {
    item.quantity = parseInt(quantity);
  }

  res.json({ message: 'Cart updated', cart: getCartWithDetails() });
});

/**
 * DELETE /api/cart/:productId
 */
app.delete('/api/cart/:productId', (req, res) => {
  const productId = parseInt(req.params.productId);
  const item = cart.find(i => i.productId === productId);

  if (!item) {
    return res.status(404).json({ error: 'Item not in cart' });
  }

  cart = cart.filter(i => i.productId !== productId);
  res.json({ message: 'Item removed', cart: getCartWithDetails() });
});

/**
 * DELETE /api/cart
 */
app.delete('/api/cart', (req, res) => {
  cart = [];
  res.json({ message: 'Cart cleared', cart: getCartWithDetails() });
});

// ═══════════════════════════════════════════════════════════
// ORDERS API
// ═══════════════════════════════════════════════════════════

/**
 * POST /api/orders
 * Body: { customerInfo: { name, email, address, phone } }
 */
app.post('/api/orders', (req, res) => {
  const { customerInfo } = req.body;

  if (!customerInfo || !customerInfo.name || !customerInfo.email || !customerInfo.address) {
    return res.status(400).json({ error: 'Customer name, email, and address are required' });
  }

  const cartDetails = getCartWithDetails();
  if (cartDetails.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const order = {
    id: nextOrderId++,
    items: cartDetails.items.map(item => ({
      productId: item.productId,
      name: item.product.name,
      emoji: item.product.emoji,
      price: item.product.price,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
    total: cartDetails.total,
    itemCount: cartDetails.itemCount,
    customerInfo,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours
  };

  orders.push(order);
  cart = []; // Clear cart after order

  res.status(201).json({ message: 'Order placed successfully!', order });
});

/**
 * GET /api/orders
 */
app.get('/api/orders', (req, res) => {
  res.json({ orders: orders.slice().reverse(), total: orders.length });
});

/**
 * GET /api/orders/:id
 */
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

// ─── Catch-all: serve index.html for SPA routing ────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Start Server ───────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  🛒 FreshCart Grocery App`);
  console.log(`  ────────────────────────`);
  console.log(`  ✅ Server running at http://localhost:${PORT}`);
  console.log(`  📦 ${products.length} products loaded`);
  console.log(`  🚀 Ready to serve!\n`);
});
