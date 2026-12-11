import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, LKR } from "@/lib/format";
import { saveProduct, deleteProduct } from "@/app/actions";
import { STYLES } from "@/lib/demo-data";
import type { Collection, Product } from "@/lib/types";

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; error?: string }>;
}) {
  const sp = await searchParams;
  if (!isSupabaseConfigured()) return <p className="text-sm opacity-80">Connect Supabase first (README Step 2) to manage real products.</p>;
  const supabase = await createClient();
  const [{ data: products }, { data: collections }] = await Promise.all([
    supabase.from("products").select("*").order("name"),
    supabase.from("collections").select("*").order("sort_order"),
  ]);
  const ps = (products as Product[]) ?? [];
  const cs = (collections as Collection[]) ?? [];
  const editing = ps.find((p) => p.id === sp.edit);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        {sp.error && (
          <p className="mb-4 border border-red-800 bg-red-50 text-red-900 text-sm p-3">{sp.error}</p>
        )}
        <h2 className="serif text-2xl">Products ({ps.length})</h2>
        <div className="mt-3 bg-white border border-black/5 divide-y divide-black/5">
          {ps.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <span>
                <strong>{p.name}</strong> — {LKR(p.price_lkr)} · stock {p.stock}
                {p.stock <= 5 && <span className="text-red-700 text-xs ml-2">LOW STOCK</span>}
                {!p.is_active && <span className="text-xs ml-2 opacity-60">(hidden)</span>}
              </span>
              <span className="flex gap-2">
                <a className="btn btn-outline !py-1 !px-3" href={`/admin/products?edit=${p.id}`}>Edit</a>
                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="btn !py-1 !px-3 border-red-800 text-red-800" type="submit">Delete</button>
                </form>
              </span>
            </div>
          ))}
          {ps.length === 0 && <p className="p-4 text-sm opacity-70">No products yet. Add your first product using the form.</p>}
        </div>
      </div>

      <div className="bg-white border border-black/5 p-5 h-fit">
        <h3 className="serif text-xl">{editing ? `Edit — ${editing.name}` : "Add a product"}</h3>
        <form action={saveProduct} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={editing?.id ?? ""} />
          <div><label className="label">Name *</label><input name="name" required className="input" defaultValue={editing?.name ?? ""} /></div>
          <div><label className="label">Description</label><textarea name="description" className="input" rows={3} defaultValue={editing?.description ?? ""} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Price (LKR) *</label><input name="price_lkr" type="number" required className="input" defaultValue={editing?.price_lkr ?? ""} /></div>
            <div><label className="label">Stock *</label><input name="stock" type="number" required className="input" defaultValue={editing?.stock ?? 10} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Category</label><input name="category" className="input" defaultValue={editing?.category ?? "Shirts"} /></div>
            <div><label className="label">Style</label>
              <select name="style" className="input" defaultValue={editing?.style ?? ""}>
                <option value="">—</option>
                {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">For</label>
              <select name="gender" className="input" defaultValue={editing?.gender ?? "men"}>
                <option value="men">Men</option><option value="women">Women</option><option value="unisex">Unisex</option>
              </select></div>
            <div><label className="label">Collection</label>
              <select name="collection_id" className="input" defaultValue={editing?.collection_id ?? ""}>
                <option value="">—</option>
                {cs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
          </div>
          <div>
            <label className="label">Product photo — upload your design</label>
            <input name="image_file" type="file" accept="image/*" className="input" />
            <p className="text-xs opacity-60 mt-1">Choose a photo from your phone/computer. It uploads directly — no link needed.</p>
            {editing?.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={editing.image_url} alt={editing.name} className="mt-2 h-28 w-24 object-cover border border-black/10" />
            )}
          </div>
          <div><label className="label">…or paste an image link instead</label><input name="image_url" className="input" defaultValue={editing?.image_url ?? ""} placeholder="https://…" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Colours (comma separated)</label><input name="colours" className="input" defaultValue={editing?.colours.join(", ") ?? "Ivory"} /></div>
            <div><label className="label">Sizes (comma separated)</label><input name="sizes" className="input" defaultValue={editing?.sizes.join(", ") ?? "S, M, L, XL"} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Fabric</label><input name="fabric" className="input" defaultValue={editing?.fabric ?? ""} /></div>
            <div><label className="label">Fit</label><input name="fit" className="input" defaultValue={editing?.fit ?? ""} /></div>
          </div>
          <div><label className="label">Care instructions</label><input name="care" className="input" defaultValue={editing?.care ?? ""} /></div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_active" defaultChecked={editing ? editing.is_active : true} /> Visible in the shop
          </label>
          <button className="btn btn-dark w-full" type="submit">{editing ? "Save Changes" : "Add Product"}</button>
          {editing && <a className="btn btn-outline w-full" href="/admin/products">Cancel edit</a>}
        </form>
      </div>
    </div>
  );
}
