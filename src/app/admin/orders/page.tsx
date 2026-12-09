import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, LKR } from "@/lib/format";
import type { Order } from "@/lib/types";

export default async function AdminOrders() {
  if (!isSupabaseConfigured()) return <p className="text-sm opacity-80">Connect Supabase first (README Step 2) to see orders.</p>;
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  const os = (data as Order[]) ?? [];
  return (
    <div>
      <h2 className="serif text-2xl">Orders ({os.length})</h2>
      <div className="mt-3 bg-white border border-black/5 divide-y divide-black/5">
        {os.map((o) => (
          <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex flex-wrap justify-between gap-2 p-4 hover:bg-ivory">
            <span>
              <strong>{o.order_code}</strong> — {o.customer_name} · {o.phone}
              <span className="block text-xs opacity-70">{o.address_line}, {o.city} · {new Date(o.created_at).toLocaleString("en-LK")}</span>
            </span>
            <span className="capitalize">{o.status} · {o.payment_method === "cod" ? "COD" : "Bank transfer"} · {LKR(o.total_lkr)}</span>
          </Link>
        ))}
        {os.length === 0 && <p className="p-4 text-sm opacity-70">No orders yet.</p>}
      </div>
    </div>
  );
}
