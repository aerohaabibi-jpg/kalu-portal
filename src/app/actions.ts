"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, makeOrderCode, validSriLankanPhone } from "@/lib/format";
import { getDeliveryFee } from "@/lib/data";
import type { CartItem } from "@/lib/types";

export type PlaceOrderResult =
  | { ok: true; orderCode: string }
  | { ok: false; error: string };

/** Checkout: writes the order + items to Supabase. COD / bank transfer only — no card data is ever collected. */
export async function placeOrder(input: {
  customer_name: string;
  phone: string;
  email?: string;
  address_line: string;
  city: string;
  district?: string;
  notes?: string;
  payment_method: "cod" | "bank_transfer";
  items: CartItem[];
}): Promise<PlaceOrderResult> {
  if (!isSupabaseConfigured())
    return { ok: false, error: "The shop is not connected to its database yet. The owner needs to finish the setup in the README (Supabase keys) before real orders can be placed." };
  if (!input.items.length) return { ok: false, error: "Your bag is empty." };
  if (!input.customer_name.trim()) return { ok: false, error: "Please enter your full name." };
  if (!validSriLankanPhone(input.phone))
    return { ok: false, error: "Please enter a valid Sri Lankan phone number (for example 077 123 4567)." };
  if (!input.address_line.trim() || !input.city.trim())
    return { ok: false, error: "Please enter your delivery address and city." };

  const supabase = await createClient();

  // Re-price from the database — never trust prices sent from the browser.
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const { data: products, error: pErr } = await supabase
    .from("products")
    .select("id,name,price_lkr,stock,is_active")
    .in("id", ids);
  if (pErr || !products) return { ok: false, error: "Could not check the products. Please try again." };

  let subtotal = 0;
  const lines: { product_id: string; product_name: string; size: string; colour: string; quantity: number; unit_price_lkr: number }[] = [];
  for (const item of input.items) {
    const p = products.find((x) => x.id === item.productId);
    if (!p || !p.is_active) return { ok: false, error: `“${item.name}” is no longer available.` };
    if (p.stock < item.quantity) return { ok: false, error: `Only ${p.stock} left of “${p.name}”. Please reduce the quantity.` };
    subtotal += p.price_lkr * item.quantity;
    lines.push({ product_id: p.id, product_name: p.name, size: item.size, colour: item.colour, quantity: item.quantity, unit_price_lkr: p.price_lkr });
  }

  const delivery = await getDeliveryFee();
  const order_code = makeOrderCode();
  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      order_code,
      customer_name: input.customer_name.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim() || null,
      address_line: input.address_line.trim(),
      city: input.city.trim(),
      district: input.district?.trim() || null,
      notes: input.notes?.trim() || null,
      payment_method: input.payment_method,
      subtotal_lkr: subtotal,
      delivery_fee_lkr: delivery,
      total_lkr: subtotal + delivery,
      status: "pending",
    })
    .select("id,order_code")
    .single();
  if (error || !order) return { ok: false, error: "Your order could not be saved. Please try again." };

  const { error: iErr } = await supabase
    .from("order_items")
    .insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (iErr) return { ok: false, error: "Your order could not be completed. Please contact the shop." };

  // Reduce stock via the safe decrement_stock() database function (see schema.sql).
  for (const l of lines) {
    await supabase.rpc("decrement_stock", { p_product: l.product_id, p_qty: l.quantity });
  }
  return { ok: true, orderCode: order.order_code };
}

export async function subscribeNewsletter(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  if (!email.includes("@") || !isSupabaseConfigured()) return;
  const supabase = await createClient();
  await supabase.from("newsletter_subscribers").insert({ email });
}

export async function trackOrder(orderCode: string, phone: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  // Orders are private (admin-only reads). track_order() is a safe database
  // function that returns status/total only when code AND phone both match.
  const { data } = await supabase.rpc("track_order", {
    p_code: orderCode,
    p_phone: phone,
  });
  return Array.isArray(data) && data.length ? data[0] : null;
}

/** Customer updates delivery location before dispatch (code + phone must match). */
export async function updateDeliveryLocation(input: {
  orderCode: string; phone: string; address_line: string; city: string; district?: string; notes?: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Shop database is not connected yet." };
  if (input.address_line.trim().length < 5 || input.city.trim().length < 2)
    return { ok: false, error: "Please enter the new delivery address and city." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("update_delivery_location", {
    p_code: input.orderCode, p_phone: input.phone,
    p_address: input.address_line, p_city: input.city,
    p_district: input.district ?? "", p_notes: input.notes ?? "",
  });
  if (error) return { ok: false, error: "Could not update yet. Please try again or contact the shop." };
  if (!data) return { ok: false, error: "Update not allowed — check your code/phone, or your order may already be dispatched. Contact the shop and we will help." };
  return { ok: true };
}

/* ---------------- Admin actions (require a logged-in admin session; RLS enforces this) ---------------- */

async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  return supabase;
}

export async function saveProduct(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  const row = {
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    description: String(formData.get("description") || ""),
    category: String(formData.get("category") || "Shirts"),
    style: String(formData.get("style") || "") || null,
    gender: String(formData.get("gender") || "men"),
    collection_id: String(formData.get("collection_id") || "") || null,
    price_lkr: parseInt(String(formData.get("price_lkr") || "0"), 10) || 0,
    image_url: String(formData.get("image_url") || "") || null,
    colours: String(formData.get("colours") || "").split(",").map((s) => s.trim()).filter(Boolean),
    sizes: String(formData.get("sizes") || "").split(",").map((s) => s.trim()).filter(Boolean),
    fabric: String(formData.get("fabric") || "") || null,
    fit: String(formData.get("fit") || "") || null,
    care: String(formData.get("care") || "") || null,
    stock: parseInt(String(formData.get("stock") || "0"), 10) || 0,
    is_active: formData.get("is_active") === "on",
    is_demo: false,
  };
  // Direct photo upload: if the owner chose a file, store it in the
  // public "product-images" bucket and use its public URL.
  const imageFile = formData.get("image_file");
  if (imageFile instanceof File && imageFile.size > 0) {
    const ext = (imageFile.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `products/${Date.now()}-${row.slug}.${ext || "jpg"}`;
    const { error: upErr } = await supabase.storage
      .from("product-images")
      .upload(path, imageFile, { contentType: imageFile.type || "image/jpeg", upsert: true });
    if (upErr)
      redirect(`/admin/products?error=${encodeURIComponent(`Photo upload failed: ${upErr.message}`)}`);
    row.image_url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }

  const { error } = id
    ? await supabase.from("products").update(row).eq("id", id)
    : await supabase.from("products").insert(row);
  if (error)
    redirect(`/admin/products?error=${encodeURIComponent(`Product could not be saved: ${error.message}`)}`);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("products").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/products");
}

export async function saveCollection(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  const row = {
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    tagline: String(formData.get("tagline") || "") || null,
    description: String(formData.get("description") || "") || null,
    image_url: String(formData.get("image_url") || "") || null,
    is_active: true,
  };
  const { error } = id
    ? await supabase.from("collections").update(row).eq("id", id)
    : await supabase.from("collections").insert(row);
  if (error)
    redirect(`/admin/collections?error=${encodeURIComponent(`Collection could not be saved: ${error.message}`)}`);
  revalidatePath("/admin/collections");
  redirect("/admin/collections");
}

export async function deleteCollection(formData: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("collections").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/collections");
}

export async function updateOrderStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id"));
  await supabase.from("orders").update({ status: String(formData.get("status")) }).eq("id", id);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
}

export async function saveDeliveryFee(formData: FormData) {
  const supabase = await requireAdmin();
  const fee = parseInt(String(formData.get("delivery_fee_lkr") || "0"), 10) || 0;
  await supabase.from("settings").upsert({ key: "delivery_fee_lkr", value: String(fee) });
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export type CustomizationResult = { ok: true } | { ok: false; error: string };

/** Customer customization request from The Details / Customize page. */
export async function submitCustomization(input: {
  customer_name: string;
  phone: string;
  product_name?: string;
  collar_type?: string;
  button_style?: string;
  button_colour?: string;
  gurkha_stripes?: string;
  buckle_colour?: string;
  message?: string;
}): Promise<CustomizationResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Shop database not connected yet." };
  if (!input.customer_name.trim()) return { ok: false, error: "Please enter your name." };
  if (!validSriLankanPhone(input.phone))
    return { ok: false, error: "Please enter a valid Sri Lankan phone number (for example 077 123 4567)." };
  const supabase = await createClient();
  const { error } = await supabase.from("customizations").insert({
    customer_name: input.customer_name.trim(),
    phone: input.phone.trim(),
    product_name: input.product_name || null,
    collar_type: input.collar_type || null,
    button_style: input.button_style || null,
    button_colour: input.button_colour || null,
    gurkha_stripes: input.gurkha_stripes || null,
    buckle_colour: input.buckle_colour || null,
    message: input.message?.trim() || null,
  });
  if (error) return { ok: false, error: "Could not save your customization. Please try again." };
  revalidatePath("/admin/customizations");
  return { ok: true };
}
