const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Use SQLite database in memory or simple file (here we use a file for persistence)
// For cloud deployments, DB_PATH can be set to point to a persistent volume (e.g., /app/data/foodstore.db)
const dbPath = process.env.DB_PATH || path.resolve(__dirname, 'foodstore.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite database', err);
    } else {
        console.log('Connected to SQLite database at', dbPath);
        initializeDb();
    }
});

// A small utility function to wrap sqlite queries into Promises like our pg pool
const query = (text, params = []) => {
    return new Promise((resolve, reject) => {
        // Extremely basic RegEx to catch SELECTs vs INSERTS to return proper row vs metadata
        if (text.trim().toUpperCase().startsWith('SELECT')) {
            db.all(text, params, (err, rows) => {
                if (err) reject(err);
                else resolve({ rows });
            });
        } else {
            db.run(text, params, function (err) {
                if (err) reject(err);
                else resolve({ rowCount: this.changes, lastID: this.lastID, rows: [{ id: this.lastID }] }); // Mock pg returning format
            });
        }
    });
};

function initializeDb() {
    db.serialize(() => {
        // 1. Users
        db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        mobile_number TEXT,
        role TEXT NOT NULL DEFAULT 'customer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

        // 2. Products
        db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price_inr REAL NOT NULL,
        category TEXT,
        image_url TEXT,
        stock INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

        // 3. Orders
        db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        total_amount REAL NOT NULL,
        currency TEXT NOT NULL DEFAULT 'INR',
        address TEXT,
        order_status TEXT NOT NULL DEFAULT 'Order Received',
        payment_status TEXT NOT NULL DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
    )`);

        // 4. Order Items
        db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER NOT NULL CHECK(quantity > 0),
        price REAL NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
    )`);

        // 5. Warehouse
        db.run(`CREATE TABLE IF NOT EXISTS warehouse_status (
        order_id INTEGER PRIMARY KEY,
        packed BOOLEAN DEFAULT 0,
        shipped BOOLEAN DEFAULT 0,
        delivered BOOLEAN DEFAULT 0,
        updated_by INTEGER,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY(updated_by) REFERENCES users(id) ON DELETE SET NULL
    )`);

        // --- SEED INITIAL DATA IF NO PRODUCTS ---
        db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
            if (!err && row.count === 0) {
                console.log("Empty database detected. Seeding dummy products into SQLite...");
                const stmt = db.prepare("INSERT INTO products (name, description, price_inr, category, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)");
                const products = [
                    ['Spicy Chicken Burger', 'Crispy chicken patty with our signature spicy sauce, fresh lettuce, and tomatoes.', 350.00, 'Fast Food', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', 50],
                    ['Margherita Pizza', 'Classic Italian pizza with fresh mozzarella, tomatoes, and basil.', 450.00, 'Pizza', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', 30],
                    ['Sushi Platter', 'Assorted fresh sushi rolls with soy sauce and wasabi.', 1200.00, 'Japanese', 'https://images.unsplash.com/photo-1553621042-f6e147245754?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', 15],
                    ['Paneer Tikka Masala', 'Rich and creamy North Indian curry with grilled paneer chunks.', 380.00, 'Indian', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', 40],
                    ['Chocolate Lava Cake', 'Warm chocolate cake with a gooey molten center.', 250.00, 'Dessert', 'https://images.unsplash.com/photo-1563805042-7684c8a9e9ce?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', 25],
                    ['Avocado Toast', 'Toasted sourdough with smashed avocado and cherry tomatoes.', 300.00, 'Healthy', 'https://images.unsplash.com/photo-1525351484163-7529414344d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', 20]
                ];
                products.forEach(p => stmt.run(p));
                stmt.finalize();
            }
        });
    });
}

module.exports = {
    query,
    runMockTransaction: async (queries) => {
        // Basic mock implementation since SQLite3 callback hell avoids Promises for real transactions
        try {
            db.run('BEGIN TRANSACTION');
            for (let q of queries) {
                db.run(q.text, q.params);
            }
            db.run('COMMIT');
        } catch (err) {
            db.run('ROLLBACK');
            throw err;
        }
    }
};
