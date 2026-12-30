"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function Header() {
  const { count } = useCart();
  return (
    <header className="glass-header text-ivory sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="serif text-3xl tracking-[0.25em] font-bold">
          KALU
        </Link>
        <nav className="hidden md:flex gap-6 text-xs uppercase tracking-widest">
          <Link href="/shop">Shop All</Link>
          <Link href="/shop?gender=men">Men</Link>
          <Link href="/shop?gender=women">Women</Link>
          <Link href="/shop#collections">Collections</Link>
          <Link href="/about">About</Link>
          <Link href="/track">Track Order</Link>
        </nav>
        <Link href="/cart" className="glass text-xs uppercase tracking-widest border-gold px-3 py-2 rounded-full">
          Bag ({count})
        </Link>
      </div>
      <div className="bg-emerald-deep/70 backdrop-blur-md text-center text-[11px] uppercase tracking-[0.2em] py-1.5 px-2">
        Own Your Shade — Anyone Can Style
      </div>
    </header>
  );
}
