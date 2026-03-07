require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(cors());

// --- Health Check ---
app.get('/', (req, res) => {
  res.json({ message: "Vasili's Kitchen API is online", status: 'healthy' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Platform API is running!' });
});

// --- AUTHENTICATION API ---
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, mobile_number, role } = req.body;
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await db.query(
      'INSERT INTO users (name, email, password, mobile_number, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, mobile_number, role || 'customer']
    );

    // Auto-generate token for immediate login after register
    const token = jwt.sign(
      { id: newUser.lastID, role: role || 'customer' },
      process.env.JWT_SECRET || 'supersecretjwtkey',
      { expiresIn: '1d' }
    );

    res.status(201).json({
      token,
      user: { id: newUser.lastID, name, email, mobile_number, role: role || 'customer' }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, mobile_number, password } = req.body;
  try {
    let user;
    if (email) {
      user = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    } else if (mobile_number) {
      user = await db.query('SELECT * FROM users WHERE mobile_number = ?', [mobile_number]);
    }

    if (!user || user.rows.length === 0) return res.status(400).json({ error: 'Account not found with provided identifier.' });

    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) return res.status(400).json({ error: 'Incorrect password.' });

    const token = jwt.sign(
      { id: user.rows[0].id, role: user.rows[0].role },
      process.env.JWT_SECRET || 'supersecretjwtkey',
      { expiresIn: '1d' }
    );

    // Returning comprehensive user info
    res.json({
      token,
      user: {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        mobile_number: user.rows[0].mobile_number,
        role: user.rows[0].role
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- AUTH MIDDLEWARE ---
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'supersecretjwtkey');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
};

const warehouseMiddleware = (req, res, next) => {
  if (req.user && (req.user.role === 'warehouse' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ error: 'Access denied. Warehouse role required.' });
  }
};

// --- PRODUCTS API ---
app.get('/api/products', async (req, res) => {
  try {
    const products = await db.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(products.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', authMiddleware, adminMiddleware, async (req, res) => {
  const { name, description, price_inr, category, image_url, stock } = req.body;
  try {
    const newProduct = await db.query(
      'INSERT INTO products (name, description, price_inr, category, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description, price_inr, category, image_url, stock]
    );
    res.status(201).json({ id: newProduct.lastID, name, category, price_inr, stock });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  const { name, description, price_inr, category, image_url, stock } = req.body;
  try {
    await db.query(
      'UPDATE products SET name=?, description=?, price_inr=?, category=?, image_url=?, stock=? WHERE id=?',
      [name, description, price_inr, category, image_url, stock, id]
    );
    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM products WHERE id=?', [id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ORDERS API ---
app.post('/api/orders', async (req, res) => {
  // Create an order
  const { user_id, cartItems, total_amount, currency, address } = req.body;
  try {
    // Note: Due to limitations mapped with SQLite wrappers asynchronously, we will process sequentially
    // Create main order record
    const orderRes = await db.query(
      'INSERT INTO orders (user_id, total_amount, currency, order_status, payment_status, address) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id, total_amount, currency || 'INR', 'Order Received', 'Paid', address]
    );

    // Fallback getter since our simplistic DB returning mock handles lastID
    const orderId = orderRes.lastID;

    // Map and insert all items into Order Items table
    for (let item of cartItems) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.id, item.quantity, item.price_inr]
      );
      // Reduce stock
      await db.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.id]
      );
    }

    // Initialize Warehouse Status
    await db.query(
      'INSERT INTO warehouse_status (order_id) VALUES (?)',
      [orderId]
    );

    res.status(201).json({ message: 'Order placed successfully', orderId });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders', authMiddleware, async (req, res) => {
  // Admin/Warehouse fetch all orders or specific user fetches their logic
  try {
    let orders;
    if (req.user.role === 'admin' || req.user.role === 'warehouse') {
      orders = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
      // Fetch items for each order
      for (let order of orders.rows) {
        const items = await db.query(
          'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
          [order.id]
        );
        order.items = items.rows;
      }
    } else {
      orders = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
      for (let order of orders.rows) {
        const items = await db.query(
          'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
          [order.id]
        );
        order.items = items.rows;
      }
    }
    res.json(orders.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Order status (Warehouse endpoint)
app.put('/api/orders/:id/status', authMiddleware, warehouseMiddleware, async (req, res) => {
  const { id } = req.params;
  const { status, user_id } = req.body;
  try {
    await db.query(
      'UPDATE orders SET order_status = ? WHERE id = ?',
      [status, id]
    );

    // Update warehouse metrics based on status flow
    if (status === 'Packed') {
      await db.query('UPDATE warehouse_status SET packed = 1, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?', [user_id, id]);
    } else if (status === 'Shipped') {
      await db.query('UPDATE warehouse_status SET shipped = 1, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?', [user_id, id]);
    } else if (status === 'Delivered') {
      await db.query('UPDATE warehouse_status SET delivered = 1, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?', [user_id, id]);
    }

    const updatedOrder = await db.query('SELECT * FROM orders WHERE id=?', [id]);
    res.json(updatedOrder.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
