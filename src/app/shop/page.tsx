import { getCollections, getProducts } from "@/lib/data";
import { STYLES } from "@/lib/demo-data";
import ProductCard from "@/components/ProductCard";
import ColourDot from "@/components/ColourDot";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string; style?: string; collection?: string; category?: string; size?: string; colour?: string; max?: string }>;
}) {
  const sp = await searchParams;
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  const categories = [...new Set(products.map((p) => p.category))];
  const colours = [...new Set(products.flatMap((p) => p.colours))];
  const sizes = [...new Set(products.flatMap((p) => p.sizes))];
  const col = collections.find((c) => c.slug === sp.collection);

  const filtered = products.filter((p) => {
    if (sp.q && !`${p.name} ${p.category} ${p.style ?? ""}`.toLowerCase().includes(sp.q.toLowerCase())) return false;
    if (sp.gender && p.gender !== sp.gender && p.gender !== "unisex") return false;
    if (sp.style && p.style !== sp.style) return false;
    if (col && p.collection_id !== col.id) return false;
    if (sp.category && p.category !== sp.category) return false;
    if (sp.size && !p.sizes.includes(sp.size)) return false;
    if (sp.colour && !p.colours.includes(sp.colour)) return false;
    if (sp.max && p.price_lkr > parseInt(sp.max, 10)) return false;
    return true;
  });

  const sel = "input !w-auto";
  return (
    <div className="py-10">
      <h1 className="serif text-4xl">{col ? col.name : sp.gender === "men" ? "Men" : sp.gender === "women" ? "Women" : "Shop All"}</h1>
      {col?.tagline && <p className="mt-1 opacity-80">{col.tagline}</p>}

      <form className="mt-6 flex flex-wrap gap-3 items-end bg-white border border-black/5 p-4" method="get">
        <div><label className="label">Search</label><input name="q" defaultValue={sp.q ?? ""} className={sel} placeholder="Linen, gurkha…" /></div>
        <div><label className="label">Style</label>
          <select name="style" defaultValue={sp.style ?? ""} className={sel}><option value="">All styles</option>{STYLES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
        <div><label className="label">Category</label>
          <select name="category" defaultValue={sp.category ?? ""} className={sel}><option value="">All</option>{categories.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label className="label">Size</label>
          <select name="size" defaultValue={sp.size ?? ""} className={sel}><option value="">All</option>{sizes.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label className="label">Colour</label>
          <div className="flex flex-wrap gap-1.5 max-w-md">
            <label className="inline-flex items-center gap-1.5 border border-black/15 px-2 py-1 text-xs cursor-pointer"><input type="radio" name="colour" value="" defaultChecked={!sp.colour} />All</label>
            {colours.map((s) => (
              <label key={s} className="inline-flex items-center gap-1.5 border border-black/15 px-2 py-1 text-xs cursor-pointer">
                <input type="radio" name="colour" value={s} defaultChecked={sp.colour === s} /><ColourDot name={s} />{s}
              </label>
            ))}
          </div></div>
        <div><label className="label">Max price (LKR)</label><input name="max" type="number" defaultValue={sp.max ?? ""} className={sel} placeholder="15000" /></div>
        {sp.gender && <input type="hidden" name="gender" value={sp.gender} />}
        {sp.collection && <input type="hidden" name="collection" value={sp.collection} />}
        <button className="btn btn-dark" type="submit">Filter</button>
        <a href="/shop" className="btn btn-outline">Clear</a>
      </form>

      <p className="mt-6 text-sm opacity-70">{filtered.length} piece{filtered.length === 1 ? "" : "s"}</p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {filtered.length === 0 && <p className="mt-10 text-center opacity-70">No pieces match those filters yet. Try clearing a filter.</p>}
    </div>
  );
}
