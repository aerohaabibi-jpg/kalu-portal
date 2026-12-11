import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/format";
import { saveCollection, deleteCollection } from "@/app/actions";
import type { Collection } from "@/lib/types";

export default async function AdminCollections({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; error?: string }>;
}) {
  const sp = await searchParams;
  if (!isSupabaseConfigured()) return <p className="text-sm opacity-80">Connect Supabase first (README Step 2) to manage collections.</p>;
  const supabase = await createClient();
  const { data } = await supabase.from("collections").select("*").order("sort_order");
  const cs = (data as Collection[]) ?? [];
  const editing = cs.find((c) => c.id === sp.edit);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <div>
        {sp.error && (
          <p className="mb-4 border border-red-800 bg-red-50 text-red-900 text-sm p-3">{sp.error}</p>
        )}
        <h2 className="serif text-2xl">Collections ({cs.length})</h2>
        <div className="mt-3 bg-white border border-black/5 divide-y divide-black/5">
          {cs.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 p-4">
              <span><strong>{c.name}</strong>{c.tagline ? ` — ${c.tagline}` : ""}</span>
              <span className="flex gap-2">
                <a className="btn btn-outline !py-1 !px-3" href={`/admin/collections?edit=${c.id}`}>Edit</a>
                <form action={deleteCollection}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className="btn !py-1 !px-3 border-red-800 text-red-800" type="submit">Delete</button>
                </form>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white border border-black/5 p-5 h-fit">
        <h3 className="serif text-xl">{editing ? `Edit — ${editing.name}` : "Add a collection"}</h3>
        <form action={saveCollection} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={editing?.id ?? ""} />
          <div><label className="label">Name *</label><input name="name" required className="input" defaultValue={editing?.name ?? ""} /></div>
          <div><label className="label">Tagline</label><input name="tagline" className="input" defaultValue={editing?.tagline ?? ""} /></div>
          <div><label className="label">Description</label><textarea name="description" className="input" rows={3} defaultValue={editing?.description ?? ""} /></div>
          <div><label className="label">Image URL</label><input name="image_url" className="input" defaultValue={editing?.image_url ?? ""} placeholder="https://…" /></div>
          <button className="btn btn-dark w-full" type="submit">{editing ? "Save Changes" : "Add Collection"}</button>
          {editing && <a className="btn btn-outline w-full" href="/admin/collections">Cancel edit</a>}
        </form>
      </div>
    </div>
  );
}
