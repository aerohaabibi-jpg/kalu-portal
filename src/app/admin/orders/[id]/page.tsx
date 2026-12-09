import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, LKR } from "@/lib/format";
import { updateOrderStatus } from "@/app/actions";
import type { Order, OrderItem } from "@/lib/types";

const STATUSES = ["pending", "confirmed", "dispatched", "delivered", "cancelled"] as const;

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured()) return <p className="text-sm opacity-80">Connect Supabase first (README Step 2).</p>;
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!data) notFound();
  const o = data as Order;
  const { data: items } = await supabase.from("order_items").select("*").eq("order_id", id);
  const lines = (items as OrderItem[]) ?? [];

  return (
    <div className="max-w-3xl">
      <Link href="/admin/orders" className="text-sm underline">← All orders</Link>
      <h2 className="serif text-3xl mt-3">Order {o.order_code}</h2>
      <p className="text-sm opacity-70">{new Date(o.created_at).toLocaleString("en-LK")}</p>

      <div className="grid gap-5 md:grid-cols-2 mt-6">
        <div className="bg-white border border-black/5 p-5">
          <p className="uppercase tracking-widest text-xs text-emerald-deep">Customer — send the product here</p>
          <p className="mt-3"><strong>{o.customer_name}</strong></p>
          <p>Phone: <a className="underline" href={`tel:${o.phone}`}>{o.phone}</a></p>
          {o.email && <p>Email: {o.email}</p>}
          <p className="mt-2">{o.address_line}<br />{o.city}{o.district ? `, ${o.district}` : ""}</p>
          {o.notes && <p className="mt-2 text-sm">Notes: {o.notes}</p>}
        </div>
        <div className="bg-white border border-black/5 p-5">
          <p className="uppercase tracking-widest text-xs text-emerald-deep">Payment &amp; totals</p>
          <p className="mt-3">{o.payment_method === "cod" ? "Cash on Delivery" : "Bank Transfer"}</p>
          <p className="text-sm mt-2">Subtotal {LKR(o.subtotal_lkr)} · Delivery {LKR(o.delivery_fee_lkr)}</p>
          <p className="font-semibold mt-1">Total {LKR(o.total_lkr)}</p>
          <form action={updateOrderStatus} className="mt-4 flex gap-2 items-end">
            <input type="hidden" name="id" value={o.id} />
            <div className="flex-1">
              <label className="label">Order status</label>
              <select name="status" className="input" defaultValue={o.status}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <button className="btn btn-dark" type="submit">Update</button>
          </form>
          <p className="text-xs opacity-60 mt-2">Flow: pending → confirmed → dispatched → delivered.</p>
        </div>
      </div>

      <div className="bg-white border border-black/5 mt-5 divide-y divide-black/5">
        {lines.map((l) => (
          <p key={l.id} className="flex justify-between p-4 text-sm">
            <span>{l.product_name} — {l.colour ?? ""} · size {l.size ?? ""} × {l.quantity}</span>
            <span>{LKR(l.unit_price_lkr * l.quantity)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
