import Link from "next/link";
import { LKR } from "@/lib/format";
import type { Product } from "@/lib/types";
import ColourDot from "@/components/ColourDot";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/product/${p.id}`} className="group block glass-card rounded-2xl overflow-hidden card-lift">
      <div className="aspect-[3/4] bg-emerald-deep/10 overflow-hidden">
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
        ) : (
          <div className="h-full w-full flex items-center justify-center serif text-4xl text-emerald-deep/40">K</div>
        )}
      </div>
      <div className="p-4">
        <p className="text-[11px] uppercase tracking-widest text-emerald-deep">{p.style || p.category}</p>
        <h3 className="serif text-lg leading-snug mt-1">{p.name}</h3>
        <p className="mt-1 font-medium">{LKR(p.price_lkr)}</p>
        <p className="text-xs mt-1 opacity-80 flex flex-wrap items-center gap-x-2 gap-y-1">
          {p.colours.map((c) => (<span key={c} className="inline-flex items-center gap-1"><ColourDot name={c} />{c}</span>))}
          <span>— sizes {p.sizes.join(", ")}</span>
        </p>
        {p.stock <= 5 && p.stock > 0 && <p className="text-xs mt-1 text-red-700">Only {p.stock} left</p>}
        {p.stock === 0 && <p className="text-xs mt-1 text-red-700">Out of stock</p>}
        {p.is_demo && <p className="text-[11px] mt-1 uppercase tracking-wider opacity-50">Demo product</p>}
      </div>
    </Link>
  );
}
