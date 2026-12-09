import type { Collection, Product } from "./types";

// Demo catalogue — mirrors supabase/schema.sql seed data.
// Used as a storefront fallback when Supabase env vars are not set yet,
// so the design can be previewed. Demo products are clearly labelled.
const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=900&auto=format&fit=crop`;

export const DEMO_COLLECTIONS: Collection[] = [
  { id: "c1", name: "KALU ESSENTIALS", slug: "essentials", tagline: "Timeless everyday clothing.", description: "Everyday pieces built to last.", image_url: img("photo-1441984904996-e0b6ba687e04"), sort_order: 1, is_active: true },
  { id: "c2", name: "KALU AFTERHOURS", slug: "afterhours", tagline: "Contemporary streetwear and expressive fashion.", description: "Streetwear with an edge.", image_url: img("photo-1523398002811-999ca8dec234"), sort_order: 2, is_active: true },
  { id: "c3", name: "KALU FORM", slug: "form", tagline: "Refined smart casual and modern tailoring.", description: "Smart casual, tailored for Sri Lanka.", image_url: img("photo-1507679799987-c73779587ccf"), sort_order: 3, is_active: true },
  { id: "c4", name: "KALU EXPERIMENTAL", slug: "experimental", tagline: "Creative designs and limited-edition collections.", description: "Limited runs and creative cuts.", image_url: img("photo-1558769132-cb1aea458c5e"), sort_order: 4, is_active: true },
];

const P = (p: Partial<Product> & Pick<Product, "id" | "name" | "price_lkr">): Product => ({
  slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  description: "Demo product — replace with your real product description in Admin.",
  category: "Shirts", style: null, gender: "men", collection_id: "c1",
  compare_at_lkr: null, image_url: null, colours: ["Ivory"], sizes: ["S", "M", "L", "XL"],
  fabric: "100% linen", fit: "Regular fit", care: "Machine wash cold, line dry.",
  stock: 20, is_active: true, is_demo: true, ...p,
});

export const DEMO_PRODUCTS: Product[] = [
  P({ id: "p1", name: "Ivory Linen Shirt", price_lkr: 8900, style: "Linen Shirts", image_url: img("photo-1596755094514-f87e34085b2c"), colours: ["Ivory", "Emerald", "Charcoal"], stock: 24 }),
  P({ id: "p2", name: "Emerald Linen Shirt", price_lkr: 9200, style: "Linen Shirts", image_url: img("photo-1602810318383-e386cc2a3ccf"), colours: ["Emerald"], stock: 18 }),
  P({ id: "p3", name: "Sand Linen Drawstring Pants", price_lkr: 9800, category: "Pants", style: "Linen Pants", image_url: img("photo-1624378439575-d8705ad7ae80"), colours: ["Sand", "Charcoal"], stock: 16 }),
  P({ id: "p4", name: "Charcoal Linen Pants", price_lkr: 9500, category: "Pants", style: "Linen Pants", image_url: img("photo-1473966968600-fa801b869a1a"), colours: ["Charcoal"], stock: 5 }),
  P({ id: "p5", name: "Classic Gurkha Pleated Pants", price_lkr: 11500, category: "Pants", style: "Gurkha Pants", image_url: img("photo-1594633312681-425c7b97ccd1"), colours: ["Khaki", "Charcoal"], stock: 12 }),
  P({ id: "p6", name: "Ivory Gurkha Pants", price_lkr: 11800, category: "Pants", style: "Gurkha Pants", image_url: img("photo-1584865288642-42078afe6942"), colours: ["Ivory"], stock: 9 }),
  P({ id: "p7", name: "Baggy Wide-Leg Pants", price_lkr: 10200, category: "Pants", style: "Baggy Pants", collection_id: "c2", image_url: img("photo-1517438476312-10d79c077509"), colours: ["Charcoal", "Olive"], stock: 14 }),
  P({ id: "p8", name: "Baggy Cargo Pants", price_lkr: 10800, category: "Pants", style: "Baggy Pants", collection_id: "c2", image_url: img("photo-1541099649105-f69ad21f3246"), colours: ["Olive", "Black"], stock: 11 }),
  P({ id: "p9", name: "Slim Fit Emerald Suit", price_lkr: 28500, category: "Suits", style: "Slim Fit", collection_id: "c3", fabric: "Wool blend", fit: "Slim fit", image_url: img("photo-1594938298603-c8148c4dae35"), colours: ["Emerald"], stock: 4 }),
  P({ id: "p10", name: "Slim Fit Chinos", price_lkr: 8400, category: "Pants", style: "Slim Fit", collection_id: "c3", fabric: "Cotton twill", fit: "Slim fit", image_url: img("photo-1541099649105-f69ad21f3246"), colours: ["Charcoal", "Sand"], stock: 20 }),
  P({ id: "p11", name: "Vintage Camp Collar Shirt", price_lkr: 8600, category: "Shirts", style: "Vintage & Old Fashion", collection_id: "c4", fabric: "Rayon", image_url: img("photo-1523381210434-271e8be1f52b"), colours: ["Mustard", "Ivory"], stock: 13 }),
  P({ id: "p12", name: "Vintage Pleated Trousers", price_lkr: 9900, category: "Pants", style: "Vintage & Old Fashion", collection_id: "c4", image_url: img("photo-1552902865-b72c031ac5ea"), colours: ["Brown", "Charcoal"], stock: 8 }),
  P({ id: "p13", name: "Emerald Tailored Blazer", price_lkr: 19500, category: "Blazers", style: "Slim Fit", gender: "unisex", collection_id: "c3", fabric: "Wool blend", fit: "Tailored fit", image_url: img("photo-1507679799987-c73779587ccf"), colours: ["Emerald"], stock: 6 }),
  P({ id: "p14", name: "Ivory Wrap Dress", price_lkr: 12500, category: "Dresses", gender: "women", collection_id: "c1", fabric: "Linen blend", image_url: img("photo-1595777457583-95e059d581b8"), colours: ["Ivory", "Emerald"], stock: 10 }),
  P({ id: "p15", name: "Charcoal Overshirt — Unisex", price_lkr: 11000, category: "Shirts", gender: "unisex", collection_id: "c2", fabric: "Cotton canvas", image_url: img("photo-1551028719-00167b16eac5"), colours: ["Charcoal"], stock: 15 }),
  P({ id: "p16", name: "Gold Accent Evening Dress", price_lkr: 16800, category: "Dresses", gender: "women", collection_id: "c4", fabric: "Satin blend", image_url: img("photo-1566174053879-31528523f8ae"), colours: ["Champagne"], stock: 7 }),
];

export const STYLES = [
  "Linen Shirts",
  "Linen Pants",
  "Gurkha Pants",
  "Baggy Pants",
  "Slim Fit",
  "Vintage & Old Fashion",
] as const;

export const DEFAULT_DELIVERY_FEE = 450;
