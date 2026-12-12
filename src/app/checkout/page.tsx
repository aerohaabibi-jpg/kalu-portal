"use client";
import ColourDot from "@/components/ColourDot";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { LKR } from "@/lib/format";
import { placeOrder } from "@/app/actions";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const [deliveryFee, setDeliveryFee] = useState(450);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [form, setForm] = useState({
    customer_name: "", phone: "", email: "", address_line: "", city: "", district: "", notes: "",
    payment_method: "cod" as "cod" | "bank_transfer",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => { if (typeof d.delivery_fee_lkr === "number") setDeliveryFee(d.delivery_fee_lkr); })
      .catch(() => {});
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await placeOrder({ ...form, items });
    setBusy(false);
    if (res.ok) { setOrderCode(res.orderCode); clear(); }
    else setError(res.error);
  }

  if (orderCode) {
    return (
      <div className="py-16 text-center">
        <h1 className="serif text-4xl">Thank you — order placed</h1>
        <p className="mt-4">Your order code is <strong className="text-emerald-deep text-xl">{orderCode}</strong></p>
        <p className="mt-2 opacity-80 max-w-md mx-auto text-sm">
          Keep this code safe. The KALU team will contact you on your phone to confirm.
          {form.payment_method === "cod"
            ? " You pay in cash when your order is delivered."
            : " You will be given the shop's bank details to transfer the payment — no card details are ever collected on this website."}
        </p>
        <p className="mt-4 text-sm">Track it any time on the <Link className="underline" href="/track">Track Order</Link> page using your code and phone number.</p>
        <Link href="/shop" className="btn btn-dark mt-6">Continue Shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="serif text-4xl">Checkout</h1>
        <p className="mt-4 opacity-80">Your bag is empty.</p>
        <Link href="/shop" className="btn btn-dark mt-4">Go to Shop</Link>
      </div>
    );
  }

  return (
    <div className="py-10">
      <h1 className="serif text-4xl">Checkout</h1>
      <form onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4 bg-white border border-black/5 p-6">
          <div><label className="label">Full name *</label><input required className="input" value={form.customer_name} onChange={set("customer_name")} /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Phone (Sri Lanka) *</label><input required className="input" placeholder="077 123 4567" value={form.phone} onChange={set("phone")} /></div>
            <div><label className="label">Email (optional)</label><input type="email" className="input" value={form.email} onChange={set("email")} /></div>
          </div>
          <div><label className="label">Delivery address *</label><input required className="input" placeholder="House number, street" value={form.address_line} onChange={set("address_line")} /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">City *</label><input required className="input" placeholder="Colombo" value={form.city} onChange={set("city")} /></div>
            <div><label className="label">District</label><input className="input" placeholder="Colombo" value={form.district} onChange={set("district")} /></div>
          </div>
          <div><label className="label">Notes for delivery</label><textarea className="input" rows={2} value={form.notes} onChange={set("notes")} /></div>
          <div>
            <label className="label">Payment method</label>
            <select className="input" value={form.payment_method} onChange={set("payment_method")}>
              <option value="cod">Cash on Delivery — pay when it arrives</option>
              <option value="bank_transfer">Bank Transfer — details shared after you order</option>
            </select>
            <p className="text-xs opacity-60 mt-1">This website never asks for card numbers.</p>
          </div>
          {error && <p className="text-red-700 text-sm bg-red-50 border border-red-200 p-3">{error}</p>}
          <button disabled={busy} className="btn btn-dark w-full disabled:opacity-50" type="submit">
            {busy ? "Placing order…" : "Place Order"}
          </button>
        </div>
        <aside className="bg-white border border-black/5 p-5 h-fit">
          <p className="uppercase tracking-widest text-xs text-emerald-deep">Order summary</p>
          <div className="mt-3 space-y-2 text-sm">
            {items.map((i) => (
              <p key={`${i.productId}-${i.size}-${i.colour}`} className="flex justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">{i.name} (<ColourDot name={i.colour} />{i.colour}, {i.size}) × {i.quantity}</span><span>{LKR(i.price * i.quantity)}</span>
              </p>
            ))}
          </div>
          <div className="border-t border-charcoal/10 mt-4 pt-3 space-y-1 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{LKR(subtotal)}</span></p>
            <p className="flex justify-between"><span>Delivery</span><span>{LKR(deliveryFee)}</span></p>
            <p className="flex justify-between text-base font-semibold"><span>Total</span><span>{LKR(subtotal + deliveryFee)}</span></p>
          </div>
        </aside>
      </form>
    </div>
  );
}
