"use client";
import { useState } from "react";
import { trackOrder, updateDeliveryLocation } from "@/app/actions";
import { LKR } from "@/lib/format";

type Found = { order_code: string; status: string; total_lkr: number; created_at: string; payment_method: string };

export default function TrackPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Found | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [loc, setLoc] = useState({ address_line: "", city: "", district: "", notes: "" });
  const [locMsg, setLocMsg] = useState("");
  const [locBusy, setLocBusy] = useState(false);

  async function updateLocation(e: React.FormEvent) {
    e.preventDefault();
    setLocBusy(true); setLocMsg("");
    const r = await updateDeliveryLocation({ orderCode: code, phone, ...loc });
    setLocBusy(false);
    setLocMsg(r.ok ? "✅ Delivery location updated. We will deliver to your new address." : (r.error ?? "Could not update."));
  }
  function useMyLocation() {
    if (!navigator.geolocation) { setLocMsg("Location is not available on this device — type the address instead."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const link = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
        setLoc((l) => ({ ...l, notes: (l.notes ? l.notes + " " : "") + "My location: " + link }));
        setLocMsg("📍 Location added to delivery notes. Now enter address + city and tap Update.");
      },
      () => setLocMsg("Location permission was not given — type the address instead.")
    );
  }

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
      {result && (result.status === "pending" || result.status === "confirmed") && (
        <form onSubmit={updateLocation} className="mt-6 bg-white border border-black/5 p-6 space-y-4">
          <h2 className="serif text-2xl">Update Delivery Location</h2>
          <p className="text-sm opacity-80">Moved or typed the wrong address? Update it here before your order is dispatched.</p>
          <div><label className="label">New delivery address *</label><input required className="input" placeholder="House number, street" value={loc.address_line} onChange={(e) => setLoc({ ...loc, address_line: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">City *</label><input required className="input" placeholder="Colombo" value={loc.city} onChange={(e) => setLoc({ ...loc, city: e.target.value })} /></div>
            <div><label className="label">District</label><input className="input" placeholder="Western" value={loc.district} onChange={(e) => setLoc({ ...loc, district: e.target.value })} /></div>
          </div>
          <div><label className="label">Notes for delivery</label><textarea className="input" rows={2} value={loc.notes} onChange={(e) => setLoc({ ...loc, notes: e.target.value })} /></div>
          <button type="button" className="btn btn-outline w-full" onClick={useMyLocation}>📍 Use My Current Location</button>
          <button className="btn btn-dark w-full" disabled={locBusy}>{locBusy ? "Updating…" : "Update Delivery Location"}</button>
          {locMsg && <p className="text-sm text-center">{locMsg}</p>}
        </form>
      )}
      {result && result.status !== "pending" && result.status !== "confirmed" && (
        <p className="mt-4 text-sm text-center opacity-80">Your order is {result.status}, so the delivery location can no longer be changed online. Contact the shop and we will help.</p>
      )}
    </div>
  );
}
