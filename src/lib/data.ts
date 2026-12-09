import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./format";
import { DEMO_COLLECTIONS, DEMO_PRODUCTS, DEFAULT_DELIVERY_FEE } from "./demo-data";
import type { Collection, Product } from "./types";

/** Storefront reads: Supabase when configured, demo data as a preview fallback. */
export async function getCollections(): Promise<Collection[]> {
  if (!isSupabaseConfigured()) return DEMO_COLLECTIONS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("collections")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  return (data as Collection[]) ?? DEMO_COLLECTIONS;
}

export async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return DEMO_PRODUCTS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("name");
  return (data as Product[]) ?? DEMO_PRODUCTS;
}

export async function getProduct(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) return DEMO_PRODUCTS.find((p) => p.id === id) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("id", id).single();
  return (data as Product) ?? null;
}

export async function getDeliveryFee(): Promise<number> {
  if (!isSupabaseConfigured()) return DEFAULT_DELIVERY_FEE;
  const supabase = await createClient();
  const { data } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "delivery_fee_lkr")
    .single();
  const n = data ? parseInt(String((data as { value: string }).value), 10) : NaN;
  return Number.isFinite(n) ? n : DEFAULT_DELIVERY_FEE;
}
