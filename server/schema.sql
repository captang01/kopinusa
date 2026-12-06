-- KopiNusa Full-Stack Coffee Shop Relational Schema (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS customers (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  phone         TEXT,
  tier          TEXT NOT NULL DEFAULT 'Regular',
  points        INTEGER NOT NULL DEFAULT 0,
  total_orders  INTEGER NOT NULL DEFAULT 0,
  total_spent   INTEGER NOT NULL DEFAULT 0,
  joined_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id             TEXT PRIMARY KEY,
  sku            TEXT UNIQUE NOT NULL,
  name           TEXT NOT NULL,
  category       TEXT NOT NULL,
  stock          INTEGER NOT NULL DEFAULT 0,
  min_stock      INTEGER NOT NULL DEFAULT 0,
  unit           TEXT NOT NULL,
  cost_per_unit  INTEGER NOT NULL DEFAULT 0,
  supplier       TEXT,
  last_restocked TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS menu_items (
  id            TEXT PRIMARY KEY,
  sku           TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  category      TEXT NOT NULL,
  price         INTEGER NOT NULL,
  available     INTEGER NOT NULL DEFAULT 1,
  description   TEXT,
  prep_time_min INTEGER NOT NULL DEFAULT 3,
  image_url     TEXT,
  updated_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS recipes (
  menu_item_id  TEXT NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  inventory_id  TEXT NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
  quantity      INTEGER NOT NULL,
  PRIMARY KEY (menu_item_id, inventory_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id             TEXT PRIMARY KEY,
  order_number   TEXT UNIQUE NOT NULL,
  customer_id    TEXT REFERENCES customers(id) ON DELETE SET NULL,
  customer_name  TEXT NOT NULL,
  order_type     TEXT NOT NULL,
  table_number   TEXT,
  payment_method TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'pending',
  total_amount   INTEGER NOT NULL,
  barista        TEXT NOT NULL,
  created_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id             TEXT PRIMARY KEY,
  order_id       TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id   TEXT NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
  menu_item_name TEXT NOT NULL,
  quantity       INTEGER NOT NULL,
  unit_price     INTEGER NOT NULL,
  subtotal       INTEGER NOT NULL,
  notes          TEXT
);

CREATE TABLE IF NOT EXISTS shop_settings (
  id          INTEGER PRIMARY KEY CHECK (id = 1),
  shop_name   TEXT NOT NULL DEFAULT 'KopiNusa DB',
  tagline     TEXT NOT NULL DEFAULT 'Full-Stack Roastery Console',
  website_url TEXT DEFAULT '',
  logo_url    TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS employees (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  username     TEXT UNIQUE NOT NULL,
  password     TEXT NOT NULL,
  job_title    TEXT NOT NULL,
  access_level TEXT NOT NULL DEFAULT 'kasir',
  active          INTEGER NOT NULL DEFAULT 1,
  presence_status TEXT NOT NULL DEFAULT 'offline',
  last_active_at  TEXT NOT NULL DEFAULT '',
  created_at      TEXT NOT NULL
);
