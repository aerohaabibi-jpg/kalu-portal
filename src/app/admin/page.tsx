import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, LKR } from "@/lib/format";
import type { Order, Product } from "@/lib/types";

export default async function AdminDashboard() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="bg-white border border-black/5 p-6">
        <h2 className="serif text-2xl">Setup not finished yet</h2>
        <p className="mt-2 text-sm opacity-80">
          Add your Supabase keys (see README Step 2), run the database setup, then this page will show your real
          orders, revenue and low-stock alerts.
        </p>
      </div>
    );
  }
  const supabase = await createClient();
  const [{ data: orders }, { data: products }, { count: subscribers }] = await Promise.all([
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("products").select("*"),
    supabase.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
  ]);
  const os = (orders as Order[]) ?? [];
  const ps = (products as Product[]) ?? [];
  const revenue = os.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total_lkr, 0);
  const waiting = os.filter((o) => o.status === "pending" || o.status === "confirmed");
  const lowStock = ps.filter((p) => p.stock <= 5);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total orders", String(os.length)],
          ["Revenue (non-cancelled)", LKR(revenue)],
          ["Orders waiting", String(waiting.length)],
          ["Newsletter subscribers", String(subscribers ?? 0)],
        ].map(([k, v]) => (
          <div key={k} className="bg-white border border-black/5 p-5">
            <p className="text-xs uppercase tracking-widest opacity-60">{k}</p>
            <p className="serif text-3xl mt-1">{v}</p>
          </div>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div className="mt-6 bg-gold/20 border border-gold p-4">
          <p className="font-semibold text-sm uppercase tracking-wider">Low stock alerts</p>
          <ul className="mt-2 text-sm space-y-1">
            {lowStock.map((p) => (
              <li key={p.id}>{p.name} — {p.stock} left <Link className="underline" href="/admin/products">restock</Link></li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="serif text-2xl mt-8">Latest orders</h2>
      <div className="mt-3 bg-white border border-black/5 divide-y divide-black/5">
        {os.slice(0, 10).map((o) => (
          <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex flex-wrap justify-between gap-2 p-4 hover:bg-ivory">
            <span><strong>{o.order_code}</strong> — {o.customer_name} ({o.phone})</span>
            <span className="capitalize">{o.status} · {LKR(o.total_lkr)}</span>
          </Link>
        ))}
        {os.length === 0 && <p className="p-4 text-sm opacity-70">No orders yet. When a customer checks out, their order appears here with their delivery details.</p>}
      </div>
    </div>
  );
}
