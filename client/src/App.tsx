import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

import heroImg from "./assets/hero.webp";
import tikkaImg from "./assets/tikka.webp";
import malaiBotiImg from "./assets/malai-boti.jpg";
import seekhImg from "./assets/seekh.jpg";
import platterImg from "./assets/platter.jpg";
import karahiImg from "./assets/karahi.webp";
import whiteKarahiImg from "./assets/white-karahi.jpg";
import muttonKarahiImg from "./assets/mutton-karahi.jpg";
import handiImg from "./assets/handi.jpg";
import biryaniImg from "./assets/biryani.jpg";
import sindhiBiryaniImg from "./assets/sindhi-biryani.jpg";
import pulaoImg from "./assets/pulao.png";
import zingerImg from "./assets/zinger.jpg";
import smashImg from "./assets/smash.webp";
import friesImg from "./assets/fries.webp";
import naanImg from "./assets/naan.jpg";
import gulabJamunImg from "./assets/gulab-jamun.png";
import mintMargaritaImg from "./assets/mint-margarita.jpg";
import kashmiriChaiImg from "./assets/kashmiri-chai.png";

const FIELDS = actionFields<typeof Actions>();

const IMAGES: Record<string, string> = {
  tikka: tikkaImg,
  "malai-boti": malaiBotiImg,
  seekh: seekhImg,
  platter: platterImg,
  karahi: karahiImg,
  "white-karahi": whiteKarahiImg,
  "mutton-karahi": muttonKarahiImg,
  handi: handiImg,
  biryani: biryaniImg,
  "sindhi-biryani": sindhiBiryaniImg,
  pulao: pulaoImg,
  zinger: zingerImg,
  smash: smashImg,
  fries: friesImg,
  naan: naanImg,
  "gulab-jamun": gulabJamunImg,
  "mint-margarita": mintMargaritaImg,
  "kashmiri-chai": kashmiriChaiImg,
};

type MenuItem = ApiResponse<typeof api, "getMenu">["items"][number];
type Order = ApiResponse<typeof api, "listAllOrders">["orders"][number];
type TrackOrder = NonNullable<ApiResponse<typeof api, "findOrder">["order"]>;
type Cart = Record<number, number>;

const STATUS_FLOW = ["placed", "confirmed", "preparing", "on_the_way", "delivered"] as const;
const STATUS_LABELS: Record<string, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const SPICE_LABELS = ["", "Mild", "Medium", "Hot"];

function pkr(n: number): string {
  return `Rs ${n.toLocaleString("en-PK")}`;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

// ---------------------------------------------------------------------------

export function App() {
  const [view, setView] = useState<"menu" | "orders" | "owner">("menu");
  const [cart, setCart] = useState<Cart>(() => load("hb-cart", {}));
  const [favs, setFavs] = useState<number[]>(() => load("hb-favs", []));
  const [cartOpen, setCartOpen] = useState(false);
  const [placedCode, setPlacedCode] = useState<string | null>(null);

  useEffect(() => save("hb-cart", cart), [cart]);
  useEffect(() => save("hb-favs", favs), [favs]);

  const menu = useQuery({ queryKey: ["menu"], queryFn: () => api.getMenu({}) });
  const items = useMemo(() => menu.data?.items ?? [], [menu.data]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartSubtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = items.find((i) => i.id === Number(id));
    return sum + (item ? item.pricePkr * qty : 0);
  }, 0);

  const setQty = (id: number, qty: number) =>
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(qty, 20);
      return next;
    });

  const toggleFav = (id: number) =>
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/95 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-display text-lg text-amber-300">H</span>
            <div className="leading-tight">
              <p className="font-display text-lg whitespace-nowrap">Hazara Bites</p>
              <p className="hidden text-xs whitespace-nowrap text-[var(--dim)] sm:block">Abbottabad · 11 AM – 11 PM</p>
            </div>
          </div>
          <nav aria-label="Main" className="flex gap-1">
            {(
              [
                ["menu", "Menu"],
                ["orders", "My Orders"],
                ["owner", "Kitchen"],
              ] as const
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                aria-current={view === v ? "page" : undefined}
                className={`rounded-full px-2.5 py-1.5 text-[13px] font-semibold whitespace-nowrap sm:px-3 sm:text-sm ${
                  view === v
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--dim)] hover:text-[var(--text)]"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-40">
        {view === "menu" && (
          <MenuView
            menu={menu}
            items={items}
            cart={cart}
            favs={favs}
            onSetQty={setQty}
            onToggleFav={toggleFav}
          />
        )}
        {view === "orders" && (
          <OrdersView
            items={items}
            onReorder={(order) => {
              setCart((c) => {
                const next = { ...c };
                for (const line of order.items) {
                  const item = items.find((i) => i.id === line.menuItemId);
                  if (item?.isAvailable) next[line.menuItemId] = (next[line.menuItemId] ?? 0) + line.qty;
                }
                return next;
              });
              setView("menu");
              setCartOpen(true);
            }}
            highlightCode={placedCode}
          />
        )}
        {view === "owner" && <OwnerView items={items} />}
      </main>

      {/* Floating cart bar */}
      {view === "menu" && cartCount > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-safe">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`View cart, ${cartCount} items, ${pkr(cartSubtotal)}`}
            className="mx-auto mb-4 flex w-full max-w-xl items-center justify-between rounded-2xl bg-[var(--accent)] px-5 py-3.5 text-white shadow-xl"
          >
            <span className="flex items-center gap-2 font-semibold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm">{cartCount}</span>
              View cart
            </span>
            <span className="font-bold">{pkr(cartSubtotal)}</span>
          </button>
        </div>
      )}

      {cartOpen && menu.data && (
        <CartPanel
          items={items}
          cart={cart}
          areas={menu.data.areas}
          freeAbove={menu.data.freeDeliveryAbovePkr}
          onSetQty={setQty}
          onClose={() => setCartOpen(false)}
          onPlaced={(code) => {
            setCart({});
            setCartOpen(false);
            setPlacedCode(code);
            setView("orders");
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------------

function MenuView({
  menu,
  items,
  cart,
  favs,
  onSetQty,
  onToggleFav,
}: {
  menu: {
    data: ApiResponse<typeof api, "getMenu"> | undefined;
    isPending: boolean;
    error: unknown;
    refetch: () => void;
  };
  items: MenuItem[];
  cart: Cart;
  favs: number[];
  onSetQty: (id: number, qty: number) => void;
  onToggleFav: (id: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [favOnly, setFavOnly] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );
  const popular = items.filter((i) => i.isPopular);
  const filtered = items.filter((i) => {
    if (favOnly && !favs.includes(i.id)) return false;
    if (category !== "All" && i.category !== category) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
    }
    return true;
  });
  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div>
      {/* Hero */}
      <section className="relative mt-4 overflow-hidden rounded-3xl">
        <img src={heroImg} alt="Chicken biryani with raita and salad at Hazara Bites" className="h-56 w-full object-cover sm:h-72" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <p className="text-xs font-bold tracking-widest text-amber-300 uppercase">Abbottabad · Hazara</p>
          <h1 className="font-display mt-1 text-3xl text-white sm:text-4xl">Real desi food, delivered hot.</h1>
          <p className="mt-1 max-w-md text-sm text-white/85">Karahi, BBQ and biryani from the heart of Hazara. Free delivery on orders over {pkr(1500)}.</p>
        </div>
      </section>

      {/* Search */}
      <div className="mt-5">
        <label htmlFor="menu-search" className="sr-only">Search the menu</label>
        <input
          id="menu-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search karahi, biryani, zinger…"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base shadow-sm outline-none focus:border-[var(--saffron)]"
        />
      </div>

      {/* Category chips */}
      <div className="sticky top-[68px] z-20 -mx-4 mt-4 bg-[var(--bg)]/95 px-4 py-2 backdrop-blur">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Menu categories">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                category === c
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFavOnly((v) => !v)}
            aria-pressed={favOnly}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              favOnly
                ? "bg-[var(--chilli)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            Favourites
          </button>
        </div>
      </div>

      {menu.isPending && <p className="py-16 text-center text-[var(--dim)]">Loading the menu…</p>}
      {menu.error ? (
        <div className="py-16 text-center">
          <p className="text-[var(--dim)]">The menu could not load.</p>
          <button type="button" onClick={() => menu.refetch()} className="mt-3 rounded-full bg-[var(--accent)] px-5 py-2 font-semibold text-white">Try again</button>
        </div>
      ) : null}

      {/* Popular strip */}
      {menu.data && category === "All" && !query && !favOnly && popular.length > 0 && (
        <section aria-label="Most popular" className="mt-4">
          <h2 className="font-display text-2xl">Most loved in Abbottabad</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {popular.slice(0, 4).map((item) => (
              <PopularCard key={item.id} item={item} qty={cart[item.id] ?? 0} onSetQty={onSetQty} />
            ))}
          </div>
        </section>
      )}

      {/* Menu sections */}
      {menu.data && grouped.length === 0 && (
        <p className="py-16 text-center text-[var(--dim)]">
          {favOnly ? "No favourites here yet — tap the heart on a dish to save it." : "Nothing matches that search. Try “karahi” or “biryani”."}
        </p>
      )}
      {grouped.map(([cat, list]) => (
        <section key={cat} aria-label={cat} className="mt-8">
          <h2 className="font-display text-2xl">{cat}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                qty={cart[item.id] ?? 0}
                isFav={favs.includes(item.id)}
                onSetQty={onSetQty}
                onToggleFav={onToggleFav}
              />
            ))}
          </div>
        </section>
      ))}

      <p className="mt-10 text-center text-sm text-[var(--dim)]">
        Open daily 11 AM – 11 PM · Jinnahabad, Abbottabad · Cash on Delivery, JazzCash &amp; Easypaisa
      </p>
    </div>
  );
}

function SpiceDots({ level }: { level: number }) {
  if (level === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--chilli)]" aria-label={`Spice level: ${SPICE_LABELS[level]}`}>
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={`h-1.5 w-1.5 rounded-full ${n <= level ? "bg-[var(--chilli)]" : "bg-[var(--border)]"}`} />
        ))}
      </span>
      {SPICE_LABELS[level]}
    </span>
  );
}

function VegMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`inline-flex h-4 w-4 items-center justify-center border-2 ${isVeg ? "border-green-700" : "border-red-800"}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-green-700" : "bg-red-800"}`} />
    </span>
  );
}

function QtyStepper({ qty, onSetQty, name, disabled }: { qty: number; onSetQty: (q: number) => void; name: string; disabled?: boolean }) {
  if (qty === 0) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onSetQty(1)}
        aria-label={`Add ${name} to cart`}
        className="rounded-full bg-[var(--saffron)] px-5 py-2 text-sm font-bold text-white shadow disabled:opacity-40"
      >
        Add +
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1 rounded-full bg-[var(--accent)] text-white" role="group" aria-label={`Quantity for ${name}`}>
      <button type="button" onClick={() => onSetQty(qty - 1)} aria-label={`Remove one ${name}`} className="px-3 py-1.5 text-lg font-bold">−</button>
      <span className="min-w-5 text-center font-bold" aria-live="polite">{qty}</span>
      <button type="button" onClick={() => onSetQty(qty + 1)} aria-label={`Add one more ${name}`} className="px-3 py-1.5 text-lg font-bold">+</button>
    </div>
  );
}

function ItemCard({ item, qty, isFav, onSetQty, onToggleFav }: { item: MenuItem; qty: number; isFav: boolean; onSetQty: (id: number, q: number) => void; onToggleFav: (id: number) => void }) {
  const img = IMAGES[item.imageKey];
  return (
    <article className={`flex gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm ${item.isAvailable ? "" : "opacity-70"}`}>
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl sm:h-32 sm:w-32">
        {img ? (
          <img src={img} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--surface-warm)] font-display text-2xl text-[var(--saffron)]">{item.name.charAt(0)}</div>
        )}
        {!item.isAvailable && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-bold text-white">Sold out</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg leading-snug">{item.name}</h3>
          <button
            type="button"
            onClick={() => onToggleFav(item.id)}
            aria-label={isFav ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`}
            aria-pressed={isFav}
            className={`shrink-0 text-xl leading-none ${isFav ? "text-[var(--chilli)]" : "text-[var(--dim)]"}`}
          >
            {isFav ? "♥" : "♡"}
          </button>
        </div>
        <p className="mt-0.5 line-clamp-2 text-sm text-[var(--dim)]">{item.description}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <VegMark isVeg={item.isVeg} />
          <SpiceDots level={item.spiceLevel} />
          {item.isPopular && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">Popular</span>}
        </div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-extrabold">{pkr(item.pricePkr)}</span>
          <QtyStepper qty={qty} name={item.name} disabled={!item.isAvailable} onSetQty={(q) => onSetQty(item.id, q)} />
        </div>
      </div>
    </article>
  );
}

function PopularCard({ item, qty, onSetQty }: { item: MenuItem; qty: number; onSetQty: (id: number, q: number) => void }) {
  const img = IMAGES[item.imageKey];
  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="relative h-24 sm:h-28">
        {img && <img src={img} alt={item.name} className="h-full w-full object-cover" loading="lazy" />}
        {!item.isAvailable && <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-bold text-white">Sold out</span>}
      </div>
      <div className="p-2.5">
        <h3 className="line-clamp-1 text-sm font-bold">{item.name}</h3>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-sm font-extrabold">{pkr(item.pricePkr)}</span>
          <QtyStepper qty={qty} name={item.name} disabled={!item.isAvailable} onSetQty={(q) => onSetQty(item.id, q)} />
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Cart + checkout
// ---------------------------------------------------------------------------

function CartPanel({
  items,
  cart,
  areas,
  freeAbove,
  onSetQty,
  onClose,
  onPlaced,
}: {
  items: MenuItem[];
  cart: Cart;
  areas: { name: string; feePkr: number }[];
  freeAbove: number;
  onSetQty: (id: number, q: number) => void;
  onClose: () => void;
  onPlaced: (orderCode: string) => void;
}) {
  const saved = load<{ name: string; phone: string; address: string; area: string }>("hb-customer", { name: "", phone: "", address: "", area: "" });
  const [name, setName] = useState(saved.name);
  const [phone, setPhone] = useState(saved.phone);
  const [address, setAddress] = useState(saved.address);
  const [area, setArea] = useState(saved.area || areas[0]?.name || "");
  const [payment, setPayment] = useState<"cod" | "jazzcash" | "easypaisa">("cod");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ item: items.find((i) => i.id === Number(id)), qty }))
    .filter((l): l is { item: MenuItem; qty: number } => Boolean(l.item));
  const subtotal = lines.reduce((s, l) => s + l.item.pricePkr * l.qty, 0);
  const areaFee = areas.find((a) => a.name === area)?.feePkr ?? 0;
  const deliveryFee = subtotal >= freeAbove ? 0 : areaFee;
  const toFree = freeAbove - subtotal;

  const place = useMutation({
    mutationFn: async () =>
      await api.placeOrder({
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        area,
        paymentMethod: payment,
        notes: notes.trim(),
        items: lines.map((l) => ({ menuItemId: l.item.id, qty: l.qty })),
      }),
    onSuccess: (res) => {
      save("hb-customer", { name: name.trim(), phone: phone.trim(), address: address.trim(), area });
      onPlaced(res.orderCode);
    },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Could not place the order. Please try again."),
  });

  const submit = () => {
    if (lines.length === 0) return setFormError("Your cart is empty.");
    if (name.trim().length < 2) return setFormError("Please enter your name.");
    if (phone.trim().length < 10) return setFormError("Please enter a valid mobile number.");
    if (address.trim().length < 8) return setFormError("Please enter your full address so the rider can find you.");
    if (!area) return setFormError("Please pick your delivery area.");
    setFormError("");
    place.mutate();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label="Your cart and checkout">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 pb-safe sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">Your order</h2>
          <button type="button" onClick={onClose} aria-label="Close cart" className="rounded-full border border-[var(--border)] px-3 py-1 text-sm font-semibold">Close</button>
        </div>

        {lines.length === 0 ? (
          <p className="py-10 text-center text-[var(--dim)]">Your cart is empty. Add something tasty from the menu.</p>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {lines.map(({ item, qty }) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="text-sm text-[var(--dim)]">{pkr(item.pricePkr)} each</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <QtyStepper qty={qty} name={item.name} onSetQty={(q) => onSetQty(item.id, q)} />
                    <span className="w-20 text-right font-bold">{pkr(item.pricePkr * qty)}</span>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-[var(--dim)]">Subtotal</dt><dd className="font-semibold">{pkr(subtotal)}</dd></div>
              <div className="flex justify-between">
                <dt className="text-[var(--dim)]">Delivery ({area || "pick area"})</dt>
                <dd className="font-semibold">{deliveryFee === 0 ? "FREE" : pkr(deliveryFee)}</dd>
              </div>
              {deliveryFee > 0 && <p className="text-xs text-[var(--saffron)]">Add {pkr(toFree)} more for free delivery.</p>}
              <div className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-extrabold"><dt>Total</dt><dd>{pkr(subtotal + deliveryFee)}</dd></div>
            </dl>

            <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <h3 className="font-display text-lg">Delivery details</h3>
              <div>
                <label htmlFor="co-name" className="text-sm font-semibold">Your name</label>
                <input id="co-name" {...FIELDS.placeOrder.customerName} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed Khan" className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5" />
              </div>
              <div>
                <label htmlFor="co-phone" className="text-sm font-semibold">Mobile number</label>
                <input id="co-phone" {...FIELDS.placeOrder.phone} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx xxxxxxx" inputMode="tel" className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5" />
              </div>
              <div>
                <label htmlFor="co-area" className="text-sm font-semibold">Delivery area</label>
                <select id="co-area" value={area} onChange={(e) => setArea(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
                  {areas.map((a) => (
                    <option key={a.name} value={a.name}>{a.name} — delivery {pkr(a.feePkr)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="co-address" className="text-sm font-semibold">Full address</label>
                <textarea id="co-address" {...FIELDS.placeOrder.address} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, mohalla, nearest landmark" rows={2} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5" />
              </div>
              <div>
                <label htmlFor="co-notes" className="text-sm font-semibold">Note for the kitchen (optional)</label>
                <input id="co-notes" {...FIELDS.placeOrder.notes} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Less spicy, extra raita…" className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5" />
              </div>
              <fieldset>
                <legend className="text-sm font-semibold">Payment</legend>
                <div className="mt-1.5 flex gap-2">
                  {(
                    [
                      ["cod", "Cash on Delivery"],
                      ["jazzcash", "JazzCash"],
                      ["easypaisa", "Easypaisa"],
                    ] as const
                  ).map(([v, label]) => (
                    <label key={v} className={`flex-1 cursor-pointer rounded-xl border px-2 py-2.5 text-center text-sm font-semibold ${payment === v ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] text-[var(--dim)]"}`}>
                      <input type="radio" name="payment" value={v} checked={payment === v} onChange={() => setPayment(v)} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </div>
                {payment !== "cod" && <p className="mt-1.5 text-xs text-[var(--dim)]">Pay to 0300-0000000 (Hazara Bites) and keep your transaction ID — the rider confirms on delivery.</p>}
              </fieldset>

              {formError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{formError}</p>}

              <button type="submit" disabled={place.isPending} className="w-full rounded-2xl bg-[var(--accent)] py-3.5 text-base font-bold text-white disabled:opacity-50">
                {place.isPending ? "Placing your order…" : `Place order · ${pkr(subtotal + deliveryFee)}`}
              </button>
              <p className="text-center text-xs text-[var(--dim)]">Estimated delivery 35–50 minutes.</p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Orders / tracking
// ---------------------------------------------------------------------------

function StatusTimeline({ status }: { status: string }) {
  if (status === "cancelled") {
    return <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">This order was cancelled. Call us if that looks wrong.</p>;
  }
  const idx = STATUS_FLOW.indexOf(status as (typeof STATUS_FLOW)[number]);
  return (
    <ol className="mt-3 flex items-start" aria-label={`Order status: ${STATUS_LABELS[status] ?? status}`}>
      {STATUS_FLOW.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center text-center">
          <span className={`flex items-center gap-0 w-full justify-center`}>
            <span className={`h-2.5 w-2.5 rounded-full ${i <= idx ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} />
          </span>
          <span className={`mt-1 px-0.5 text-[11px] leading-tight font-semibold ${i <= idx ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>{STATUS_LABELS[s]}</span>
        </li>
      ))}
    </ol>
  );
}

function OrderCard({ order, onReorder }: { order: TrackOrder; onReorder?: (o: TrackOrder) => void }) {
  return (
    <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg">{order.orderCode}</h3>
          <p className="text-xs text-[var(--dim)]">
            {new Date(order.createdAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })} · {order.area}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${order.status === "delivered" ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200" : order.status === "cancelled" ? "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200" : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"}`}>
          {STATUS_LABELS[order.status] ?? order.status}
        </span>
      </div>
      <ul className="mt-2 space-y-0.5 text-sm">
        {order.items.map((l, i) => (
          <li key={i} className="flex justify-between gap-2">
            <span>{l.qty} × {l.itemName}</span>
            <span className="font-semibold">{pkr(l.lineTotalPkr)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-between border-t border-[var(--border)] pt-2 text-sm">
        <span className="text-[var(--dim)]">Delivery {order.deliveryFeePkr === 0 ? "FREE" : pkr(order.deliveryFeePkr)} · {({ cod: "Cash on Delivery", jazzcash: "JazzCash", easypaisa: "Easypaisa" } as Record<string, string>)[order.paymentMethod] ?? order.paymentMethod}</span>
        <span className="font-extrabold">{pkr(order.totalPkr)}</span>
      </div>
      <StatusTimeline status={order.status} />
      {onReorder && order.status === "delivered" && (
        <button type="button" onClick={() => onReorder(order)} className="mt-3 rounded-full border border-[var(--accent)] px-4 py-1.5 text-sm font-bold text-[var(--accent)] dark:text-emerald-300">
          Order again
        </button>
      )}
    </article>
  );
}

function OrdersView({ items, onReorder, highlightCode }: { items: MenuItem[]; onReorder: (o: TrackOrder) => void; highlightCode: string | null }) {
  const saved = load<{ phone: string }>("hb-customer", { phone: "" });
  const [phone, setPhone] = useState(saved.phone);
  const [lookupPhone, setLookupPhone] = useState(saved.phone);
  const [code, setCode] = useState(highlightCode ?? "");
  const [lookupCode, setLookupCode] = useState(highlightCode ?? "");
  const [codePhone, setCodePhone] = useState(saved.phone);

  const byPhone = useQuery({
    queryKey: ["orders-by-phone", lookupPhone],
    queryFn: () => api.listOrdersByPhone({ phone: lookupPhone }),
    enabled: lookupPhone.trim().length >= 10,
  });
  const byCode = useQuery({
    queryKey: ["order-by-code", lookupCode, codePhone],
    queryFn: () => api.findOrder({ orderCode: lookupCode, phone: codePhone }),
    enabled: lookupCode.trim().length >= 3 && codePhone.trim().length >= 10,
  });

  void items;

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="font-display mt-6 text-3xl">Track your order</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">Use the mobile number you ordered with. Tracking by code also needs that number, so only you can see your order.</p>

      {highlightCode && (
        <p className="mt-4 rounded-2xl bg-green-50 px-4 py-3 font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-200" role="status">
          Order {highlightCode} placed. The kitchen has it — watch the status move below.
        </p>
      )}

      <form
        className="mt-5 flex gap-2"
        onSubmit={(e) => { e.preventDefault(); setLookupPhone(phone.trim()); }}
      >
        <div className="flex-1">
          <label htmlFor="track-phone" className="sr-only">Mobile number</label>
          <input id="track-phone" {...FIELDS.listOrdersByPhone.phone} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number (03xx…)" inputMode="tel" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5" />
        </div>
        <button type="submit" className="rounded-xl bg-[var(--accent)] px-5 font-bold text-white">Find</button>
      </form>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => { e.preventDefault(); setCodePhone(phone.trim()); setLookupCode(code.trim()); }}
      >
        <div className="flex-1">
          <label htmlFor="track-code" className="sr-only">Order code</label>
          <input id="track-code" {...FIELDS.findOrder.orderCode} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Order code (HB-…)" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5" />
        </div>
        <button type="submit" className="rounded-xl border border-[var(--accent)] px-5 font-bold text-[var(--accent)] dark:text-emerald-300">Track</button>
      </form>

      <div className="mt-6 space-y-3">
        {byCode.data?.order && <OrderCard order={byCode.data.order} onReorder={onReorder} />}
        {lookupCode && codePhone.trim().length < 10 && (
          <p className="text-sm text-[var(--dim)]">Enter your mobile number above as well — the code and number together unlock your order, so nobody else can track it.</p>
        )}
        {lookupCode && codePhone.trim().length >= 10 && byCode.isFetched && !byCode.data?.order && (
          <p className="text-sm text-[var(--dim)]">No order matches code “{lookupCode}” with that mobile number. Check both and try again.</p>
        )}
        {byPhone.isPending && lookupPhone && <p className="text-[var(--dim)]">Looking up your orders…</p>}
        {byPhone.data && byPhone.data.orders.length === 0 && (
          <p className="text-sm text-[var(--dim)]">No orders yet for {lookupPhone}. Your orders will show here after checkout.</p>
        )}
        {byPhone.data?.orders
          .filter((o) => o.orderCode !== byCode.data?.order?.orderCode)
          .map((o) => (
            <OrderCard key={o.id} order={o} onReorder={onReorder} />
          ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Owner / kitchen
// ---------------------------------------------------------------------------

function OwnerView({ items }: { items: MenuItem[] }) {
  const queryClient = useQueryClient();
  const [pinEntry, setPinEntry] = useState("");
  const [unlockedPin, setUnlockedPin] = useState<string | null>(null);
  const [pinError, setPinError] = useState("");

  const ownerStatus = useQuery({
    queryKey: ["owner-status"],
    queryFn: () => api.ownerStatus({}),
  });
  const claimed = ownerStatus.data?.claimed ?? false;

  const claim = useMutation({
    mutationFn: async () => await api.claimOwner({ pin: pinEntry.trim() }),
    onSuccess: () => {
      setUnlockedPin(pinEntry.trim());
      setPinEntry("");
      setPinError("");
      queryClient.invalidateQueries({ queryKey: ["owner-status"] });
    },
    onError: (e) => setPinError(e instanceof Error ? e.message : "Could not create the PIN."),
  });
  const verify = useMutation({
    mutationFn: async () => await api.verifyOwnerPin({ pin: pinEntry.trim() }),
    onSuccess: (res) => {
      if (res.ok) {
        setUnlockedPin(pinEntry.trim());
        setPinEntry("");
        setPinError("");
      } else {
        setPinError("Incorrect PIN. Try again.");
      }
    },
    onError: () => setPinError("Could not check the PIN. Try again."),
  });

  const orders = useQuery({
    queryKey: ["all-orders", unlockedPin],
    queryFn: () => api.listAllOrders({ limit: 50, pin: unlockedPin ?? "" }),
    enabled: unlockedPin !== null,
    refetchInterval: 20000,
  });

  type OrderStatus = "placed" | "confirmed" | "preparing" | "on_the_way" | "delivered" | "cancelled";
  const setStatus = useMutation({
    mutationFn: async (v: { orderId: number; status: OrderStatus }) =>
      await api.updateOrderStatus({ orderId: v.orderId, status: v.status, pin: unlockedPin ?? "" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["all-orders"] }),
  });
  const setAvail = useMutation({
    mutationFn: async (v: { itemId: number; available: boolean }) =>
      await api.setItemAvailability({ ...v, pin: unlockedPin ?? "" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["menu"] }),
  });
  const setPrice = useMutation({
    mutationFn: async (v: { itemId: number; pricePkr: number }) =>
      await api.updateItemPrice({ ...v, pin: unlockedPin ?? "" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["menu"] }),
  });

  if (ownerStatus.isPending) {
    return <p className="mt-10 text-[var(--dim)]">Loading the kitchen…</p>;
  }

  if (!claimed || unlockedPin === null) {
    return (
      <div className="mx-auto max-w-md">
        <h2 className="font-display mt-6 text-3xl">Kitchen dashboard</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {claimed
            ? "This kitchen is locked. Enter the owner PIN to see orders and manage the menu."
            : "First time here? Create an owner PIN for this kitchen. Only someone with the PIN can see customer orders or change the menu."}
        </p>
        <form
          className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (pinEntry.trim().length < 4) {
              setPinError("PIN must be at least 4 characters.");
              return;
            }
            setPinError("");
            if (claimed) verify.mutate();
            else claim.mutate();
          }}
        >
          <label htmlFor="owner-pin" className="text-sm font-semibold">
            {claimed ? "Owner PIN" : "Create owner PIN"}
          </label>
          {claimed ? (
            <input
              id="owner-pin"
              {...FIELDS.verifyOwnerPin.pin}
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              value={pinEntry}
              onChange={(e) => setPinEntry(e.target.value)}
              placeholder="••••"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5"
            />
          ) : (
            <input
              id="owner-pin"
              {...FIELDS.claimOwner.pin}
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              value={pinEntry}
              onChange={(e) => setPinEntry(e.target.value)}
              placeholder="At least 4 digits"
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5"
            />
          )}
          {pinError && (
            <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{pinError}</p>
          )}
          <button
            type="submit"
            disabled={claim.isPending || verify.isPending}
            className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3 font-bold text-white disabled:opacity-50"
          >
            {claimed ? "Unlock kitchen" : "Create PIN & open kitchen"}
          </button>
        </form>
      </div>
    );
  }

  const list = orders.data?.orders ?? [];
  const today = new Date().toDateString();
  const todays = list.filter((o) => new Date(o.createdAt).toDateString() === today && o.status !== "cancelled");
  const revenue = todays.reduce((sum, o) => sum + o.totalPkr, 0);
  const active = list.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;

  const nextStatus: Record<string, string | null> = {
    placed: "confirmed",
    confirmed: "preparing",
    preparing: "on_the_way",
    on_the_way: "delivered",
    delivered: null,
    cancelled: null,
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display mt-6 text-3xl">Kitchen dashboard</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">Live orders, menu availability and prices — changes apply to the customer menu instantly.</p>
        </div>
        <button
          type="button"
          onClick={() => setUnlockedPin(null)}
          className="mt-6 shrink-0 rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-bold"
        >
          Lock
        </button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center">
          <p className="font-display text-2xl">{todays.length}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">Orders today</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center">
          <p className="font-display text-2xl">{pkr(revenue)}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">Revenue today</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center">
          <p className="font-display text-2xl">{active}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">In progress</p>
        </div>
      </div>

      <h3 className="font-display mt-8 text-2xl">Orders</h3>
      {orders.isPending && <p className="mt-3 text-[var(--dim)]">Loading orders…</p>}
      {orders.data && list.length === 0 && <p className="mt-3 text-[var(--dim)]">No orders yet. New customer orders land here live.</p>}
      <div className="mt-3 space-y-3">
        {list.map((o) => (
          <article key={o.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="font-display text-lg">{o.orderCode} · {o.customerName}</h4>
                <p className="text-xs text-[var(--dim)]">
                  {new Date(o.createdAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })} · {o.phone} · {o.area}
                </p>
                <p className="text-xs text-[var(--dim)]">{o.address}</p>
                {o.notes && <p className="text-xs italic text-[var(--dim)]">Note: {o.notes}</p>}
              </div>
              <span className="font-extrabold">{pkr(o.totalPkr)}</span>
            </div>
            <ul className="mt-2 text-sm">
              {o.items.map((l, i) => (
                <li key={i}>{l.qty} × {l.itemName}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--surface-warm)] px-2.5 py-1 text-xs font-bold">{STATUS_LABELS[o.status] ?? o.status}</span>
              {nextStatus[o.status] && (
                <button
                  type="button"
                  disabled={setStatus.isPending}
                  onClick={() => setStatus.mutate({ orderId: o.id, status: nextStatus[o.status] as OrderStatus })}
                  aria-label={`Move order ${o.orderCode} to ${STATUS_LABELS[nextStatus[o.status] ?? ""]}`}
                  className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm font-bold text-white disabled:opacity-50"
                >
                  Mark: {STATUS_LABELS[nextStatus[o.status] ?? ""]}
                </button>
              )}
              {o.status !== "cancelled" && o.status !== "delivered" && (
                <button
                  type="button"
                  disabled={setStatus.isPending}
                  onClick={() => setStatus.mutate({ orderId: o.id, status: "cancelled" })}
                  aria-label={`Cancel order ${o.orderCode}`}
                  className="rounded-full border border-red-300 px-4 py-1.5 text-sm font-bold text-red-700 dark:text-red-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <h3 className="font-display mt-10 text-2xl">Menu management</h3>
      <div className="mt-3 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {items.map((item) => (
          <MenuManageRow
            key={item.id}
            item={item}
            onToggle={(available) => setAvail.mutate({ itemId: item.id, available })}
            onSavePrice={(pricePkr) => setPrice.mutate({ itemId: item.id, pricePkr })}
          />
        ))}
      </div>
    </div>
  );
}

function MenuManageRow({ item, onToggle, onSavePrice }: { item: MenuItem; onToggle: (available: boolean) => void; onSavePrice: (price: number) => void }) {
  const [price, setPrice] = useState(String(item.pricePkr));
  useEffect(() => setPrice(String(item.pricePkr)), [item.pricePkr]);
  const parsed = Number(price);
  const dirty = Number.isFinite(parsed) && parsed !== item.pricePkr && parsed >= 10;
  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="min-w-40 flex-1">
        <p className="font-semibold">{item.name}</p>
        <p className="text-xs text-[var(--dim)]">{item.category}</p>
      </div>
      <label className="flex items-center gap-1.5 text-sm font-semibold" htmlFor={`price-${item.id}`}>
        Rs
        <input
          id={`price-${item.id}`}
          aria-label={`Price for ${item.name} in PKR`}
          type="number"
          min={10}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5"
        />
      </label>
      {dirty && (
        <button type="button" onClick={() => onSavePrice(Math.round(parsed))} aria-label={`Save new price for ${item.name}`} className="rounded-full bg-[var(--saffron)] px-3 py-1.5 text-sm font-bold text-white">
          Save price
        </button>
      )}
      <button
        type="button"
        onClick={() => onToggle(!item.isAvailable)}
        aria-label={item.isAvailable ? `Mark ${item.name} sold out` : `Mark ${item.name} available`}
        aria-pressed={!item.isAvailable}
        className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${item.isAvailable ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200" : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200"}`}
      >
        {item.isAvailable ? "Available" : "Sold out"}
      </button>
    </div>
  );
}
