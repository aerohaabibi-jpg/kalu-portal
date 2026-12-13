import Link from "next/link";
import { subscribeNewsletter } from "@/app/actions";

export default function Footer() {
  return (
    <footer className="relative z-10 bg-charcoal text-ivory mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <p className="serif text-2xl tracking-[0.25em]">KALU</p>
          <p className="mt-3 text-sm opacity-80">
            OWN YOUR SHADE. Born in Sri Lanka. Made for the world. Anyone Can Style.
          </p>
        </div>
        <div className="text-sm space-y-2">
          <p className="uppercase tracking-widest text-gold text-xs">Shop</p>
          <Link className="block" href="/shop">Shop All</Link>
          <Link className="block" href="/shop?gender=men">Men</Link>
          <Link className="block" href="/shop?gender=women">Women</Link>
          <Link className="block" href="/track">Track your order</Link>
          <Link className="block" href="/admin">Owner login</Link>
        </div>
        <div>
          <p className="uppercase tracking-widest text-gold text-xs">Enter the world of KALU</p>
          <p className="text-sm mt-2 opacity-80">Collection releases, fashion updates and exclusive announcements.</p>
          <form action={subscribeNewsletter} className="mt-3 flex gap-2">
            <input name="email" type="email" required placeholder="Your email" className="input text-charcoal" />
            <button className="btn btn-gold" type="submit">Join</button>
          </form>
          <p className="text-xs mt-4 opacity-60">
            Delivery across Sri Lanka. Payment: Cash on Delivery or Bank Transfer. Prices in LKR.
          </p>
        </div>
      </div>
    </footer>
  );
}
