const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Database connection
let db;
let dbType = process.env.DB_TYPE || 'mysql';

async function initDB() {
  try {
    if (dbType === 'sqlite') {
      // SQLite setup
      const dbPath = process.env.DB_PATH || './data/ecommerce.db';
      const dataDir = path.dirname(dbPath);
      
      // Ensure data directory exists
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('SQLite connection failed:', err);
          process.exit(1);
        } else {
          console.log('Connected to SQLite database');
        }
      });
      
      // Create tables if they don't exist
      await createTablesSQLite();
    } else {
      // MySQL setup
      db = await mysql.createConnection({
        host: process.env.DB_HOST || 'database',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'password',
        database: process.env.DB_NAME || 'ecommerce',
        port: process.env.DB_PORT || 3306
      });
      console.log('Connected to MySQL database');
      
      // Create tables if they don't exist
      await createTables();
    }
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
}

async function createTables() {
  try {
    // Users table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Products table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        category VARCHAR(100),
        stock_quantity INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Orders table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        total_amount DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Order items table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT,
        product_id INT,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
        INDEX idx_order_id (order_id),
        INDEX idx_product_id (product_id)
      )
    `);

    // Feedback table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS feedback (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL,
        user_id INT,
        rating INT CHECK(rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_product_id (product_id),
        INDEX idx_user_id (user_id)
      )
    `);

    // Purchases table for simple buy functionality
    await db.execute(`
      CREATE TABLE IF NOT EXISTS purchases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL,
        user_id INT,
        quantity INT NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_product_id (product_id),
        INDEX idx_user_id (user_id)
      )
    `);

    // Insert sample data
    await insertSampleData();
    console.log('Database tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
  }
}

async function createTablesSQLite() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Products table
      db.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          price REAL NOT NULL,
          category TEXT,
          stock_quantity INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Orders table
      db.run(`
        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          total_amount REAL NOT NULL,
          status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Order items table
      db.run(`
        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          quantity INTEGER NOT NULL,
          price REAL NOT NULL,
          FOREIGN KEY (order_id) REFERENCES orders(id),
          FOREIGN KEY (product_id) REFERENCES products(id)
        )
      `);

      // Feedback table
      db.run(`
        CREATE TABLE IF NOT EXISTS feedback (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          user_id INTEGER,
          rating INTEGER CHECK(rating >= 1 AND rating <= 5),
          comment TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (product_id) REFERENCES products(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Purchases table for simple buy functionality
      db.run(`
        CREATE TABLE IF NOT EXISTS purchases (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          user_id INTEGER,
          quantity INTEGER NOT NULL,
          total_price REAL NOT NULL,
          purchase_date DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (product_id) REFERENCES products(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `, (err) => {
        if (err) {
          console.error('Error creating SQLite tables:', err);
          reject(err);
        } else {
          // Insert sample data
          insertSampleDataSQLite();
          console.log('SQLite tables created successfully');
          resolve();
        }
      });
    });
  });
}

async function insertSampleData() {
  try {
    // Check if products exist
    const [products] = await db.execute('SELECT COUNT(*) as count FROM products');
    if (products[0].count === 0) {
      // Insert sample products
      await db.execute(`
        INSERT INTO products (name, description, price, category, stock_quantity) VALUES
        ('Laptop Pro', 'High-performance laptop for professionals', 1299.99, 'Electronics', 50),
        ('Wireless Mouse', 'Ergonomic wireless mouse', 29.99, 'Electronics', 100),
        ('Coffee Maker', 'Automatic coffee maker with timer', 89.99, 'Home Appliances', 30),
        ('Running Shoes', 'Comfortable running shoes for athletes', 79.99, 'Sports', 75),
        ('Backpack', 'Durable backpack for daily use', 49.99, 'Accessories', 60)
      `);
      console.log('Sample products inserted');
    }
  } catch (error) {
    console.error('Error inserting sample data:', error);
  }
}

function insertSampleDataSQLite() {
  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (err) {
      console.error('Error checking products:', err);
      return;
    }
    
    if (row.count === 0) {
      const products = [
        ['Laptop Pro', 'High-performance laptop for professionals', 1299.99, 'Electronics', 50],
        ['Wireless Mouse', 'Ergonomic wireless mouse', 29.99, 'Electronics', 100],
        ['Coffee Maker', 'Automatic coffee maker with timer', 89.99, 'Home Appliances', 30],
        ['Running Shoes', 'Comfortable running shoes for athletes', 79.99, 'Sports', 75],
        ['Backpack', 'Durable backpack for daily use', 49.99, 'Accessories', 60]
      ];
      
      const stmt = db.prepare('INSERT INTO products (name, description, price, category, stock_quantity) VALUES (?, ?, ?, ?, ?)');
      
      products.forEach(product => {
        stmt.run(product);
      });
      
      stmt.finalize();
      console.log('Sample SQLite products inserted');
    }
  });
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Products endpoints
app.get('/api/products', async (req, res) => {
  try {
    if (dbType === 'sqlite') {
      db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
        if (err) {
          res.status(500).json({ error: 'Failed to fetch products' });
        } else {
          res.json(rows);
        }
      });
    } else {
      const [products] = await db.execute('SELECT * FROM products ORDER BY created_at DESC');
      res.json(products);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    if (dbType === 'sqlite') {
      db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
          res.status(500).json({ error: 'Failed to fetch product' });
        } else if (!row) {
          res.status(404).json({ error: 'Product not found' });
        } else {
          res.json(row);
        }
      });
    } else {
      const [product] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
      if (product.length === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product[0]);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, description, price, category, stock_quantity } = req.body;
    
    if (dbType === 'sqlite') {
      db.run(
        'INSERT INTO products (name, description, price, category, stock_quantity) VALUES (?, ?, ?, ?, ?)',
        [name, description, price, category, stock_quantity || 0],
        function(err) {
          if (err) {
            res.status(500).json({ error: 'Failed to create product' });
          } else {
            res.status(201).json({ id: this.lastID, message: 'Product created successfully' });
          }
        }
      );
    } else {
      const [result] = await db.execute(
        'INSERT INTO products (name, description, price, category, stock_quantity) VALUES (?, ?, ?, ?, ?)',
        [name, description, price, category, stock_quantity || 0]
      );
      res.status(201).json({ id: result.insertId, message: 'Product created successfully' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Dashboard statistics
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    if (dbType === 'sqlite') {
      db.get('SELECT COUNT(*) as count FROM products', (err, products) => {
        if (err) {
          res.status(500).json({ error: 'Failed to fetch dashboard stats' });
          return;
        }
        
        db.get('SELECT COUNT(*) as count FROM orders', (err, orders) => {
          if (err) {
            res.status(500).json({ error: 'Failed to fetch dashboard stats' });
            return;
          }
          
          db.get('SELECT SUM(total_amount) as revenue FROM orders WHERE status = "completed"', (err, revenue) => {
            if (err) {
              res.status(500).json({ error: 'Failed to fetch dashboard stats' });
              return;
            }
            
            db.get('SELECT COUNT(*) as count FROM products WHERE stock_quantity < 10', (err, lowStock) => {
              if (err) {
                res.status(500).json({ error: 'Failed to fetch dashboard stats' });
                return;
              }
              
              db.get('SELECT COUNT(*) as count FROM purchases', (err, purchases) => {
                if (err) {
                  res.status(500).json({ error: 'Failed to fetch dashboard stats' });
                  return;
                }
                
                db.get('SELECT COUNT(*) as count FROM feedback', (err, reviews) => {
                  if (err) {
                    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
                    return;
                  }
                  
                  res.json({
                    totalProducts: products.count,
                    totalOrders: orders.count,
                    totalRevenue: revenue.revenue || 0,
                    lowStockItems: lowStock.count,
                    totalPurchases: purchases.count,
                    totalReviews: reviews.count
                  });
                });
              });
            });
          });
        });
      });
    } else {
      const [totalProducts] = await db.execute('SELECT COUNT(*) as count FROM products');
      const [totalOrders] = await db.execute('SELECT COUNT(*) as count FROM orders');
      const [totalRevenue] = await db.execute('SELECT SUM(total_amount) as revenue FROM orders WHERE status = "completed"');
      const [lowStock] = await db.execute('SELECT COUNT(*) as count FROM products WHERE stock_quantity < 10');
      const [totalPurchases] = await db.execute('SELECT COUNT(*) as count FROM purchases');
      const [totalReviews] = await db.execute('SELECT COUNT(*) as count FROM feedback');
      
      res.json({
        totalProducts: totalProducts[0].count,
        totalOrders: totalOrders[0].count,
        totalRevenue: totalRevenue[0].revenue || 0,
        lowStockItems: lowStock[0].count,
        totalPurchases: totalPurchases[0].count,
        totalReviews: totalReviews[0].count
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// Orders endpoints
app.get('/api/orders', async (req, res) => {
  try {
    if (dbType === 'sqlite') {
      db.all(`
        SELECT o.*, u.username 
        FROM orders o 
        LEFT JOIN users u ON o.user_id = u.id 
        ORDER BY o.created_at DESC
      `, (err, rows) => {
        if (err) {
          res.status(500).json({ error: 'Failed to fetch orders' });
        } else {
          res.json(rows);
        }
      });
    } else {
      const [orders] = await db.execute(`
        SELECT o.*, u.username 
        FROM orders o 
        LEFT JOIN users u ON o.user_id = u.id 
        ORDER BY o.created_at DESC
      `);
      res.json(orders);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { user_id, items } = req.body;
    
    // Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      const [product] = await db.execute('SELECT price FROM products WHERE id = ?', [item.product_id]);
      totalAmount += product[0].price * item.quantity;
    }
    
    // Create order
    const [orderResult] = await db.execute(
      'INSERT INTO orders (user_id, total_amount) VALUES (?, ?)',
      [user_id, totalAmount]
    );
    
    // Add order items
    for (const item of items) {
      const [product] = await db.execute('SELECT price FROM products WHERE id = ?', [item.product_id]);
      await db.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderResult.insertId, item.product_id, item.quantity, product[0].price]
      );
    }
    
    res.status(201).json({ id: orderResult.insertId, totalAmount, message: 'Order created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Feedback endpoints
app.get('/api/products/:id/feedback', async (req, res) => {
  try {
    const productId = req.params.id;
    
    if (dbType === 'sqlite') {
      db.all(`
        SELECT f.*, u.username 
        FROM feedback f 
        LEFT JOIN users u ON f.user_id = u.id 
        WHERE f.product_id = ? 
        ORDER BY f.created_at DESC
      `, [productId], (err, rows) => {
        if (err) {
          res.status(500).json({ error: 'Failed to fetch feedback' });
        } else {
          res.json(rows);
        }
      });
    } else {
      const [feedback] = await db.execute(`
        SELECT f.*, u.username 
        FROM feedback f 
        LEFT JOIN users u ON f.user_id = u.id 
        WHERE f.product_id = ? 
        ORDER BY f.created_at DESC
      `, [productId]);
      res.json(feedback);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

app.post('/api/products/:id/feedback', async (req, res) => {
  try {
    const productId = req.params.id;
    const { user_id, rating, comment } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    
    if (dbType === 'sqlite') {
      db.run(
        'INSERT INTO feedback (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
        [productId, user_id || null, rating, comment],
        function(err) {
          if (err) {
            res.status(500).json({ error: 'Failed to add feedback' });
          } else {
            res.status(201).json({ id: this.lastID, message: 'Feedback added successfully' });
          }
        }
      );
    } else {
      const [result] = await db.execute(
        'INSERT INTO feedback (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
        [productId, user_id || null, rating, comment]
      );
      res.status(201).json({ id: result.insertId, message: 'Feedback added successfully' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to add feedback' });
  }
});

// Buy product endpoint
app.post('/api/products/:id/buy', async (req, res) => {
  try {
    const productId = req.params.id;
    const { user_id, quantity } = req.body;
    
    if (!quantity || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than 0' });
    }
    
    // Get product details and check stock
    if (dbType === 'sqlite') {
      db.get('SELECT * FROM products WHERE id = ?', [productId], (err, product) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to fetch product' });
        }
        
        if (!product) {
          return res.status(404).json({ error: 'Product not found' });
        }
        
        if (product.stock_quantity < quantity) {
          return res.status(400).json({ error: 'Insufficient stock' });
        }
        
        const totalPrice = product.price * quantity;
        
        // Update stock
        db.run(
          'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
          [quantity, productId]
        );
        
        // Record purchase
        db.run(
          'INSERT INTO purchases (product_id, user_id, quantity, total_price) VALUES (?, ?, ?, ?)',
          [productId, user_id || null, quantity, totalPrice],
          function(err) {
            if (err) {
              res.status(500).json({ error: 'Failed to process purchase' });
            } else {
              res.status(201).json({ 
                id: this.lastID, 
                message: 'Purchase successful',
                total_price: totalPrice,
                quantity: quantity
              });
            }
          }
        );
      });
    } else {
      const [product] = await db.execute('SELECT * FROM products WHERE id = ?', [productId]);
      
      if (!product || product.length === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      if (product[0].stock_quantity < quantity) {
        return res.status(400).json({ error: 'Insufficient stock' });
      }
      
      const totalPrice = product[0].price * quantity;
      
      // Update stock
      await db.execute('UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', [quantity, productId]);
      
      // Record purchase
      const [result] = await db.execute(
        'INSERT INTO purchases (product_id, user_id, quantity, total_price) VALUES (?, ?, ?, ?)',
        [productId, user_id || null, quantity, totalPrice]
      );
      
      res.status(201).json({ 
        id: result.insertId, 
        message: 'Purchase successful',
        total_price: totalPrice,
        quantity: quantity
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to process purchase' });
  }
});

// Get purchases for a user
app.get('/api/purchases/:user_id?', async (req, res) => {
  try {
    const userId = req.params.user_id || 1; // Default to user 1 if not specified
    
    if (dbType === 'sqlite') {
      db.all(`
        SELECT p.*, pr.name as product_name, pr.price as product_price
        FROM purchases p
        LEFT JOIN products pr ON p.product_id = pr.id
        WHERE p.user_id = ?
        ORDER BY p.purchase_date DESC
      `, [userId], (err, rows) => {
        if (err) {
          res.status(500).json({ error: 'Failed to fetch purchases' });
        } else {
          res.json(rows);
        }
      });
    } else {
      const [purchases] = await db.execute(`
        SELECT p.*, pr.name as product_name, pr.price as product_price
        FROM purchases p
        LEFT JOIN products pr ON p.product_id = pr.id
        WHERE p.user_id = ?
        ORDER BY p.purchase_date DESC
      `, [userId]);
      res.json(purchases);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch purchases' });
  }
});

// Start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  if (db) await db.end();
  process.exit(0);
});
