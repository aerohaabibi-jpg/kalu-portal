import { createClient } from "@/lib/supabase/server";

export default async function AdminCustomizations() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customizations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  return (
    <div>
      <h1 className="serif text-3xl">Customizations ({data?.length ?? 0})</h1>
      <p className="mt-1 text-sm opacity-80">Customer choices from The Details / Customize page.</p>
      {error && (
        <p className="mt-4 border border-red-400/60 bg-red-950/40 px-4 py-3 text-sm">
          Customizations table not ready yet — run supabase/customizations.sql once in Supabase SQL Editor.
        </p>
      )}
      <div className="mt-6 space-y-3">
        {(data ?? []).map((c: any) => (
          <div key={c.id} className="border border-black/10 bg-white p-4">
            <p className="font-medium">{c.customer_name} · {c.phone} <span className="text-xs uppercase tracking-wider text-gold">{c.status}</span></p>
            <p className="mt-1 text-sm opacity-90">
              {[c.product_name, c.collar_type && `Collar: ${c.collar_type}`, c.button_style && `Buttons: ${c.button_style}`, c.gurkha_stripes && `Stripes: ${c.gurkha_stripes}`, c.buckle_colour && `Buckle: ${c.buckle_colour}`].filter(Boolean).join(" · ")}
            </p>
            {c.message && <p className="mt-1 text-sm italic opacity-85">“{c.message}”</p>}
            <p className="mt-1 text-xs opacity-60">{new Date(c.created_at).toLocaleString("en-GB", { timeZone: "Asia/Colombo" })}</p>
          </div>
        ))}
        {!error && !data?.length && <p className="opacity-75">No customizations yet.</p>}
      </div>
    </div>
  );
}
