import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const menuItems = sqliteTable("menu_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(),
  pricePkr: integer("price_pkr").notNull(),
  imageKey: text("image_key").notNull().default(""),
  spiceLevel: integer("spice_level").notNull().default(0), // 0 none, 1 mild, 2 medium, 3 hot
  isVeg: integer("is_veg", { mode: "boolean" }).notNull().default(false),
  isPopular: integer("is_popular", { mode: "boolean" }).notNull().default(false),
  isAvailable: integer("is_available", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderCode: text("order_code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  area: text("area").notNull(),
  paymentMethod: text("payment_method", {
    enum: ["cod", "jazzcash", "easypaisa"],
  })
    .notNull()
    .default("cod"),
  notes: text("notes").notNull().default(""),
  subtotalPkr: integer("subtotal_pkr").notNull(),
  deliveryFeePkr: integer("delivery_fee_pkr").notNull(),
  totalPkr: integer("total_pkr").notNull(),
  status: text("status", {
    enum: ["placed", "confirmed", "preparing", "on_the_way", "delivered", "cancelled"],
  })
    .notNull()
    .default("placed"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const ownerAuth = sqliteTable("owner_auth", {
  id: integer("id").primaryKey(),
  pinHash: text("pin_hash").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id),
  menuItemId: integer("menu_item_id").notNull(),
  itemName: text("item_name").notNull(),
  unitPricePkr: integer("unit_price_pkr").notNull(),
  qty: integer("qty").notNull(),
  lineTotalPkr: integer("line_total_pkr").notNull(),
});
