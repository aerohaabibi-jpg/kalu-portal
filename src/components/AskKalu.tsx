"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Card = {
  id: string;
  name: string;
  price_lkr: number;
  image_url: string | null;
  stock: number;
};
type Msg = { role: "user" | "assistant"; content: string; products?: Card[] };

const STARTERS = [
  "What colours suit dark brown skin?",
  "I need a linen shirt for a wedding",
  "Show me gurkha pants",
  "Office outfit under LKR 15,000",
];

/** KALU AI chat widget — Phase 1. Talks to /api/kalu-ai (server-side keys). */
export default function AskKalu() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Welcome to KALU. I am your personal stylist — ask me about colours for your skin tone, fabrics for our climate, fits, or outfits for any occasion. Anyone can Style.",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/kalu-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages([
        ...next,
        {
          role: "assistant",
          content: data.reply ?? "Tell me a little more about what you need.",
          products: data.products ?? [],
        },
      ]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "I could not connect just now. Please try again in a moment — or browse the shop and I will help you style from there.",
        },
      ]);
    }
    setBusy(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 bg-gold text-charcoal uppercase tracking-widest text-xs font-semibold px-5 py-3 shadow-lg hover:opacity-90"
        aria-label="Ask KALU AI stylist"
      >
        {open ? "Close" : "Ask KALU ✦"}
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-[min(92vw,380px)] bg-charcoal text-ivory border border-gold/40 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-ivory/15">
            <p className="serif text-lg leading-none">KALU AI</p>
            <p className="text-[11px] uppercase tracking-widest opacity-70 mt-1">
              Personal stylist — Own Your Shade
            </p>
          </div>

          <div ref={scrollRef} className="h-[46vh] overflow-y-auto px-4 py-3 space-y-3 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <div
                  className={
                    m.role === "user"
                      ? "inline-block bg-emerald-deep text-ivory px-3 py-2 text-left whitespace-pre-wrap"
                      : "inline-block bg-ivory/10 px-3 py-2 whitespace-pre-wrap"
                  }
                >
                  {m.content}
                </div>
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.id}`}
                        className="flex items-center gap-3 bg-ivory/5 border border-ivory/15 p-2 text-left hover:border-gold/60"
                      >
                        {p.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image_url} alt={p.name} className="w-12 h-14 object-cover" />
                        ) : (
                          <div className="w-12 h-14 bg-emerald-deep/40" />
                        )}
                        <span>
                          <span className="block font-medium">{p.name}</span>
                          <span className="block text-gold">
                            LKR {p.price_lkr.toLocaleString("en-LK")}
                            {p.stock <= 0 ? " · Out of stock" : ""}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="opacity-60 text-xs uppercase tracking-widest">Styling…</p>}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {STARTERS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-[11px] border border-ivory/25 px-2 py-1 hover:border-gold hover:text-gold"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex border-t border-ivory/15"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about colour, fabric, fit, outfits…"
              className="flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-ivory/40"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 uppercase tracking-widest text-xs text-gold disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
