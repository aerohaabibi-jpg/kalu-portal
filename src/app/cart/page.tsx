"use client";
import ColourDot from "@/components/ColourDot";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { LKR } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, setQty, remove } = useCart();
  return (
    <div className="py-10">
      <h1 className="serif text-4xl">Your Bag</h1>
      {items.length === 0 ? (
        <div className="mt-8 text-center">
          <p className="opacity-80">Your bag is empty.</p>
          <Link href="/shop" className="btn btn-dark mt-4">Continue Shopping</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {items.map((i) => (
              <div key={`${i.productId}-${i.size}-${i.colour}`} className="flex gap-4 bg-white border border-black/5 p-4 items-center">
                {i.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.image} alt={i.name} className="w-20 h-24 object-cover" />
                )}
                <div className="flex-1">
                  <p className="serif text-lg">{i.name}</p>
                  <p className="text-sm opacity-80 inline-flex items-center gap-1.5"><ColourDot name={i.colour} />{i.colour} · Size {i.size}</p>
                  <p className="mt-1">{LKR(i.price * i.quantity)}</p>
                </div>
                <input type="number" min={0} value={i.quantity} onChange={(e) => setQty(i.productId, i.size, i.colour, parseInt(e.target.value || "0", 10))} className="input !w-20" aria-label="Quantity" />
                <button onClick={() => remove(i.productId, i.size, i.colour)} className="text-sm underline">Remove</button>
              </div>
            ))}
          </div>
          <aside className="bg-white border border-black/5 p-5 h-fit">
            <p className="flex justify-between"><span>Subtotal</span><strong>{LKR(subtotal)}</strong></p>
            <p className="text-sm opacity-70 mt-2">Delivery fee is calculated at checkout.</p>
            <Link href="/checkout" className="btn btn-dark w-full mt-5">Proceed to Checkout</Link>
            <Link href="/shop" className="btn btn-outline w-full mt-3">Continue Shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
