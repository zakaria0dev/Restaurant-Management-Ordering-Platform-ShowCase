import pg from 'pg';
import { Product, Order, Category, Coupon, Location } from './frontend/src/types.js';

const { Pool } = pg;

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:zakaria.2006@db.htekeqedbtgkosjezmae.supabase.co:5432/postgres';

let pool: pg.Pool | null = null;
let useMemoryFallback = false;

// Memory Fallback state
export const fallbackState = {
  coupons: [] as Coupon[],
  locations: [] as Location[],
  categories: [] as Category[],
  products: [] as Product[],
  orders: [] as Order[]
};

export function getPool(): pg.Pool | null {
  if (useMemoryFallback) return null;
  if (!pool) {
    try {
      pool = new Pool({
        connectionString: DATABASE_URL,
        ssl: DATABASE_URL.includes('supabase.co') ? { rejectUnauthorized: false } : undefined,
        connectionTimeoutMillis: 5000,
        idleTimeoutMillis: 10000,
        max: 10
      });
      pool.on('error', (err) => {
        console.error('Unexpected database client error', err);
      });
    } catch (e) {
      console.error('Failed to initialize postgres pool, falling back to memory state', e);
      useMemoryFallback = true;
    }
  }
  return pool;
}

export async function testConnection(): Promise<boolean> {
  const p = getPool();
  if (!p) return false;
  try {
    const client = await p.connect();
    client.release();
    return true;
  } catch (err) {
    console.error('Database connection test failed. Switching to memory fallback.', err);
    useMemoryFallback = true;
    return false;
  }
}

export async function dbQuery(text: string, params?: any[]): Promise<any> {
  const p = getPool();
  if (!p || useMemoryFallback) {
    throw new Error('Database is running in memory fallback mode.');
  }
  return p.query(text, params);
}

// Ensure database tables exist and are properly structured
export async function initializeDatabase(
  initialCategories: Category[],
  initialProducts: Product[],
  initialCoupons: Coupon[],
  initialLocations: Location[],
  initialOrders: Order[]
) {
  // Populate fallback state first
  fallbackState.categories = [...initialCategories];
  fallbackState.products = [...initialProducts];
  fallbackState.coupons = [...initialCoupons];
  fallbackState.locations = [...initialLocations];
  fallbackState.orders = [...initialOrders];

  console.log('Testing connection to Supabase Database...');
  const isConnected = await testConnection();
  if (!isConnected) {
    console.log('⚠️ Supabase connection failed. Applet is starting up in resilient In-Memory Mode.');
    return;
  }

  try {
    console.log('Database connected! Initializing tables schema...');

    // 1. Categories
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        icon VARCHAR(50),
        active BOOLEAN DEFAULT true
      );
    `);

    // 2. Products
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL,
        category VARCHAR(50) NOT NULL,
        image TEXT,
        stock INTEGER DEFAULT 0,
        low_stock_threshold INTEGER DEFAULT 3,
        active BOOLEAN DEFAULT true
      );
    `);

    // 3. Coupons
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS coupons (
        code VARCHAR(50) PRIMARY KEY,
        discount_percent INTEGER NOT NULL
      );
    `);

    // 4. Locations
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS locations (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        address TEXT NOT NULL,
        hours VARCHAR(150),
        distance VARCHAR(50),
        map_url TEXT,
        is_open BOOLEAN DEFAULT true
      );
    `);

    // 5. Orders
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(50) PRIMARY KEY,
        customer_name VARCHAR(150),
        customer_phone VARCHAR(50),
        items JSONB NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL,
        tax NUMERIC(10, 2) NOT NULL,
        total NUMERIC(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'Waiting for Payment',
        payment_method VARCHAR(50),
        amount_received NUMERIC(10, 2),
        change NUMERIC(10, 2),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        prep_time_minutes INTEGER DEFAULT 15
      );
    `);

    // 6. Users (Cashier, Kitchen, Admin staff accounts)
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS staff_users (
        id VARCHAR(50) PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        role VARCHAR(50) NOT NULL,
        name VARCHAR(150) NOT NULL
      );
    `);

    // Seed data if tables are empty
    const catCheck = await dbQuery('SELECT COUNT(*) FROM categories');
    if (parseInt(catCheck.rows[0].count) === 0) {
      console.log('Seeding initial categories into database...');
      for (const cat of initialCategories) {
        await dbQuery(
          'INSERT INTO categories (id, name, icon, active) VALUES ($1, $2, $3, $4)',
          [cat.id, cat.name, cat.icon, cat.active]
        );
      }
    }

    const prodCheck = await dbQuery('SELECT COUNT(*) FROM products');
    if (parseInt(prodCheck.rows[0].count) === 0) {
      console.log('Seeding initial products into database...');
      for (const p of initialProducts) {
        await dbQuery(
          'INSERT INTO products (id, name, description, price, category, image, stock, low_stock_threshold, active) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [p.id, p.name, p.description, p.price, p.category, p.image, p.stock, p.lowStockThreshold, p.active]
        );
      }
    }

    const couponCheck = await dbQuery('SELECT COUNT(*) FROM coupons');
    if (parseInt(couponCheck.rows[0].count) === 0) {
      console.log('Seeding initial coupons into database...');
      for (const cp of initialCoupons) {
        await dbQuery(
          'INSERT INTO coupons (code, discount_percent) VALUES ($1, $2)',
          [cp.code, cp.discountPercent]
        );
      }
    }

    const locCheck = await dbQuery('SELECT COUNT(*) FROM locations');
    if (parseInt(locCheck.rows[0].count) === 0) {
      console.log('Seeding initial locations into database...');
      for (const loc of initialLocations) {
        await dbQuery(
          'INSERT INTO locations (id, name, address, hours, distance, map_url, is_open) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [loc.id, loc.name, loc.address, loc.hours, loc.distance, loc.mapUrl, loc.isOpen]
        );
      }
    }

    const orderCheck = await dbQuery('SELECT COUNT(*) FROM orders');
    if (parseInt(orderCheck.rows[0].count) === 0) {
      console.log('Seeding initial orders into database...');
      for (const ord of initialOrders) {
        await dbQuery(
          `INSERT INTO orders (id, customer_name, customer_phone, items, subtotal, tax, total, status, payment_method, amount_received, "change", created_at, prep_time_minutes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            ord.id,
            ord.customerName || null,
            ord.customerPhone || null,
            JSON.stringify(ord.items),
            ord.subtotal,
            ord.tax,
            ord.total,
            ord.status,
            ord.paymentMethod || null,
            ord.amountReceived !== undefined ? ord.amountReceived : null,
            ord.change !== undefined ? ord.change : null,
            ord.createdAt,
            ord.prepTimeMinutes
          ]
        );
      }
    }

    const userCheck = await dbQuery('SELECT COUNT(*) FROM staff_users');
    if (parseInt(userCheck.rows[0].count) === 0) {
      console.log('Seeding initial staff users into database...');
      const defaultUsers = [
        { id: '1', username: 'cashier', password: 'sizzle', role: 'cashier', name: 'Cashier Staff' },
        { id: '2', username: 'kitchen', password: 'sizzle', role: 'kitchen', name: 'Kitchen Chef' },
        { id: '3', username: 'admin', password: 'admin', role: 'admin', name: 'Sizzle Administrator' }
      ];
      for (const u of defaultUsers) {
        await dbQuery(
          'INSERT INTO staff_users (id, username, password, role, name) VALUES ($1, $2, $3, $4, $5)',
          [u.id, u.username, u.password, u.role, u.name]
        );
      }
    }

    console.log('✨ Supabase database initialized and seeded successfully!');
  } catch (err) {
    console.error('❌ Failed to construct or seed Postgres tables. Defaulting to resilient memory store.', err);
    useMemoryFallback = true;
  }
}

// Database helper functions mapped to standard structures
export async function getCategories(): Promise<Category[]> {
  if (useMemoryFallback) return fallbackState.categories;
  try {
    const res = await dbQuery('SELECT * FROM categories ORDER BY name');
    return res.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      icon: r.icon,
      active: r.active
    }));
  } catch (err) {
    console.error('getCategories query failure', err);
    return fallbackState.categories;
  }
}

export async function addCategory(cat: Category): Promise<Category> {
  if (useMemoryFallback) {
    fallbackState.categories.push(cat);
    return cat;
  }
  try {
    await dbQuery(
      'INSERT INTO categories (id, name, icon, active) VALUES ($1, $2, $3, $4)',
      [cat.id, cat.name, cat.icon, cat.active]
    );
    return cat;
  } catch (err) {
    console.error('addCategory query failure, falling back to memory', err);
    fallbackState.categories.push(cat);
    return cat;
  }
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
  if (useMemoryFallback) {
    const index = fallbackState.categories.findIndex(c => c.id === id);
    if (index !== -1) {
      fallbackState.categories[index] = { ...fallbackState.categories[index], ...updates };
      return fallbackState.categories[index];
    }
    return null;
  }
  try {
    const current = await dbQuery('SELECT * FROM categories WHERE id = $1', [id]);
    if (current.rows.length === 0) return null;
    const item = { ...current.rows[0], ...updates };
    await dbQuery(
      'UPDATE categories SET name = $1, icon = $2, active = $3 WHERE id = $4',
      [item.name, item.icon, item.active, id]
    );
    return { id: id as any, name: item.name, icon: item.icon, active: item.active };
  } catch (err) {
    console.error('updateCategory query failure, falling back to memory', err);
    const index = fallbackState.categories.findIndex(c => c.id === id);
    if (index !== -1) {
      fallbackState.categories[index] = { ...fallbackState.categories[index], ...updates };
      return fallbackState.categories[index];
    }
    return null;
  }
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (useMemoryFallback) {
    const initialLen = fallbackState.categories.length;
    fallbackState.categories = fallbackState.categories.filter(c => c.id !== id);
    return fallbackState.categories.length < initialLen;
  }
  try {
    const res = await dbQuery('DELETE FROM categories WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  } catch (err) {
    console.error('deleteCategory query failure, falling back to memory', err);
    const initialLen = fallbackState.categories.length;
    fallbackState.categories = fallbackState.categories.filter(c => c.id !== id);
    return fallbackState.categories.length < initialLen;
  }
}

// Products
export async function getProducts(): Promise<Product[]> {
  if (useMemoryFallback) return fallbackState.products;
  try {
    const res = await dbQuery('SELECT * FROM products ORDER BY id');
    return res.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      price: parseFloat(r.price),
      category: r.category as any,
      image: r.image,
      stock: parseInt(r.stock),
      lowStockThreshold: parseInt(r.low_stock_threshold),
      active: r.active
    }));
  } catch (err) {
    console.error('getProducts query failure', err);
    return fallbackState.products;
  }
}

export async function addProduct(p: Product): Promise<Product> {
  if (useMemoryFallback) {
    fallbackState.products.push(p);
    return p;
  }
  try {
    await dbQuery(
      'INSERT INTO products (id, name, description, price, category, image, stock, low_stock_threshold, active) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [p.id, p.name, p.description, p.price, p.category, p.image, p.stock, p.lowStockThreshold, p.active]
    );
    return p;
  } catch (err) {
    console.error('addProduct query failure, falling back to memory', err);
    fallbackState.products.push(p);
    return p;
  }
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
  if (useMemoryFallback) {
    const index = fallbackState.products.findIndex(p => p.id === id);
    if (index !== -1) {
      fallbackState.products[index] = { ...fallbackState.products[index], ...updates };
      return fallbackState.products[index];
    }
    return null;
  }
  try {
    const current = await dbQuery('SELECT * FROM products WHERE id = $1', [id]);
    if (current.rows.length === 0) return null;
    const item = { ...current.rows[0], ...updates };
    await dbQuery(
      `UPDATE products 
       SET name = $1, description = $2, price = $3, category = $4, image = $5, stock = $6, low_stock_threshold = $7, active = $8 
       WHERE id = $9`,
      [
        item.name,
        item.description,
        item.price !== undefined ? parseFloat(item.price) : item.price,
        item.category,
        item.image,
        item.stock !== undefined ? parseInt(item.stock) : item.stock,
        item.low_stock_threshold !== undefined ? parseInt(item.low_stock_threshold) : item.low_stock_threshold,
        item.active,
        id
      ]
    );
    return {
      id,
      name: item.name,
      description: item.description,
      price: parseFloat(item.price),
      category: item.category as any,
      image: item.image,
      stock: parseInt(item.stock),
      lowStockThreshold: parseInt(item.low_stock_threshold),
      active: item.active
    };
  } catch (err) {
    console.error('updateProduct query failure, falling back to memory', err);
    const index = fallbackState.products.findIndex(p => p.id === id);
    if (index !== -1) {
      fallbackState.products[index] = { ...fallbackState.products[index], ...updates };
      return fallbackState.products[index];
    }
    return null;
  }
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (useMemoryFallback) {
    const initialLen = fallbackState.products.length;
    fallbackState.products = fallbackState.products.filter(p => p.id !== id);
    return fallbackState.products.length < initialLen;
  }
  try {
    const res = await dbQuery('DELETE FROM products WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  } catch (err) {
    console.error('deleteProduct query failure, falling back to memory', err);
    const initialLen = fallbackState.products.length;
    fallbackState.products = fallbackState.products.filter(p => p.id !== id);
    return fallbackState.products.length < initialLen;
  }
}

// Coupons
export async function getCoupons(): Promise<Coupon[]> {
  if (useMemoryFallback) return fallbackState.coupons;
  try {
    const res = await dbQuery('SELECT * FROM coupons ORDER BY code');
    return res.rows.map((r: any) => ({
      code: r.code,
      discountPercent: parseInt(r.discount_percent)
    }));
  } catch (err) {
    console.error('getCoupons query failure', err);
    return fallbackState.coupons;
  }
}

export async function addCoupon(cp: Coupon): Promise<Coupon> {
  if (useMemoryFallback) {
    fallbackState.coupons.push(cp);
    return cp;
  }
  try {
    await dbQuery(
      'INSERT INTO coupons (code, discount_percent) VALUES ($1, $2)',
      [cp.code, cp.discountPercent]
    );
    return cp;
  } catch (err) {
    console.error('addCoupon query failure, falling back to memory', err);
    fallbackState.coupons.push(cp);
    return cp;
  }
}

export async function deleteCoupon(code: string): Promise<boolean> {
  if (useMemoryFallback) {
    const initialLen = fallbackState.coupons.length;
    fallbackState.coupons = fallbackState.coupons.filter(c => c.code !== code);
    return fallbackState.coupons.length < initialLen;
  }
  try {
    const res = await dbQuery('DELETE FROM coupons WHERE code = $1', [code]);
    return (res.rowCount ?? 0) > 0;
  } catch (err) {
    console.error('deleteCoupon query failure, falling back to memory', err);
    const initialLen = fallbackState.coupons.length;
    fallbackState.coupons = fallbackState.coupons.filter(c => c.code !== code);
    return fallbackState.coupons.length < initialLen;
  }
}

// Locations
export async function getLocations(): Promise<Location[]> {
  if (useMemoryFallback) return fallbackState.locations;
  try {
    const res = await dbQuery('SELECT * FROM locations ORDER BY id');
    return res.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      address: r.address,
      hours: r.hours,
      distance: r.distance,
      mapUrl: r.map_url,
      isOpen: r.is_open
    }));
  } catch (err) {
    console.error('getLocations query failure', err);
    return fallbackState.locations;
  }
}

export async function addLocation(loc: Location): Promise<Location> {
  if (useMemoryFallback) {
    fallbackState.locations.push(loc);
    return loc;
  }
  try {
    await dbQuery(
      'INSERT INTO locations (id, name, address, hours, distance, map_url, is_open) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [loc.id, loc.name, loc.address, loc.hours, loc.distance, loc.mapUrl, loc.isOpen]
    );
    return loc;
  } catch (err) {
    console.error('addLocation query failure, falling back to memory', err);
    fallbackState.locations.push(loc);
    return loc;
  }
}

export async function updateLocation(id: string, updates: Partial<Location>): Promise<Location | null> {
  if (useMemoryFallback) {
    const index = fallbackState.locations.findIndex(l => l.id === id);
    if (index !== -1) {
      fallbackState.locations[index] = { ...fallbackState.locations[index], ...updates };
      return fallbackState.locations[index];
    }
    return null;
  }
  try {
    const current = await dbQuery('SELECT * FROM locations WHERE id = $1', [id]);
    if (current.rows.length === 0) return null;
    const item = { ...current.rows[0], ...updates };
    await dbQuery(
      `UPDATE locations 
       SET name = $1, address = $2, hours = $3, distance = $4, map_url = $5, is_open = $6 
       WHERE id = $7`,
      [
        item.name,
        item.address,
        item.hours,
        item.distance,
        item.map_url !== undefined ? item.map_url : item.mapUrl,
        item.is_open !== undefined ? item.is_open : item.isOpen,
        id
      ]
    );
    return {
      id,
      name: item.name,
      address: item.address,
      hours: item.hours,
      distance: item.distance,
      mapUrl: item.map_url,
      isOpen: item.is_open
    };
  } catch (err) {
    console.error('updateLocation query failure, falling back to memory', err);
    const index = fallbackState.locations.findIndex(l => l.id === id);
    if (index !== -1) {
      fallbackState.locations[index] = { ...fallbackState.locations[index], ...updates };
      return fallbackState.locations[index];
    }
    return null;
  }
}

export async function deleteLocation(id: string): Promise<boolean> {
  if (useMemoryFallback) {
    const initialLen = fallbackState.locations.length;
    fallbackState.locations = fallbackState.locations.filter(l => l.id !== id);
    return fallbackState.locations.length < initialLen;
  }
  try {
    const res = await dbQuery('DELETE FROM locations WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  } catch (err) {
    console.error('deleteLocation query failure, falling back to memory', err);
    const initialLen = fallbackState.locations.length;
    fallbackState.locations = fallbackState.locations.filter(l => l.id !== id);
    return fallbackState.locations.length < initialLen;
  }
}

// Orders
export async function getOrders(): Promise<Order[]> {
  if (useMemoryFallback) return fallbackState.orders;
  try {
    const res = await dbQuery('SELECT * FROM orders ORDER BY created_at DESC');
    return res.rows.map((r: any) => ({
      id: r.id,
      customerName: r.customer_name || undefined,
      customerPhone: r.customer_phone || undefined,
      items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
      subtotal: parseFloat(r.subtotal),
      tax: parseFloat(r.tax),
      total: parseFloat(r.total),
      status: r.status,
      paymentMethod: r.payment_method || undefined,
      amountReceived: r.amount_received ? parseFloat(r.amount_received) : undefined,
      change: r.change ? parseFloat(r.change) : undefined,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
      prepTimeMinutes: parseInt(r.prep_time_minutes)
    }));
  } catch (err) {
    console.error('getOrders query failure', err);
    return fallbackState.orders;
  }
}

export async function addOrder(ord: Order): Promise<Order> {
  if (useMemoryFallback) {
    fallbackState.orders.unshift(ord);
    return ord;
  }
  try {
    await dbQuery(
      `INSERT INTO orders (id, customer_name, customer_phone, items, subtotal, tax, total, status, payment_method, amount_received, "change", created_at, prep_time_minutes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        ord.id,
        ord.customerName || null,
        ord.customerPhone || null,
        JSON.stringify(ord.items),
        ord.subtotal,
        ord.tax,
        ord.total,
        ord.status,
        ord.paymentMethod || null,
        ord.amountReceived !== undefined ? ord.amountReceived : null,
        ord.change !== undefined ? ord.change : null,
        ord.createdAt,
        ord.prepTimeMinutes
      ]
    );
    return ord;
  } catch (err) {
    console.error('addOrder query failure, falling back to memory', err);
    fallbackState.orders.unshift(ord);
    return ord;
  }
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
  if (useMemoryFallback) {
    const index = fallbackState.orders.findIndex(o => o.id === id);
    if (index !== -1) {
      fallbackState.orders[index] = { ...fallbackState.orders[index], ...updates };
      return fallbackState.orders[index];
    }
    return null;
  }
  try {
    const currentQ = await dbQuery('SELECT * FROM orders WHERE id = $1', [id]);
    if (currentQ.rows.length === 0) return null;
    const r = currentQ.rows[0];
    const ord: Order = {
      id: r.id,
      customerName: r.customer_name || undefined,
      customerPhone: r.customer_phone || undefined,
      items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
      subtotal: parseFloat(r.subtotal),
      tax: parseFloat(r.tax),
      total: parseFloat(r.total),
      status: r.status,
      paymentMethod: r.payment_method || undefined,
      amountReceived: r.amount_received ? parseFloat(r.amount_received) : undefined,
      change: r.change ? parseFloat(r.change) : undefined,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
      prepTimeMinutes: parseInt(r.prep_time_minutes)
    };

    const updated = { ...ord, ...updates };

    await dbQuery(
      `UPDATE orders 
       SET customer_name = $1, customer_phone = $2, items = $3, subtotal = $4, tax = $5, total = $6, status = $7, payment_method = $8, amount_received = $9, "change" = $10, prep_time_minutes = $11 
       WHERE id = $12`,
      [
        updated.customerName || null,
        updated.customerPhone || null,
        JSON.stringify(updated.items),
        updated.subtotal,
        updated.tax,
        updated.total,
        updated.status,
        updated.paymentMethod || null,
        updated.amountReceived !== undefined ? updated.amountReceived : null,
        updated.change !== undefined ? updated.change : null,
        updated.prepTimeMinutes,
        id
      ]
    );
    return updated;
  } catch (err) {
    console.error('updateOrder query failure, falling back to memory', err);
    const index = fallbackState.orders.findIndex(o => o.id === id);
    if (index !== -1) {
      fallbackState.orders[index] = { ...fallbackState.orders[index], ...updates };
      return fallbackState.orders[index];
    }
    return null;
  }
}

export async function authenticateStaff(username: string, password: string): Promise<any | null> {
  if (useMemoryFallback) {
    const defaults = [
      { username: 'cashier', password: 'sizzle', role: 'cashier', name: 'Cashier Staff' },
      { username: 'kitchen', password: 'sizzle', role: 'kitchen', name: 'Kitchen Chef' },
      { username: 'admin', password: 'admin', role: 'admin', name: 'Sizzle Administrator' }
    ];
    return defaults.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password) || null;
  }
  try {
    const res = await dbQuery(
      'SELECT id, username, role, name FROM staff_users WHERE LOWER(username) = LOWER($1) AND password = $2',
      [username, password]
    );
    if (res.rows.length > 0) {
      return res.rows[0];
    }
    return null;
  } catch (err) {
    console.error('authenticateStaff query failure', err);
    return null;
  }
}

export async function getStaffUsers(): Promise<any[]> {
  if (useMemoryFallback) {
    return [
      { id: '1', username: 'cashier', role: 'cashier', name: 'Cashier Staff' },
      { id: '2', username: 'kitchen', role: 'kitchen', name: 'Kitchen Chef' },
      { id: '3', username: 'admin', role: 'admin', name: 'Sizzle Administrator' }
    ];
  }
  try {
    const res = await dbQuery('SELECT id, username, role, name FROM staff_users ORDER BY name');
    return res.rows;
  } catch (err) {
    console.error('getStaffUsers query failure', err);
    return [];
  }
}

