import { NextResponse } from "next/server";
import { getProducts } from "@/lib/data";
import { systemPrompt, type CatalogueItem } from "@/lib/kalu-ai/knowledge";
import type { Product } from "@/lib/types";

/**
 * KALU AI chat endpoint (Phase 1).
 *
 * - Server-side only. The AI API key (KALU_AI_API_KEY) is read from the
 *   server environment and never sent to the browser.
 * - Recommendations are grounded in the real Supabase catalogue fetched
 *   here; the model is instructed to never invent products or prices.
 * - If no API key is configured yet, a transparent rule-based assistant
 *   answers from the same real catalogue (zero AI cost until the owner
 *   switches the full AI on in Vercel).
 */

type ChatMessage = { role: "user" | "assistant"; content: string };

function toCatalogue(products: Product[]): CatalogueItem[] {
  return products
    .filter((p) => p.is_active)
    .map((p) => ({
      id: p.id,
      name: p.name,
      price_lkr: p.price_lkr,
      gender: p.gender,
      category: p.category,
      style: p.style,
      colours: p.colours ?? [],
      sizes: p.sizes ?? [],
      fabric: p.fabric,
      fit: p.fit,
      stock: p.stock,
      is_demo: p.is_demo,
    }));
}

function productCards(products: Product[], ids: string[]) {
  return ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4)
    .map((p) => ({
      id: p.id,
      name: p.name,
      price_lkr: p.price_lkr,
      image_url: p.image_url,
      stock: p.stock,
    }));
}

/** Rule-based fallback: honest, catalogue-only, no fake AI claims. */
function ruleBasedReply(message: string, products: Product[]) {
  // Normalise common Singlish (romanised Sinhala) so Sri Lankan customers
  // can type the way they actually talk: "mage skin eka brown",
  // "kalu sama, thel sahithai, magul gedarata kamisayak ona", etc.
  // "kalu" alone is the brand name, so it only becomes "black" next to skin.
  const text = message
    .toLowerCase()
    .replace(/\bsama\b/g, "skin")
    .replace(/\bdumburu\b/g, "brown")
    .replace(/\bsudu\b/g, "white")
    .replace(/\bkalu(?=\s+skin\b)/g, "black")
    .replace(/\bskin\s+eka\b/g, "skin is")
    .replace(/\bskin (?:is )?kalu\w*\b/g, "skin is black")
    .replace(/\bthel\b/g, "oily")
    .replace(/\bviyali\b/g, "dry")
    .replace(/\bmagul\b|\bmangalya\w*\b/g, "wedding")
    .replace(/\bkamisaya\w*\b/g, "shirt")
    .replace(/\bkalisama\w*\b/g, "pant");
  const active = products.filter((p) => p.is_active && p.stock > 0);

  const wantsWomen = /\b(woman|women|female|girl|ladies|her|she)\b/.test(text);
  const wantsMen = /\b(man|men|male|boy|gents|him|he)\b/.test(text);
  const styleWords = [
    "linen", "gurkha", "gurka", "baggy", "slim", "shirt", "pant", "trouser",
    "dress", "vintage", "streetwear", "formal", "wedding", "office", "party",
  ].filter((w) => text.includes(w));
  // Skin-tone context: "black/dark/brown skin", "oily skin", complexion, tone.
  // In that case black/dark describes the PERSON, not a colour they want to wear.
  const skinContext = /skin|complexion|undertone|oily|dry|sensitive/.test(text);
  const deepSkin = /(black|dark|deep)( oily| dry| sensitive)? skin|skin is black|skin is dark|very dark/.test(text);
  const brownSkin = /brown( oily| dry| sensitive)? skin|skin is brown|medium skin|wheatish|tan skin/.test(text);
  const fairSkin = /(fair|light|white)( oily| dry| sensitive)? skin|skin is fair|pale skin/.test(text);
  const darkSkin = deepSkin || brownSkin;
  const oilySkin = /oily/.test(text);
  const drySkin = /dry skin|skin is dry/.test(text);
  const occasion =
    /wedding|marriage/.test(text) ? "wedding" :
    /dating|date night|\bdate\b|girlfriend|boyfriend/.test(text) ? "dating" :
    /office|work|interview|meeting/.test(text) ? "office" :
    /party|night out|club/.test(text) ? "party" :
    /beach|holiday|vacation|trip/.test(text) ? "beach" :
    /casual|daily|everyday|normal wear/.test(text) ? "casual" : null;
  const colourWords = [
    "black", "white", "ivory", "cream", "green", "emerald", "gold", "blue",
    "navy", "brown", "rust", "mustard", "red", "maroon", "grey", "gray",
  ].filter((w) => text.includes(w) && !(skinContext && (w === "black" || w === "brown")));
  const budgetMatch = text.match(/(\d{1,3}(?:,\d{3})+|\d{4,6})/);
  const budget = budgetMatch ? parseInt(budgetMatch[1].replace(/,/g, ""), 10) : null;

  const scored = active
    .map((p) => {
      let score = 0;
      const hay = `${p.name} ${p.category} ${p.style ?? ""} ${p.fabric ?? ""} ${p.fit ?? ""}`.toLowerCase();
      if (wantsWomen && (p.gender === "women" || p.gender === "unisex")) score += 3;
      if (wantsMen && (p.gender === "men" || p.gender === "unisex")) score += 3;
      for (const w of styleWords) if (hay.includes(w)) score += 2;
      for (const c of colourWords)
        if ((p.colours ?? []).some((x) => x.toLowerCase().includes(c))) score += 2;
      if (darkSkin) {
        // Colours that glow against deep skin; black-on-black can look flat.
        const cols = (p.colours ?? []).join(" ").toLowerCase() + " " + p.name.toLowerCase();
        if (/ivory|cream|sand|mustard|emerald|rust|gold|white|olive|terracotta/.test(cols)) score += 4;
        if (/black|charcoal|navy/.test(cols)) score -= 3;
      }
      if (oilySkin && /linen|cotton/.test(hay)) score += 3; // breathable for oily skin/heat
      if (drySkin && /linen|cotton|soft/.test(hay)) score += 2;
      if (fairSkin) {
        const cols2 = (p.colours ?? []).join(" ").toLowerCase() + " " + p.name.toLowerCase();
        if (/emerald|navy|rust|maroon|olive|charcoal|black/.test(cols2)) score += 3;
        if (/ivory|cream|white|sand/.test(cols2)) score -= 1; // can wash out fair skin
      }
      if (occasion === "casual" && /shirt/.test(hay)) score += 2;
      if ((occasion === "wedding" || occasion === "dating") && /shirt/.test(hay)) score += 2;
      if (occasion === "dating" && /emerald|black|ivory/.test((p.colours ?? []).join(" ").toLowerCase())) score += 2;
      if (budget && p.price_lkr <= budget) score += 2;
      if (budget && p.price_lkr > budget) score -= 3;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const picks = (scored.length ? scored.map((x) => x.p) : active.slice(0, 3));

  const parts: string[] = [];
  if (occasion === "dating") parts.push("For a date, go confident and clean: a well-fitted shirt, sleeves neat, one strong colour.");
  if (occasion === "wedding") parts.push("For a wedding, choose a refined fabric and a rich colour, comfortable for a long day.");
  if (occasion === "casual") parts.push("For casual wear, comfort first: relaxed fit, easy colours you can wear all day.");
  if (occasion === "office") parts.push("For office, smart casual in muted colours with a clean fit keeps you sharp.");
  if (occasion === "party") parts.push("For a party, a deeper/richer colour with a little shine or texture stands out at night.");
  if (occasion === "beach") parts.push("For the beach, light breathable linen in sand/ivory tones is perfect.");
  if (fairSkin) parts.push("For fair skin, deep emerald, navy, rust, maroon and charcoal give beautiful contrast; very pale ivory/white can wash you out a little.");
  if (brownSkin) parts.push("Brown skin carries almost every colour beautifully — ivory, emerald, mustard and rust especially glow on you.");
  if (drySkin) parts.push("For dry skin, soft cotton or linen blends feel gentler; avoid rough, scratchy fabrics against the skin.");
  if (oilySkin) parts.push("For oily skin in our heat, breathable linen or cotton is your friend — it absorbs moisture and keeps the shirt from clinging or shining.");
  let advice = parts.length ? parts.join(" ") + " " : "";
  if (deepSkin)
    advice +=
      "For deep/black skin, colours with warmth and contrast make you glow: ivory, cream, sand, mustard, deep emerald, rust and champagne gold. " +
      "Pure black can look a little flat against deep skin unless you add contrast (a gold chain, light trousers). ";
  else if (!advice && /linen/.test(text))
    advice =
      "Linen is perfect for Sri Lanka's heat: it breathes, absorbs moisture and its natural texture is part of the look. ";
  else if (!advice && /skin tone|complexion|colour.*suit|suit.*colour/.test(text))
    advice =
      "For brown and darker skin tones, ivory, cream, champagne gold, deep emerald, rust and mustard look especially striking. ";
  else if (!advice && /wedding/.test(text))
    advice =
      "For a wedding, choose a refined fabric and a rich colour, and keep the fit clean and comfortable for a long day. ";
  else if (!advice && /office|work/.test(text))
    advice =
      "For office wear, smart casual in muted colours with a regular or tailored fit keeps you sharp and comfortable. ";

  const list = picks
    .map((p) => `• ${p.name} — LKR ${p.price_lkr.toLocaleString("en-LK")}`)
    .join("\n");

  const reply =
    `Welcome to KALU — OWN YOUR SHADE. ${advice}` +
    (list
      ? `From our current collection, these could work for you:\n${list}\nTell me the occasion, colours you like, or your budget and I will narrow it down.`
      : "Tell me the occasion, colours you like, your fit preference or budget, and I will find pieces for you.");

  return { reply, ids: picks.map((p) => p.id) };
}

export async function POST(req: Request) {
  let messages: ChatMessage[] = [];
  try {
    const body = await req.json();
    messages = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser?.content?.trim())
    return NextResponse.json({ error: "Say something to KALU AI first." }, { status: 400 });

  const products = await getProducts();
  const apiKey = process.env.KALU_AI_API_KEY;

  if (!apiKey) {
    const { reply, ids } = ruleBasedReply(lastUser.content, products);
    return NextResponse.json({
      reply,
      products: productCards(products, ids),
      mode: "rules",
    });
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.KALU_AI_MODEL || "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          { role: "system", content: systemPrompt(toCatalogue(products)) },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI provider error ${res.status}`);
    const data = await res.json();
    let reply: string = data?.choices?.[0]?.message?.content ?? "";
    let ids: string[] = [];
    const match = reply.match(/PRODUCTS:\s*([0-9a-fA-F,\-\s]+)\s*$/m);
    if (match) {
      ids = match[1].split(",").map((s) => s.trim()).filter(Boolean);
      reply = reply.replace(match[0], "").trim();
    }
    return NextResponse.json({
      reply: reply || "Tell me a little more about what you are looking for.",
      products: productCards(products, ids),
      mode: "ai",
    });
  } catch {
    // Never break the shop because the AI provider is down: fall back.
    const { reply, ids } = ruleBasedReply(lastUser.content, products);
    return NextResponse.json({
      reply,
      products: productCards(products, ids),
      mode: "rules-fallback",
    });
  }
}
