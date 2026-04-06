// NatureVista Backend — Express Server
// Handles: products API, contact form, newsletter, orders

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../')));
app.use('/css', express.static(path.join(__dirname, '../public/css')));
app.use('/js', express.static(path.join(__dirname, '../public/js')));

// ===== IN-MEMORY STORE (replace with DB in production) =====
let subscribers = [];
let messages = [];
let orders = [];

// ===== PRODUCTS DATA =====
const products = [
  { id: 1, name: "Argan & Rose Hair Oil", category: "hair", price: 849, originalPrice: 1099, badge: "Bestseller", emoji: "🌹", size: "100ml", inStock: true, rating: 4.9, reviews: 248 },
  { id: 2, name: "Rosehip Glow Serum", category: "skin", price: 1199, originalPrice: 1499, badge: "New", emoji: "✨", size: "30ml", inStock: true, rating: 4.8, reviews: 182 },
  { id: 3, name: "Coconut Milk Hair Mask", category: "hair", price: 699, originalPrice: 899, badge: "Popular", emoji: "🥥", size: "200g", inStock: true, rating: 4.7, reviews: 315 },
  { id: 4, name: "Aloe & Turmeric Face Wash", category: "skin", price: 449, originalPrice: 599, badge: null, emoji: "🌿", size: "150ml", inStock: true, rating: 4.6, reviews: 420 },
  { id: 5, name: "Shea & Vanilla Body Butter", category: "body", price: 599, originalPrice: 799, badge: "Loved", emoji: "🍦", size: "150g", inStock: true, rating: 4.9, reviews: 197 },
  { id: 6, name: "Bhringraj Scalp Oil", category: "hair", price: 749, originalPrice: null, badge: "Ayurvedic", emoji: "🌱", size: "100ml", inStock: true, rating: 4.8, reviews: 143 },
  { id: 7, name: "Honey & Oat Scrub", category: "body", price: 499, originalPrice: 649, badge: null, emoji: "🍯", size: "200g", inStock: true, rating: 4.7, reviews: 289 },
  { id: 8, name: "Chamomile Eye Cream", category: "skin", price: 899, originalPrice: 1199, badge: "Premium", emoji: "🌸", size: "20ml", inStock: false, rating: 4.8, reviews: 96 }
];

// ===== API ROUTES =====

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'NatureVista API running 🌿', timestamp: new Date().toISOString() });
});

// GET all products
app.get('/api/products', (req, res) => {
  const { category, sort, inStock } = req.query;
  let result = [...products];

  if (category && category !== 'all') {
    result = result.filter(p => p.category === category);
  }
  if (inStock === 'true') {
    result = result.filter(p => p.inStock);
  }
  if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
  if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);

  res.json({ success: true, count: result.length, data: result });
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

// POST newsletter subscription
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email required' });
  }
  if (subscribers.find(s => s.email === email)) {
    return res.json({ success: true, message: 'Already subscribed! 🌿' });
  }
  subscribers.push({ email, subscribedAt: new Date().toISOString() });
  console.log(`📧 New subscriber: ${email}`);
  res.json({ success: true, message: 'Thank you for subscribing to NatureVista! 🌿' });
});

// POST contact form
app.post('/api/contact', (req, res) => {
  const { fname, lname, email, subject, message } = req.body;
  if (!fname || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email and message are required' });
  }
  const newMessage = {
    id: messages.length + 1,
    fname, lname, email, subject, message,
    createdAt: new Date().toISOString(),
    status: 'unread'
  };
  messages.push(newMessage);
  console.log(`✉️ New contact from: ${fname} ${lname} <${email}>`);
  res.json({ success: true, message: 'Message received! We\'ll reply within 24 hours. 🌿' });
});

// POST create order (checkout simulation)
app.post('/api/orders', (req, res) => {
  const { items, customerEmail, customerName, address } = req.body;
  if (!items || !items.length) {
    return res.status(400).json({ success: false, message: 'No items in order' });
  }
  const total = items.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const order = {
    id: `NV-${Date.now()}`,
    items, customerEmail, customerName, address,
    total, status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  console.log(`🛍️ New order ${order.id} — ₹${total}`);
  res.json({ success: true, message: 'Order confirmed! 🌿', orderId: order.id, total });
});

// GET order status
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  res.json({ success: true, data: order });
});

// ===== CATCH ALL — serve frontend =====
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`
  🌿 ================================
     NatureVista Server Running
     http://localhost:${PORT}
     Environment: ${process.env.NODE_ENV || 'development'}
  🌿 ================================
  `);
});

module.exports = app;
