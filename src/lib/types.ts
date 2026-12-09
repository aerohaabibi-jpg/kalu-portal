export type Collection = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  style: string | null;
  gender: "men" | "women" | "unisex";
  collection_id: string | null;
  price_lkr: number;
  compare_at_lkr: number | null;
  image_url: string | null;
  colours: string[];
  sizes: string[];
  fabric: string | null;
  fit: string | null;
  care: string | null;
  stock: number;
  is_active: boolean;
  is_demo: boolean;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  size: string | null;
  colour: string | null;
  quantity: number;
  unit_price_lkr: number;
};

export type Order = {
  id: string;
  order_code: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address_line: string;
  city: string;
  district: string | null;
  notes: string | null;
  payment_method: "cod" | "bank_transfer";
  subtotal_lkr: number;
  delivery_fee_lkr: number;
  total_lkr: number;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled";
  created_at: string;
  items?: OrderItem[];
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string | null;
  size: string;
  colour: string;
  quantity: number;
};
