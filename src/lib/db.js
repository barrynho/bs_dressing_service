import fs from 'fs/promises';
import path from 'path';
import mysql from 'mysql2/promise';

const DB_PATH = path.join(process.cwd(), 'src/data/db.json');

// Configuration du pool de connexion MySQL (WAMP Server)
let pool = null;

function getPool() {
  if (pool) return pool;
  try {
    const connectionUri = process.env.MYSQL_URL || process.env.DATABASE_URL;
    if (connectionUri) {
      pool = mysql.createPool(connectionUri);
    } else {
      pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'bs_dressing_service',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
    }
    return pool;
  } catch (err) {
    console.error("Erreur de création du pool MySQL :", err);
    return null;
  }
}

// Fonction utilitaire pour exécuter des requêtes sur la base MySQL
async function tryQuery(sql, params = []) {
  const p = getPool();
  if (!p) throw new Error("Pool MySQL non initialisé");
  const [rows] = await p.execute(sql, params);
  return rows;
}

// Méthodes de lecture et écriture de secours (Fichier JSON local)
async function readData() {
  try {
    const fileContent = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error("Erreur de lecture de la base de données JSON :", error);
    return { products: [], users: [], orders: [], messages: [] };
  }
}

async function writeData(data) {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error("Erreur d'écriture dans la base de données JSON :", error);
    return false;
  }
}

export const db = {
  // PRODUCTS
  async getProducts() {
    try {
      const rows = await tryQuery("SELECT * FROM products");
      return rows.map(p => ({
        ...p,
        price: parseFloat(p.price),
        discountPercent: parseInt(p.discountPercent),
        stock: parseInt(p.stock),
        rating: parseFloat(p.rating),
        materials: JSON.parse(p.materials || '[]'),
        colors: JSON.parse(p.colors || '[]'),
        images: JSON.parse(p.images || '[]'),
        reviews: JSON.parse(p.reviews || '[]')
      }));
    } catch (err) {
      console.warn("MySQL getProducts échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.products || [];
    }
  },

  async getProductById(id) {
    try {
      const rows = await tryQuery("SELECT * FROM products WHERE id = ?", [id]);
      if (rows.length === 0) return null;
      const p = rows[0];
      return {
        ...p,
        price: parseFloat(p.price),
        discountPercent: parseInt(p.discountPercent),
        stock: parseInt(p.stock),
        rating: parseFloat(p.rating),
        materials: JSON.parse(p.materials || '[]'),
        colors: JSON.parse(p.colors || '[]'),
        images: JSON.parse(p.images || '[]'),
        reviews: JSON.parse(p.reviews || '[]')
      };
    } catch (err) {
      console.warn("MySQL getProductById échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.products.find(p => p.id === id) || null;
    }
  },

  async createProduct(product) {
    const newProduct = {
      id: product.id || `prod-${Date.now()}`,
      rating: 5.0,
      reviews: [],
      ...product
    };
    try {
      await tryQuery(
        "INSERT INTO products (id, name, category, price, discountPercent, description, materials, dimensions, colors, stock, rating, images, reviews) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          newProduct.id,
          newProduct.name,
          newProduct.category,
          newProduct.price,
          newProduct.discountPercent || 0,
          newProduct.description,
          JSON.stringify(newProduct.materials || []),
          newProduct.dimensions,
          JSON.stringify(newProduct.colors || []),
          newProduct.stock || 0,
          newProduct.rating,
          JSON.stringify(newProduct.images || []),
          JSON.stringify(newProduct.reviews || [])
        ]
      );
      return newProduct;
    } catch (err) {
      console.warn("MySQL createProduct échec, repli sur JSON :", err.message);
      const data = await readData();
      data.products.push(newProduct);
      await writeData(data);
      return newProduct;
    }
  },

  async updateProduct(id, updatedProduct) {
    try {
      const existing = await this.getProductById(id);
      if (!existing) return null;
      const merged = { ...existing, ...updatedProduct };
      await tryQuery(
        "UPDATE products SET name = ?, category = ?, price = ?, discountPercent = ?, description = ?, materials = ?, dimensions = ?, colors = ?, stock = ?, rating = ?, images = ?, reviews = ? WHERE id = ?",
        [
          merged.name,
          merged.category,
          merged.price,
          merged.discountPercent,
          merged.description,
          JSON.stringify(merged.materials),
          merged.dimensions,
          JSON.stringify(merged.colors),
          merged.stock,
          merged.rating,
          JSON.stringify(merged.images),
          JSON.stringify(merged.reviews),
          id
        ]
      );
      return merged;
    } catch (err) {
      console.warn("MySQL updateProduct échec, repli sur JSON :", err.message);
      const data = await readData();
      const index = data.products.findIndex(p => p.id === id);
      if (index === -1) return null;
      
      data.products[index] = { ...data.products[index], ...updatedProduct };
      await writeData(data);
      return data.products[index];
    }
  },

  async deleteProduct(id) {
    try {
      const result = await tryQuery("DELETE FROM products WHERE id = ?", [id]);
      return result.affectedRows > 0;
    } catch (err) {
      console.warn("MySQL deleteProduct échec, repli sur JSON :", err.message);
      const data = await readData();
      const initialLength = data.products.length;
      data.products = data.products.filter(p => p.id !== id);
      if (data.products.length === initialLength) return false;
      await writeData(data);
      return true;
    }
  },

  // USERS
  async getUsers() {
    try {
      const rows = await tryQuery("SELECT * FROM users");
      return rows;
    } catch (err) {
      console.warn("MySQL getUsers échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.users || [];
    }
  },

  async getUserByEmail(email) {
    try {
      const rows = await tryQuery("SELECT * FROM users WHERE LOWER(email) = LOWER(?)", [email]);
      return rows[0] || null;
    } catch (err) {
      console.warn("MySQL getUserByEmail échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    }
  },

  async createUser(user) {
    const newUser = {
      id: user.id || `user-${Date.now()}`,
      role: 'customer',
      phone: '',
      ...user
    };
    try {
      await tryQuery(
        "INSERT INTO users (id, email, password, name, phone, role) VALUES (?, ?, ?, ?, ?, ?)",
        [newUser.id, newUser.email, newUser.password, newUser.name, newUser.phone, newUser.role]
      );
      return newUser;
    } catch (err) {
      console.warn("MySQL createUser échec, repli sur JSON :", err.message);
      const data = await readData();
      data.users.push(newUser);
      await writeData(data);
      return newUser;
    }
  },

  // ORDERS
  async getOrders() {
    try {
      const rows = await tryQuery("SELECT * FROM orders ORDER BY date DESC");
      return rows.map(o => ({
        ...o,
        subtotal: parseFloat(o.subtotal),
        shipping: parseFloat(o.shipping),
        tax: parseFloat(o.tax),
        total: parseFloat(o.total),
        items: JSON.parse(o.items || '[]'),
        shippingAddress: JSON.parse(o.shippingAddress || '{}')
      }));
    } catch (err) {
      console.warn("MySQL getOrders échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.orders || [];
    }
  },

  async getOrdersByUser(email) {
    try {
      const rows = await tryQuery("SELECT * FROM orders WHERE LOWER(userEmail) = LOWER(?) ORDER BY date DESC", [email]);
      return rows.map(o => ({
        ...o,
        subtotal: parseFloat(o.subtotal),
        shipping: parseFloat(o.shipping),
        tax: parseFloat(o.tax),
        total: parseFloat(o.total),
        items: JSON.parse(o.items || '[]'),
        shippingAddress: JSON.parse(o.shippingAddress || '{}')
      }));
    } catch (err) {
      console.warn("MySQL getOrdersByUser échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.orders.filter(o => o.userEmail.toLowerCase() === email.toLowerCase()) || [];
    }
  },

  async getOrderById(id) {
    try {
      const rows = await tryQuery("SELECT * FROM orders WHERE id = ?", [id]);
      if (rows.length === 0) return null;
      const o = rows[0];
      return {
        ...o,
        subtotal: parseFloat(o.subtotal),
        shipping: parseFloat(o.shipping),
        tax: parseFloat(o.tax),
        total: parseFloat(o.total),
        items: JSON.parse(o.items || '[]'),
        shippingAddress: JSON.parse(o.shippingAddress || '{}')
      };
    } catch (err) {
      console.warn("MySQL getOrderById échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.orders.find(o => o.id === id) || null;
    }
  },

  async createOrder(order) {
    const newOrder = {
      id: order.id || `cmd-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      status: 'En attente',
      deliveryStatus: 'Reçue',
      ...order
    };
    try {
      await tryQuery(
        "INSERT INTO orders (id, userEmail, date, items, subtotal, shipping, tax, total, paymentMethod, status, deliveryStatus, shippingAddress) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          newOrder.id,
          newOrder.userEmail,
          newOrder.date,
          JSON.stringify(newOrder.items),
          newOrder.subtotal,
          newOrder.shipping,
          newOrder.tax,
          newOrder.total,
          newOrder.paymentMethod,
          newOrder.status,
          newOrder.deliveryStatus,
          JSON.stringify(newOrder.shippingAddress)
        ]
      );
      return newOrder;
    } catch (err) {
      console.warn("MySQL createOrder échec, repli sur JSON :", err.message);
      const data = await readData();
      data.orders.unshift(newOrder);
      await writeData(data);
      return newOrder;
    }
  },

  async updateOrder(id, updatedOrder) {
    try {
      const existing = await this.getOrderById(id);
      if (!existing) return null;
      const merged = { ...existing, ...updatedOrder };
      await tryQuery(
        "UPDATE orders SET userEmail = ?, date = ?, items = ?, subtotal = ?, shipping = ?, tax = ?, total = ?, paymentMethod = ?, status = ?, deliveryStatus = ?, shippingAddress = ? WHERE id = ?",
        [
          merged.userEmail,
          merged.date,
          JSON.stringify(merged.items),
          merged.subtotal,
          merged.shipping,
          merged.tax,
          merged.total,
          merged.paymentMethod,
          merged.status,
          merged.deliveryStatus,
          JSON.stringify(merged.shippingAddress),
          id
        ]
      );
      return merged;
    } catch (err) {
      console.warn("MySQL updateOrder échec, repli sur JSON :", err.message);
      const data = await readData();
      const index = data.orders.findIndex(o => o.id === id);
      if (index === -1) return null;
      
      data.orders[index] = { ...data.orders[index], ...updatedOrder };
      await writeData(data);
      return data.orders[index];
    }
  },

  // MESSAGES (CONTACT)
  async getMessages() {
    try {
      const rows = await tryQuery("SELECT * FROM messages ORDER BY date DESC");
      return rows;
    } catch (err) {
      console.warn("MySQL getMessages échec, repli sur JSON :", err.message);
      const data = await readData();
      return data.messages || [];
    }
  },

  async createMessage(msg) {
    const newMessage = {
      id: `msg-${Date.now()}`,
      date: new Date().toISOString(),
      ...msg
    };
    try {
      await tryQuery(
        "INSERT INTO messages (id, date, name, email, subject, message) VALUES (?, ?, ?, ?, ?, ?)",
        [
          newMessage.id,
          newMessage.date,
          newMessage.name,
          newMessage.email,
          newMessage.subject || '',
          newMessage.message
        ]
      );
      return newMessage;
    } catch (err) {
      console.warn("MySQL createMessage échec, repli sur JSON :", err.message);
      const data = await readData();
      data.messages.push(newMessage);
      await writeData(data);
      return newMessage;
    }
  }
};
