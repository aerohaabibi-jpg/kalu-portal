"use client";
import { useState } from "react";
import { trackOrder } from "@/app/actions";
import { LKR } from "@/lib/format";

type Found = { order_code: string; status: string; total_lkr: number; created_at: string; payment_method: string };

export default function TrackPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Found | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(""); setResult(null);
    const data = await trackOrder(code, phone);
    setBusy(false);
    if (data) setResult(data as Found);
    else setMsg("No order found with that code and phone number. Check both and try again.");
  }

  return (
    <div className="py-12 max-w-xl mx-auto">
      <h1 className="serif text-4xl text-center">Track Your Order</h1>
      <p className="text-center mt-2 opacity-80 text-sm">Enter the order code from your confirmation and the phone number you ordered with.</p>
      <form onSubmit={submit} className="mt-8 bg-white border border-black/5 p-6 space-y-4">
        <div><label className="label">Order code</label><input required className="input" placeholder="KALU-XXXX00" value={code} onChange={(e) => setCode(e.target.value)} /></div>
        <div><label className="label">Phone number</label><input required className="input" placeholder="077 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button className="btn btn-dark w-full" disabled={busy}>{busy ? "Checking…" : "Check Status"}</button>
      </form>
      {msg && <p className="mt-4 text-sm text-red-700 text-center">{msg}</p>}
      {result && (
        <div className="mt-6 bg-emerald-deep text-ivory p-6 text-center">
          <p className="serif text-2xl capitalize">{result.status}</p>
          <p className="text-sm mt-2 opacity-90">
            Order {result.order_code} · Total {LKR(result.total_lkr)} ·{" "}
            {result.payment_method === "cod" ? "Cash on Delivery" : "Bank Transfer"} ·{" "}
            Placed {new Date(result.created_at).toLocaleDateString("en-LK")}
          </p>
          <p className="text-xs mt-3 opacity-75">Pending → Confirmed → Dispatched → Delivered</p>
        </div>
      )}
    </div>
  );
}
