"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { submitCustomization } from "@/app/actions";
import { LKR } from "@/lib/format";
import type { Product } from "@/lib/types";

const COLLARS = [
  { name: "Camp Collar", desc: "Open, relaxed — our signature", img: "/designs/detail-shirt-collar.webp" },
  { name: "National Collar", desc: "Sri Lankan national style" },
  { name: "Chinese Collar", desc: "Mandarin stand collar" },
  { name: "Normal Collar", desc: "Classic shirt collar" },
];
const BUTTONS = [
  { name: "Mother of Pearl", colour: "#f2ede3" },
  { name: "Coconut Shell", colour: "#6b4a2f" },
  { name: "Matte Black", colour: "#1a1a1a" },
  { name: "Gold Metal", colour: "#c6a36b" },
  { name: "Horn Brown", colour: "#8a6742" },
  { name: "Emerald", colour: "#123d32" },
];
const BUCKLES = [
  { name: "Gold", colour: "#c6a36b" },
  { name: "Silver", colour: "#c0c4c8" },
  { name: "Matte Black", colour: "#1a1a1a" },
  { name: "Bronze", colour: "#a9713f" },
];

function OptionGrid({
  title, options, value, onChange, swatch,
}: {
  title: string;
  options: { name: string; desc?: string; colour?: string; img?: string }[];
  value: string;
  onChange: (v: string) => void;
  swatch?: boolean;
}) {
  return (
    <div className="mt-8">
      <h3 className="serif text-xl">{title}</h3>
      <div className="gold-line !mx-0" />
      <div className="mt-4 flex flex-wrap gap-3">
        {options.map((o) => (
          <button
            key={o.name}
            type="button"
            onClick={() => onChange(value === o.name ? "" : o.name)}
            className={`border px-4 py-3 text-left transition card-lift ${value === o.name ? "border-gold bg-emerald-deep text-ivory" : "border-charcoal/30 bg-white"}`}
          >
            {swatch && o.colour && (
              <span className="mb-2 block h-8 w-8 rounded-full border border-black/20" style={{ background: `radial-gradient(circle at 35% 30%, #ffffff88, ${o.colour} 60%)` }} />
            )}
            <span className="block text-sm font-medium">{o.name}</span>
            {o.desc && <span className="block text-xs opacity-75">{o.desc}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function CustomizeForm({ products, focus }: { products: Product[]; focus?: string }) {
  const [selected, setSelected] = useState<string>("");
  const [fromBag, setFromBag] = useState<string>("");
  const [collar, setCollar] = useState(focus === "collar" ? "Camp Collar" : "");
  const [button, setButton] = useState("");
  const [buckle, setBuckle] = useState("");
  const [stripes, setStripes] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("kalu-cart");
      if (raw) {
        const items = JSON.parse(raw);
        if (items?.length) {
          setFromBag(items[0].name);
          setSelected(items[0].name);
        }
      }
    } catch {}
  }, []);

  const [showAll, setShowAll] = useState(false);
  const suggestions = showAll ? products : products.slice(0, 4);

  async function confirm() {
    setState("sending");
    const res = await submitCustomization({
      customer_name: name,
      phone,
      product_name: selected,
      collar_type: collar,
      button_style: button,
      button_colour: button,
      gurkha_stripes: stripes,
      buckle_colour: buckle,
      message,
    });
    if (res.ok) setState("done");
    else {
      setError(res.error);
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-gold">Customization Received</p>
        <h1 className="serif mt-3 text-4xl">Your shade, your details.</h1>
        <div className="gold-line" />
        <p className="mt-4 opacity-90">Thank you, {name}. We saved your choices{selected ? ` for ${selected}` : ""} and will contact you on {phone} to confirm before we make it.</p>
        <Link href="/shop" className="btn btn-gold mt-8">Continue Shopping</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl py-12">
      <p className="text-center text-xs uppercase tracking-[0.35em] text-gold">KALU Custom</p>
      <h1 className="serif mt-3 text-center text-4xl md:text-5xl">Make It Yours</h1>
      <div className="gold-line" />
      <p className="mx-auto mt-4 max-w-xl text-center text-sm opacity-90">
        Choose your collar, buttons, gurkha stripes and buckle colour. Confirm, and we will see it on our side and contact you.
      </p>

      {fromBag ? (
        <div className="mt-10 border border-gold/60 bg-emerald-deep px-5 py-4 text-center text-ivory">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Your Selected Item</p>
          <p className="serif mt-1 text-2xl">{fromBag}</p>
          <p className="text-xs opacity-80">From your bag — customizing this piece. Pick another below if you prefer.</p>
        </div>
      ) : (
        <p className="mt-10 text-center text-sm opacity-85">No item selected yet — choose a suggestion:</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {suggestions.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected(p.name)}
            className={`border text-left card-lift ${selected === p.name ? "border-gold" : "border-black/10"}`}
          >
            {p.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt={p.name} className="aspect-[3/4] w-full object-cover" />
            )}
            <span className="block bg-white px-3 py-2">
              <span className="block text-sm font-medium">{p.name}</span>
              <span className="block text-xs opacity-75">{LKR(p.price_lkr)}</span>
            </span>
          </button>
        ))}
      </div>

      {products.length > 4 && (
        <div className="mt-5 text-center">
          <button type="button" onClick={() => setShowAll(!showAll)} className="btn btn-outline">
            {showAll ? "Show Fewer" : `Show All Pieces (${products.length})`}
          </button>
        </div>
      )}

      <OptionGrid title="Collar Type" options={COLLARS} value={collar} onChange={setCollar} />
      <OptionGrid title="Button Style & Colour" options={BUTTONS} value={button} onChange={setButton} swatch />
      <OptionGrid title="Gurkha Pants — Stripes" options={[{ name: "One Stripe" }, { name: "Two Stripes" }, { name: "No Stripe" }]} value={stripes} onChange={setStripes} />
      <OptionGrid title="Buckle Colour" options={BUCKLES} value={buckle} onChange={setBuckle} swatch />

      <div className="mt-10">
        <label className="label" htmlFor="msg">Your Message — button colour, design, anything</label>
        <textarea id="msg" className="input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Example: Change buttons to gold, collar a little smaller…" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="nm">Your Name</label>
          <input id="nm" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="ph">Phone (WhatsApp)</label>
          <input id="ph" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="077 123 4567" />
        </div>
      </div>

      {state === "error" && <p className="mt-4 border border-red-400/60 bg-red-950/40 px-4 py-3 text-sm">{error}</p>}
      <div className="mt-8 text-center">
        <button type="button" onClick={confirm} disabled={state === "sending"} className="btn btn-gold">
          {state === "sending" ? "Confirming…" : "Confirm My Customization"}
        </button>
      </div>
    </div>
  );
}
