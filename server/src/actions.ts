import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import * as schema from "./schema";

// ---------------------------------------------------------------------------
// Catalog seed — the restaurant's starting menu. Seeded once, only when the
// menu table is empty; owner edits afterwards are never overwritten.
// ---------------------------------------------------------------------------

const AREAS = [
  { name: "Jinnahabad", feePkr: 100 },
  { name: "Bilal Town / Hasan Town", feePkr: 100 },
  { name: "Mandian", feePkr: 120 },
  { name: "Nawan Shehr", feePkr: 130 },
  { name: "Kakul Road", feePkr: 150 },
  { name: "Mirpur", feePkr: 150 },
] as const;

const FREE_DELIVERY_ABOVE_PKR = 1500;

type SeedItem = {
  slug: string;
  name: string;
  description: string;
  category: string;
  pricePkr: number;
  imageKey: string;
  spiceLevel: number;
  isVeg: boolean;
  isPopular: boolean;
};

const SEED_MENU: SeedItem[] = [
  { slug: "chicken-tikka-leg", name: "Chicken Tikka (Leg Piece)", description: "Char-grilled leg quarter marinated overnight in desi spices, served with raita and onion rings.", category: "BBQ & Grill", pricePkr: 380, imageKey: "tikka", spiceLevel: 2, isVeg: false, isPopular: true },
  { slug: "malai-boti", name: "Chicken Malai Boti (8 pcs)", description: "Creamy, melt-in-the-mouth chicken cubes grilled over charcoal.", category: "BBQ & Grill", pricePkr: 550, imageKey: "malai-boti", spiceLevel: 1, isVeg: false, isPopular: true },
  { slug: "beef-seekh-kebab", name: "Beef Seekh Kebab (4 pcs)", description: "Hand-minced beef with green chillies and coriander, smoked on skewers.", category: "BBQ & Grill", pricePkr: 480, imageKey: "seekh", spiceLevel: 2, isVeg: false, isPopular: false },
  { slug: "bbq-platter", name: "Hazara BBQ Platter", description: "Family platter of tikka, malai boti and seekh kebabs with naan and chutneys. Serves 4–5.", category: "BBQ & Grill", pricePkr: 2450, imageKey: "platter", spiceLevel: 2, isVeg: false, isPopular: true },
  { slug: "chicken-karahi-half", name: "Chicken Karahi (Half)", description: "Chicken wok-tossed with tomatoes, ginger and green chillies in pure ghee.", category: "Karahi & Handi", pricePkr: 950, imageKey: "karahi", spiceLevel: 3, isVeg: false, isPopular: true },
  { slug: "chicken-white-karahi-half", name: "Chicken White Karahi (Half)", description: "Cream and black-pepper karahi — rich and mild, finished with julienned ginger.", category: "Karahi & Handi", pricePkr: 1050, imageKey: "white-karahi", spiceLevel: 1, isVeg: false, isPopular: false },
  { slug: "mutton-karahi-half", name: "Mutton Karahi (Half)", description: "Tender mutton on the bone, cooked with tomatoes and ghee, namkeen style.", category: "Karahi & Handi", pricePkr: 1850, imageKey: "mutton-karahi", spiceLevel: 3, isVeg: false, isPopular: true },
  { slug: "chicken-handi", name: "Chicken Handi (Boneless)", description: "Boneless chicken simmered in a creamy tomato handi, topped with cream and ginger.", category: "Karahi & Handi", pricePkr: 1150, imageKey: "handi", spiceLevel: 2, isVeg: false, isPopular: false },
  { slug: "chicken-biryani", name: "Chicken Biryani", description: "Layered basmati with masala chicken, served with raita and salad. Our bestseller.", category: "Biryani & Rice", pricePkr: 320, imageKey: "biryani", spiceLevel: 3, isVeg: false, isPopular: true },
  { slug: "sindhi-biryani", name: "Sindhi Biryani", description: "Extra masala, aloo bukhara and potatoes — the fiery Karachi-style classic.", category: "Biryani & Rice", pricePkr: 350, imageKey: "sindhi-biryani", spiceLevel: 3, isVeg: false, isPopular: false },
  { slug: "beef-pulao", name: "Beef Yakhni Pulao", description: "Fragrant yakhni-cooked rice with tender beef pieces and whole spices.", category: "Biryani & Rice", pricePkr: 380, imageKey: "pulao", spiceLevel: 1, isVeg: false, isPopular: false },
  { slug: "zinger-burger", name: "Zinger Burger", description: "Crispy fried chicken thigh, signature sauce and fresh lettuce in a toasted bun.", category: "Burgers & Fast Food", pricePkr: 450, imageKey: "zinger", spiceLevel: 2, isVeg: false, isPopular: true },
  { slug: "beef-smash-burger", name: "Beef Smash Burger", description: "Double-smashed beef patties, cheddar, pickles and house sauce.", category: "Burgers & Fast Food", pricePkr: 550, imageKey: "smash", spiceLevel: 0, isVeg: false, isPopular: false },
  { slug: "loaded-fries", name: "Loaded Cheese Fries", description: "Golden fries under cheese sauce, jalapeños and a herb sprinkle.", category: "Burgers & Fast Food", pricePkr: 380, imageKey: "fries", spiceLevel: 1, isVeg: true, isPopular: false },
  { slug: "roghni-naan", name: "Roghni Naan", description: "Soft tandoor naan brushed with butter and sesame seeds.", category: "Breads & Sides", pricePkr: 80, imageKey: "naan", spiceLevel: 0, isVeg: true, isPopular: false },
  { slug: "gulab-jamun", name: "Gulab Jamun (4 pcs)", description: "Warm khoya jamuns soaked in cardamom syrup, topped with pistachio.", category: "Desserts & Drinks", pricePkr: 250, imageKey: "gulab-jamun", spiceLevel: 0, isVeg: true, isPopular: false },
  { slug: "mint-margarita", name: "Mint Margarita", description: "Fresh mint, lemon and soda — the classic karahi cooler.", category: "Desserts & Drinks", pricePkr: 200, imageKey: "mint-margarita", spiceLevel: 0, isVeg: true, isPopular: false },
  { slug: "kashmiri-chai", name: "Kashmiri Chai", description: "Pink tea with crushed almonds and pistachio, brewed the slow way.", category: "Desserts & Drinks", pricePkr: 250, imageKey: "kashmiri-chai", spiceLevel: 0, isVeg: true, isPopular: false },
];

const menuItemShape = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.string(),
  pricePkr: z.number(),
  imageKey: z.string(),
  spiceLevel: z.number(),
  isVeg: z.boolean(),
  isPopular: z.boolean(),
  isAvailable: z.boolean(),
});

const orderShape = z.object({
  id: z.number(),
  orderCode: z.string(),
  customerName: z.string(),
  phone: z.string(),
  address: z.string(),
  area: z.string(),
  paymentMethod: z.string(),
  notes: z.string(),
  subtotalPkr: z.number(),
  deliveryFeePkr: z.number(),
  totalPkr: z.number(),
  status: z.string(),
  createdAt: z.string(),
  items: z.array(
    z.object({
      menuItemId: z.number(),
      itemName: z.string(),
      unitPricePkr: z.number(),
      qty: z.number(),
      lineTotalPkr: z.number(),
    }),
  ),
});

type OrderRow = typeof schema.orders.$inferSelect;
type OrderLineRow = typeof schema.orderItems.$inferSelect;

function shapeOrders(
  rows: OrderRow[],
  lines: OrderLineRow[],
): z.infer<typeof orderShape>[] {
  return rows.map((r) => ({
    id: r.id,
    orderCode: r.orderCode,
    customerName: r.customerName,
    phone: r.phone,
    address: r.address,
    area: r.area,
    paymentMethod: r.paymentMethod,
    notes: r.notes,
    subtotalPkr: r.subtotalPkr,
    deliveryFeePkr: r.deliveryFeePkr,
    totalPkr: r.totalPkr,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    items: lines
      .filter((l) => l.orderId === r.id)
      .map((l) => ({
        menuItemId: l.menuItemId,
        itemName: l.itemName,
        unitPricePkr: l.unitPricePkr,
        qty: l.qty,
        lineTotalPkr: l.lineTotalPkr,
      })),
  }));
}

// Customer-facing tracking shape: deliberately excludes name, phone,
// address and notes — tracking only needs code, status, items and totals.
const trackingOrderShape = z.object({
  id: z.number(),
  orderCode: z.string(),
  area: z.string(),
  paymentMethod: z.string(),
  subtotalPkr: z.number(),
  deliveryFeePkr: z.number(),
  totalPkr: z.number(),
  status: z.string(),
  createdAt: z.string(),
  items: z.array(
    z.object({
      menuItemId: z.number(),
      itemName: z.string(),
      unitPricePkr: z.number(),
      qty: z.number(),
      lineTotalPkr: z.number(),
    }),
  ),
});

function shapeTrackingOrders(
  rows: OrderRow[],
  lines: OrderLineRow[],
): z.infer<typeof trackingOrderShape>[] {
  return shapeOrders(rows, lines).map((o) => ({
    id: o.id,
    orderCode: o.orderCode,
    area: o.area,
    paymentMethod: o.paymentMethod,
    subtotalPkr: o.subtotalPkr,
    deliveryFeePkr: o.deliveryFeePkr,
    totalPkr: o.totalPkr,
    status: o.status,
    createdAt: o.createdAt,
    items: o.items,
  }));
}


// Compact pure-TS SHA-256 (FIPS 180-4) — the action runtime cannot import
// node:crypto, and the owner PIN must never be stored in plain text.
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function sha256Hex(input: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / 2 ** (8 * i)) % 256);

  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const w = new Array<number>(64).fill(0);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let block = 0; block < bytes.length; block += 64) {
    for (let t = 0; t < 16; t++) {
      const j = block + t * 4;
      w[t] = ((bytes[j] ?? 0) << 24) | ((bytes[j + 1] ?? 0) << 16) | ((bytes[j + 2] ?? 0) << 8) | (bytes[j + 3] ?? 0);
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t - 15] ?? 0, 7) ^ rotr(w[t - 15] ?? 0, 18) ^ ((w[t - 15] ?? 0) >>> 3);
      const s1 = rotr(w[t - 2] ?? 0, 17) ^ rotr(w[t - 2] ?? 0, 19) ^ ((w[t - 2] ?? 0) >>> 10);
      w[t] = ((w[t - 16] ?? 0) + s0 + (w[t - 7] ?? 0) + s1) | 0;
    }
    let a: number = H[0] ?? 0;
    let b: number = H[1] ?? 0;
    let c: number = H[2] ?? 0;
    let d: number = H[3] ?? 0;
    let e: number = H[4] ?? 0;
    let f: number = H[5] ?? 0;
    let g: number = H[6] ?? 0;
    let h: number = H[7] ?? 0;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1: number = (h + S1 + ch + (SHA256_K[t] ?? 0) + (w[t] ?? 0)) | 0;
      const S0: number = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2: number = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H[0] = ((H[0] ?? 0) + a) | 0;
    H[1] = ((H[1] ?? 0) + b) | 0;
    H[2] = ((H[2] ?? 0) + c) | 0;
    H[3] = ((H[3] ?? 0) + d) | 0;
    H[4] = ((H[4] ?? 0) + e) | 0;
    H[5] = ((H[5] ?? 0) + f) | 0;
    H[6] = ((H[6] ?? 0) + g) | 0;
    H[7] = ((H[7] ?? 0) + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}

function hashPin(pin: string): string {
  return sha256Hex(`hazara-bites-owner:${pin}`);
}

async function requireOwner(ctx: Ctx, pin: string): Promise<void> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.ownerAuth).limit(1);
  const auth = rows[0];
  if (!auth) throw new Error("The kitchen is not set up yet. Create an owner PIN first.");
  if (auth.pinHash !== hashPin(pin)) throw new Error("Incorrect owner PIN.");
}

const pinField = z.string().trim().min(4).max(12);

export const Actions = {
  getMenu: defineAction({
    description: "Returns the full Hazara Bites menu, delivery areas and fees. Seeds the starting catalog on first run.",
    request: z.object({}),
    response: z.object({
      items: z.array(menuItemShape),
      areas: z.array(z.object({ name: z.string(), feePkr: z.number() })),
      freeDeliveryAbovePkr: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select({ id: schema.menuItems.id }).from(schema.menuItems).limit(1);
      if (existing.length === 0) {
        for (const [i, item] of SEED_MENU.entries()) {
          await db.insert(schema.menuItems).values({ ...item, sortOrder: i });
        }
      }
      const rows = await db
        .select()
        .from(schema.menuItems)
        .orderBy(asc(schema.menuItems.sortOrder), asc(schema.menuItems.id));
      return {
        items: rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          description: r.description,
          category: r.category,
          pricePkr: r.pricePkr,
          imageKey: r.imageKey,
          spiceLevel: r.spiceLevel,
          isVeg: r.isVeg,
          isPopular: r.isPopular,
          isAvailable: r.isAvailable,
        })),
        areas: AREAS.map((a) => ({ name: a.name, feePkr: a.feePkr })),
        freeDeliveryAbovePkr: FREE_DELIVERY_ABOVE_PKR,
      };
    },
  }),

  placeOrder: defineAction({
    description: "Places a customer order. Prices and totals are recomputed on the server from the live menu.",
    request: z.object({
      customerName: z.string().trim().min(2).max(60),
      phone: z.string().trim().min(10).max(15),
      address: z.string().trim().min(8).max(200),
      area: z.string().trim().min(1).max(60),
      paymentMethod: z.enum(["cod", "jazzcash", "easypaisa"]).default("cod"),
      notes: z.string().trim().max(300).default(""),
      items: z
        .array(
          z.object({
            menuItemId: z.number().int().positive(),
            qty: z.number().int().min(1).max(20),
          }),
        )
        .min(1)
        .max(30),
    }),
    response: z.object({
      orderId: z.number(),
      orderCode: z.string(),
      totalPkr: z.number(),
      deliveryFeePkr: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const area = AREAS.find((a) => a.name === args.area);
      if (!area) throw new Error("Please pick a delivery area from the list.");

      const ids = [...new Set(args.items.map((i) => i.menuItemId))];
      const menuRows = await db
        .select()
        .from(schema.menuItems)
        .where(inArray(schema.menuItems.id, ids));
      if (menuRows.length !== ids.length) {
        throw new Error("One of the items in your cart is no longer on the menu.");
      }
      const byId = new Map(menuRows.map((r) => [r.id, r]));
      for (const line of args.items) {
        const item = byId.get(line.menuItemId);
        if (!item) throw new Error("One of the items in your cart is no longer on the menu.");
        if (!item.isAvailable) throw new Error(`${item.name} just sold out — please remove it and try again.`);
      }

      let subtotal = 0;
      const lines = args.items.map((line) => {
        const item = byId.get(line.menuItemId);
        if (!item) throw new Error("Menu item missing.");
        const lineTotal = item.pricePkr * line.qty;
        subtotal += lineTotal;
        return { item, qty: line.qty, lineTotal };
      });
      const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE_PKR ? 0 : area.feePkr;
      const total = subtotal + deliveryFee;

      const inserted = await db
        .insert(schema.orders)
        .values({
          orderCode: `PENDING-${Date.now()}`,
          customerName: args.customerName,
          phone: args.phone,
          address: args.address,
          area: args.area,
          paymentMethod: args.paymentMethod,
          notes: args.notes,
          subtotalPkr: subtotal,
          deliveryFeePkr: deliveryFee,
          totalPkr: total,
          status: "placed",
        })
        .returning({ id: schema.orders.id });
      const order = inserted[0];
      if (!order) throw new Error("Could not place your order. Please try again.");
      const orderCode = `HB-${1000 + order.id}`;
      await db
        .update(schema.orders)
        .set({ orderCode })
        .where(eq(schema.orders.id, order.id));
      for (const line of lines) {
        await db.insert(schema.orderItems).values({
          orderId: order.id,
          menuItemId: line.item.id,
          itemName: line.item.name,
          unitPricePkr: line.item.pricePkr,
          qty: line.qty,
          lineTotalPkr: line.lineTotal,
        });
      }
      ctx.invalidateQueries();
      return { orderId: order.id, orderCode, totalPkr: total, deliveryFeePkr: deliveryFee };
    },
  }),

  listOrdersByPhone: defineAction({
    description: "Lists orders placed from a customer's own phone number, newest first, for tracking. Returns no names or addresses.",
    request: z.object({ phone: z.string().trim().min(10).max(15) }),
    response: z.object({ orders: z.array(trackingOrderShape) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.phone, args.phone))
        .orderBy(desc(schema.orders.id))
        .limit(20);
      const lines = rows.length
        ? await db.select().from(schema.orderItems).where(inArray(schema.orderItems.orderId, rows.map((r) => r.id)))
        : [];
      return { orders: shapeTrackingOrders(rows, lines) };
    },
  }),

  findOrder: defineAction({
    description: "Finds one order by order code plus the phone number used to place it, for tracking. Returns no names or addresses.",
    request: z.object({
      orderCode: z.string().trim().min(3).max(20),
      phone: z.string().trim().min(10).max(15),
    }),
    response: z.object({ order: trackingOrderShape.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.orders)
        .where(
          and(
            eq(schema.orders.orderCode, args.orderCode.toUpperCase()),
            eq(schema.orders.phone, args.phone),
          ),
        )
        .limit(1);
      const lines = rows.length
        ? await db.select().from(schema.orderItems).where(inArray(schema.orderItems.orderId, rows.map((r) => r.id)))
        : [];
      const found = shapeTrackingOrders(rows, lines);
      return { order: found[0] ?? null };
    },
  }),

  listAllOrders: defineAction({
    description: "Owner view (PIN required): lists recent orders across all customers, newest first.",
    request: z.object({
      limit: z.number().int().positive().max(100).default(50),
      pin: pinField,
    }),
    response: z.object({ orders: z.array(orderShape) }),
    async handler(ctx, args) {
      await requireOwner(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.orders)
        .orderBy(desc(schema.orders.id))
        .limit(args.limit);
      const lines = rows.length
        ? await db.select().from(schema.orderItems).where(inArray(schema.orderItems.orderId, rows.map((r) => r.id)))
        : [];
      return { orders: shapeOrders(rows, lines) };
    },
  }),

  updateOrderStatus: defineAction({
    description: "Owner view (PIN required): moves an order to a new status (confirmed, preparing, on_the_way, delivered, cancelled).",
    request: z.object({
      orderId: z.number().int().positive(),
      status: z.enum(["placed", "confirmed", "preparing", "on_the_way", "delivered", "cancelled"]),
      pin: pinField,
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requireOwner(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.orders)
        .set({ status: args.status, updatedAt: new Date() })
        .where(eq(schema.orders.id, args.orderId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setItemAvailability: defineAction({
    description: "Owner view (PIN required): marks a menu item available or sold out.",
    request: z.object({
      itemId: z.number().int().positive(),
      available: z.boolean(),
      pin: pinField,
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requireOwner(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.menuItems)
        .set({ isAvailable: args.available })
        .where(eq(schema.menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  updateItemPrice: defineAction({
    description: "Owner view (PIN required): changes a menu item's price in PKR.",
    request: z.object({
      itemId: z.number().int().positive(),
      pricePkr: z.number().int().min(10).max(100000),
      pin: pinField,
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      await requireOwner(ctx, args.pin);
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.menuItems)
        .set({ pricePkr: args.pricePkr })
        .where(eq(schema.menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
  ownerStatus: defineAction({
    description: "Reports whether the kitchen owner PIN has been created yet.",
    request: z.object({}),
    response: z.object({ claimed: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select({ id: schema.ownerAuth.id }).from(schema.ownerAuth).limit(1);
      return { claimed: rows.length > 0 };
    },
  }),

  claimOwner: defineAction({
    description: "Creates the kitchen owner PIN (only works once, before any PIN exists).",
    request: z.object({ pin: pinField }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select({ id: schema.ownerAuth.id }).from(schema.ownerAuth).limit(1);
      if (rows.length > 0) throw new Error("An owner PIN already exists for this kitchen.");
      await db.insert(schema.ownerAuth).values({ id: 1, pinHash: hashPin(args.pin) });
      return { ok: true };
    },
  }),

  verifyOwnerPin: defineAction({
    description: "Checks a kitchen owner PIN without returning any order data.",
    request: z.object({ pin: pinField }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.ownerAuth).limit(1);
      const auth = rows[0];
      return { ok: Boolean(auth) && auth?.pinHash === hashPin(args.pin) };
    },
  }),
} satisfies ActionsModule;
