"use client";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { LKR } from "@/lib/format";
import type { Product } from "@/lib/types";
import ColourDot from "@/components/ColourDot";

export default function AddToBag({ p }: { p: Product }) {
  const { add } = useCart();
  const [size, setSize] = useState(p.sizes[Math.min(1, p.sizes.length - 1)] ?? p.sizes[0] ?? "");
  const [colour, setColour] = useState(p.colours[0] ?? "");
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  return (
    <div className="mt-6 space-y-4">
      <div>
        <label className="label inline-flex items-center gap-1.5">Colour — <ColourDot name={colour} size={16} />{colour}</label>
        <div className="flex gap-2 flex-wrap">
          {p.colours.map((c) => (
            <button key={c} onClick={() => setColour(c)} className={`btn !py-2 !px-3 inline-flex items-center gap-2 ${colour === c ? "btn-dark" : "btn-outline"}`}><ColourDot name={c} size={16} />{c}</button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Size — {size}</label>
        <div className="flex gap-2 flex-wrap">
          {p.sizes.map((s) => (
            <button key={s} onClick={() => setSize(s)} className={`btn !py-2 !px-3 ${size === s ? "btn-dark" : "btn-outline"}`}>{s}</button>
          ))}
        </div>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer underline">Size guide</summary>
          <p className="mt-1 opacity-80">S — chest 36&quot; / waist 30&quot; · M — 38&quot; / 32&quot; · L — 40&quot; / 34&quot; · XL — 42&quot; / 36&quot;. Between sizes? For linen and baggy fits, size up for the intended drape.</p>
        </details>
      </div>
      <div className="flex items-center gap-3">
        <label className="label !mb-0">Qty</label>
        <input type="number" min={1} max={Math.max(1, p.stock)} value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value || "1", 10)))} className="input !w-20" />
      </div>
      <button
        disabled={p.stock === 0}
        className="btn btn-dark w-full disabled:opacity-40"
        onClick={() => {
          add({ productId: p.id, name: p.name, price: p.price_lkr, image: p.image_url, size, colour, quantity: qty });
          setDone(true);
        }}
      >
        {p.stock === 0 ? "Out of stock" : `Add to Bag — ${LKR(p.price_lkr * qty)}`}
      </button>
      {done && <p className="text-sm text-emerald-deep">Added to your bag. <a className="underline" href="/cart">View bag</a></p>}
    </div>
  );
}
