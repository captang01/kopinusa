import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const DB_PATH = process.env.SQLITE_PATH
  ? path.resolve(process.cwd(), process.env.SQLITE_PATH)
  : path.join(__dirname, 'kopinusa.db');

const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');

// Ensure schema exists if DB file is brand new
const tableCheck = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='menu_items'").get();
if (!tableCheck) {
  db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8'));
  db.exec(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8'));
}

const app = express();
app.use(cors());
app.use(express.json());

function getBootstrapData() {
  const menuRows = db.prepare('SELECT * FROM menu_items ORDER BY updated_at DESC').all();
  const recipeRows = db.prepare('SELECT * FROM recipes').all();
  const menuItems = menuRows.map((m) => ({
    id: m.id,
    sku: m.sku,
    name: m.name,
    category: m.category,
    price: m.price,
    available: Boolean(m.available),
    description: m.description || '',
    prepTimeMin: m.prep_time_min,
    updatedAt: m.updated_at,
    recipe: recipeRows
      .filter((r) => r.menu_item_id === m.id)
      .map((r) => ({ inventoryId: r.inventory_id, quantity: r.quantity })),
  }));

  const inventoryItems = db
    .prepare('SELECT * FROM inventory_items ORDER BY name ASC')
    .all()
    .map((i) => ({
      id: i.id,
      sku: i.sku,
      name: i.name,
      category: i.category,
      stock: i.stock,
      minStock: i.min_stock,
      unit: i.unit,
      costPerUnit: i.cost_per_unit,
      supplier: i.supplier || '',
      lastRestocked: i.last_restocked,
    }));

  const customers = db
    .prepare('SELECT * FROM customers ORDER BY total_spent DESC')
    .all()
    .map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone || '',
      tier: c.tier,
      points: c.points,
      totalOrders: c.total_orders,
      totalSpent: c.total_spent,
      joinedAt: c.joined_at,
    }));

  const orders = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC')
    .all()
    .map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      customerId: o.customer_id,
      customerName: o.customer_name,
      orderType: o.order_type,
      tableNumber: o.table_number || undefined,
      paymentMethod: o.payment_method,
      status: o.status,
      totalAmount: o.total_amount,
      createdAt: o.created_at,
      barista: o.barista,
    }));

  const orderItems = db
    .prepare('SELECT * FROM order_items')
    .all()
    .map((oi) => ({
      id: oi.id,
      orderId: oi.order_id,
      menuItemId: oi.menu_item_id,
      menuItemName: oi.menu_item_name,
      quantity: oi.quantity,
      unitPrice: oi.unit_price,
      subtotal: oi.subtotal,
      notes: oi.notes || undefined,
    }));

  return { menuItems, inventoryItems, customers, orders, orderItems };
}

app.get('/api/v1/health', (_req, res) => {
  res.json({ ok: true, engine: 'sqlite', dbPath: path.basename(DB_PATH) });
});

app.get('/api/v1/bootstrap', (_req, res) => {
  res.json(getBootstrapData());
});

// Menu CRUD
app.post('/api/v1/menu_items', (req, res) => {
  const item = req.body;
  const now = new Date().toISOString();
  const id = item.id || `mnu_${Date.now().toString().slice(-4)}`;
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO menu_items (id, sku, name, category, price, available, description, prep_time_min, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, item.sku, item.name, item.category, item.price, item.available ? 1 : 0, item.description || '', item.prepTimeMin || 3, now);

    const insRecipe = db.prepare('INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES (?, ?, ?)');
    for (const r of item.recipe || []) {
      insRecipe.run(id, r.inventoryId, r.quantity);
    }
  });
  tx();
  res.status(201).json({ id, updatedAt: now });
});

app.patch('/api/v1/menu_items/:id', (req, res) => {
  const { id } = req.params;
  const item = req.body;
  const now = new Date().toISOString();
  if (typeof item.available === 'boolean' && Object.keys(item).length === 1) {
    db.prepare('UPDATE menu_items SET available = ?, updated_at = ? WHERE id = ?').run(item.available ? 1 : 0, now, id);
    return res.json({ id, updatedAt: now });
  }
  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE menu_items SET sku = ?, name = ?, category = ?, price = ?, available = ?, description = ?, prep_time_min = ?, updated_at = ? WHERE id = ?`
    ).run(item.sku, item.name, item.category, item.price, item.available ? 1 : 0, item.description || '', item.prepTimeMin || 3, now, id);

    if (Array.isArray(item.recipe)) {
      db.prepare('DELETE FROM recipes WHERE menu_item_id = ?').run(id);
      const insRecipe = db.prepare('INSERT INTO recipes (menu_item_id, inventory_id, quantity) VALUES (?, ?, ?)');
      for (const r of item.recipe) {
        insRecipe.run(id, r.inventoryId, r.quantity);
      }
    }
  });
  tx();
  res.json({ id, updatedAt: now });
});

app.delete('/api/v1/menu_items/:id', (req, res) => {
  db.prepare('DELETE FROM menu_items WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Inventory CRUD
app.post('/api/v1/inventory_items', (req, res) => {
  const item = req.body;
  const now = new Date().toISOString();
  const id = item.id || `inv_${Date.now().toString().slice(-4)}`;
  db.prepare(
    `INSERT INTO inventory_items (id, sku, name, category, stock, min_stock, unit, cost_per_unit, supplier, last_restocked)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, item.sku, item.name, item.category, item.stock, item.minStock, item.unit, item.costPerUnit, item.supplier || '', now);
  res.status(201).json({ id, lastRestocked: now });
});

app.patch('/api/v1/inventory_items/:id', (req, res) => {
  const { id } = req.params;
  const item = req.body;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE inventory_items SET sku = ?, name = ?, category = ?, stock = ?, min_stock = ?, unit = ?, cost_per_unit = ?, supplier = ?, last_restocked = ? WHERE id = ?`
  ).run(item.sku, item.name, item.category, item.stock, item.minStock, item.unit, item.costPerUnit, item.supplier || '', now, id);
  res.json({ id, lastRestocked: now });
});

app.patch('/api/v1/inventory_items/:id/stock', (req, res) => {
  const { id } = req.params;
  const { delta } = req.body;
  const now = new Date().toISOString();
  const current = db.prepare('SELECT stock, last_restocked FROM inventory_items WHERE id = ?').get(id);
  if (!current) return res.status(404).json({ error: 'Inventory item not found' });
  const nextStock = Math.max(0, current.stock + Number(delta || 0));
  const nextRestocked = Number(delta) > 0 ? now : current.last_restocked;
  db.prepare('UPDATE inventory_items SET stock = ?, last_restocked = ? WHERE id = ?').run(nextStock, nextRestocked, id);
  res.json({ id, stock: nextStock, lastRestocked: nextRestocked });
});

// Customers CRUD
app.post('/api/v1/customers', (req, res) => {
  const c = req.body;
  const id = c.id || `cus_${Date.now().toString().slice(-4)}`;
  const joinedAt = new Date().toISOString().slice(0, 10);
  db.prepare(
    `INSERT INTO customers (id, name, email, phone, tier, points, total_orders, total_spent, joined_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`
  ).run(id, c.name, c.email, c.phone || '', c.tier || 'Regular', c.points || 0, joinedAt);
  res.status(201).json({ id, joinedAt });
});

app.patch('/api/v1/customers/:id', (req, res) => {
  const c = req.body;
  db.prepare(
    `UPDATE customers SET name = ?, email = ?, phone = ?, tier = ?, points = ? WHERE id = ?`
  ).run(c.name, c.email, c.phone || '', c.tier, c.points, req.params.id);
  res.json({ id: req.params.id });
});

// Orders (Relational TX)
app.post('/api/v1/orders', (req, res) => {
  const payload = req.body;
  const orderId = payload.id || `ord_${Date.now().toString().slice(-5)}`;
  const orderNumber = payload.orderNumber || `#KN-${Math.floor(1043 + Math.random() * 8900)}`;
  const createdAt = new Date().toISOString();

  const tx = db.transaction(() => {
    const customer = payload.customerId
      ? db.prepare('SELECT * FROM customers WHERE id = ?').get(payload.customerId)
      : null;

    let totalAmount = 0;
    const itemsToInsert = [];
    const deductions = {};

    for (let idx = 0; idx < (payload.cart || []).length; idx++) {
      const line = payload.cart[idx];
      const menu = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(line.menuItemId);
      if (!menu) continue;
      const subtotal = menu.price * line.quantity;
      totalAmount += subtotal;
      itemsToInsert.push({
        id: `oi_${Date.now().toString().slice(-4)}_${idx}`,
        orderId,
        menuItemId: menu.id,
        menuItemName: menu.name,
        quantity: line.quantity,
        unitPrice: menu.price,
        subtotal,
        notes: line.notes || null,
      });
      const recipes = db.prepare('SELECT * FROM recipes WHERE menu_item_id = ?').all(menu.id);
      for (const r of recipes) {
        deductions[r.inventory_id] = (deductions[r.inventory_id] || 0) + r.quantity * line.quantity;
      }
    }

    db.prepare(
      `INSERT INTO orders (id, order_number, customer_id, customer_name, order_type, table_number, payment_method, status, total_amount, barista, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`
    ).run(
      orderId,
      orderNumber,
      customer ? customer.id : null,
      customer ? customer.name : 'Walk-in Guest',
      payload.orderType,
      payload.orderType === 'dine-in' ? payload.tableNumber || 'Meja 01' : null,
      payload.paymentMethod,
      totalAmount,
      payload.barista,
      createdAt
    );

    const insOi = db.prepare(
      `INSERT INTO order_items (id, order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const oi of itemsToInsert) {
      insOi.run(oi.id, oi.orderId, oi.menuItemId, oi.menuItemName, oi.quantity, oi.unitPrice, oi.subtotal, oi.notes);
    }

    for (const [invId, used] of Object.entries(deductions)) {
      db.prepare('UPDATE inventory_items SET stock = MAX(0, stock - ?) WHERE id = ?').run(used, invId);
    }

    if (customer) {
      const earnedPoints = Math.floor(totalAmount / 1000);
      db.prepare(
        'UPDATE customers SET points = points + ?, total_orders = total_orders + 1, total_spent = total_spent + ? WHERE id = ?'
      ).run(earnedPoints, totalAmount, customer.id);
    }
  });

  tx();
  res.status(201).json({ id: orderId, orderNumber, createdAt });
});

app.patch('/api/v1/orders/:id', (req, res) => {
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(req.body.status, req.params.id);
  res.json({ id: req.params.id, status: req.body.status });
});

app.post('/api/v1/admin/reset-seed', (_req, res) => {
  const tx = db.transaction(() => {
    db.exec(`
      DELETE FROM order_items;
      DELETE FROM orders;
      DELETE FROM recipes;
      DELETE FROM menu_items;
      DELETE FROM inventory_items;
      DELETE FROM customers;
    `);
    db.exec(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8'));
  });
  tx();
  res.json(getBootstrapData());
});

app.listen(PORT, () => {
  console.log(`KopiNusa DB API server running at http://localhost:${PORT}`);
});
