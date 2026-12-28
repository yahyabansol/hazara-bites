DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  price_pkr INTEGER NOT NULL,
  image_key TEXT NOT NULL DEFAULT '',
  spice_level INTEGER NOT NULL DEFAULT 0,
  is_veg INTEGER NOT NULL DEFAULT 0,
  is_popular INTEGER NOT NULL DEFAULT 0,
  is_available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  area TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod',
  notes TEXT NOT NULL DEFAULT '',
  subtotal_pkr INTEGER NOT NULL,
  delivery_fee_pkr INTEGER NOT NULL,
  total_pkr INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'placed',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  menu_item_id INTEGER NOT NULL,
  item_name TEXT NOT NULL,
  unit_price_pkr INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  line_total_pkr INTEGER NOT NULL
);
