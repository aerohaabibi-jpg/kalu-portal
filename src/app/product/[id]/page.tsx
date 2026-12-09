import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/data";
import { LKR } from "@/lib/format";
import AddToBag from "@/components/AddToBag";
import ProductCard from "@/components/ProductCard";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) notFound();
  const all = await getProducts();
  const related = all.filter((x) => x.id !== p.id && (x.style === p.style || x.category === p.category)).slice(0, 4);
  return (
    <div className="py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="bg-emerald-deep/10 aspect-[3/4]">
          {p.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full flex items-center justify-center serif text-6xl text-emerald-deep/40">K</div>
          )}
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-emerald-deep">{p.style || p.category} · {p.gender}</p>
          <h1 className="serif text-4xl mt-2">{p.name}</h1>
          <p className="text-2xl mt-3">{LKR(p.price_lkr)}</p>
          {p.is_demo && <p className="text-xs uppercase tracking-wider opacity-50 mt-1">Demo product</p>}
          <p className="mt-4 opacity-90">{p.description}</p>
          <AddToBag p={p} />
          <div className="mt-8 space-y-2 text-sm border-t border-charcoal/10 pt-5">
            {p.fabric && <p><strong>Fabric:</strong> {p.fabric}</p>}
            {p.fit && <p><strong>Fit:</strong> {p.fit}</p>}
            {p.care && <p><strong>Care:</strong> {p.care}</p>}
            <p><strong>Availability:</strong> {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</p>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="serif text-3xl">You may also like</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
