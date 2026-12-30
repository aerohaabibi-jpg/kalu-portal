import Link from "next/link";
import { getCollections, getProducts } from "@/lib/data";
import { STYLES } from "@/lib/demo-data";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import LotusJourney from "@/components/LotusJourney";
import SmokeCursor from "@/components/SmokeCursor";
import Hero3D from "@/components/Hero3D";

export default async function HomePage() {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  const featured = [...products]
    .sort((a, b) => (a.gender === "men" ? 0 : a.gender === "unisex" ? 1 : 2) - (b.gender === "men" ? 0 : b.gender === "unisex" ? 1 : 2))
    .slice(0, 8);

  return (
    <div className="relative">
      <LotusJourney />
      <SmokeCursor />
      <div className="relative z-10">
      {/* Hero — 3D tilt + kinetic type + glass panel */}
      <Hero3D className="relative -mx-4 mt-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/designs/archive-plate-01-sigiriya-v2.webp"
          alt="KALU Archive Plate No. 01 — Sigiriya Study, heritage meets modern styling"
          className="h-[82vh] min-h-[540px] w-full object-cover object-top hero-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/40 to-charcoal/85 flex flex-col items-center justify-center text-center text-ivory px-4 py-10">
          <div className="glass depth-2 rounded-[2rem] px-6 py-8 md:px-14 md:py-10 max-w-3xl">
            <p className="serif leading-none text-white depth-3" style={{ fontSize: "clamp(4.5rem, 16vw, 13rem)", letterSpacing: "0.06em" }}>
              {"KALU".split("").map((ch, i) => (
                <span key={i} className="kinetic-letter" style={{ animationDelay: `${i * 0.14}s, ${1 + i * 0.22}s` }}>{ch}</span>
              ))}
            </p>
            <p className="mt-3 text-xl md:text-3xl tracking-[0.3em] uppercase text-gold">
              {"Own Your Shade".split(" ").map((w, i) => (
                <span key={i} className="kinetic-word" style={{ animationDelay: `${0.55 + i * 0.18}s` }}>{w}{i < 2 ? "\u00A0" : ""}</span>
              ))}
            </p>
            <p className="mt-2 text-sm uppercase tracking-widest">Born in Sri Lanka. Made for the world.</p>
            <p className="mt-4 max-w-xl mx-auto text-sm md:text-base opacity-90">
              Fashion should understand the individual. Discover clothing and personal styling designed around
              your preferences, proportions and lifestyle. <span className="text-gold">Anyone Can Style.</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3 justify-center depth-1">
              <Link href="/shop" className="btn btn-gold">Explore Collection</Link>
              <Link href="/about#intelligence" className="btn glass text-ivory">Discover Your Style</Link>
            </div>
          </div>
          <span aria-hidden className="glass float-chip hidden md:block absolute left-[7%] top-[24%] rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-gold">Natural Linen</span>
          <span aria-hidden className="glass float-chip hidden md:block absolute right-[7%] top-[34%] rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-gold" style={{ animationDelay: "1.2s" }}>Gurkha Fit</span>
          <span aria-hidden className="glass float-chip hidden lg:block absolute right-[12%] bottom-[18%] rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-gold" style={{ animationDelay: "2.1s" }}>Anyone Can Style</span>
        </div>
      </Hero3D>

      {/* Kinetic marquee */}
      <div aria-hidden className="marquee -mx-4 border-y border-gold/30 bg-charcoal/60 py-3">
        <div className="marquee-track serif text-lg md:text-xl tracking-[0.3em] uppercase text-gold">
          {[0, 1].map((n) => (
            <span key={n} className="pr-2">Own Your Shade&nbsp;&nbsp;✦&nbsp;&nbsp;Anyone Can Style&nbsp;&nbsp;✦&nbsp;&nbsp;Born in Sri Lanka&nbsp;&nbsp;✦&nbsp;&nbsp;Made for the World&nbsp;&nbsp;✦&nbsp;&nbsp;</span>
          ))}
        </div>
      </div>

      {/* Collections */}
      <section id="collections" className="py-14">
        <Reveal><h2 className="serif text-3xl md:text-4xl text-center">The Collections</h2><div className="gold-line" /></Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((c) => (
            <Link key={c.id} href={`/shop?collection=${c.slug}`} className="group relative block overflow-hidden">
              {c.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image_url} alt={c.name} className="aspect-[3/4] w-full object-cover group-hover:scale-105 transition duration-500" />
              )}
              <div className="glass-dark absolute inset-x-3 bottom-3 rounded-2xl text-ivory p-4">
                <p className="serif text-lg">{c.name}</p>
                <p className="text-xs opacity-80">{c.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Shop by Style */}
      <section className="py-6">
        <Reveal><h2 className="serif text-3xl md:text-4xl text-center">Shop by Style</h2><div className="gold-line" /></Reveal>
        <p className="text-center mt-2 opacity-80">Every style, for every shade. Anyone Can Style.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STYLES.map((s) => (
            <Link key={s} href={`/shop?style=${encodeURIComponent(s)}`} className="glass-card rounded-2xl px-6 py-8 text-center hover:bg-emerald-deep hover:text-ivory transition card-lift">
              <span className="serif text-xl">{s}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="py-14">
        <Reveal><h2 className="serif text-3xl md:text-4xl text-center">Featured Pieces</h2><div className="gold-line" /></Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 110}><ProductCard p={p} /></Reveal>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link href="/shop" className="btn btn-dark">Shop All</Link>
        </div>
      </section>

      {/* The Details — collar, buttons, buckles */}
      <section className="py-10">
        <Reveal><h2 className="serif text-3xl md:text-4xl text-center">The Details</h2><div className="gold-line" /></Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {[
            { src: "/designs/detail-shirt-collar.webp", label: "Camp Collar · Natural Linen", href: "/customize?focus=collar" },
            { src: "/designs/detail-buttons.webp", label: "Button Style · Hand Finished", href: "/customize?focus=buttons" },
            { src: "/designs/detail-gurkha-buckles.webp", label: "Gurkha Buckles · Double Strap", href: "/customize?focus=buckles" },
          ].map((d, i) => (
            <Reveal key={d.src} delay={i * 120}>
              <Link href={d.href} className="group block overflow-hidden border border-black/5 card-lift">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.src} alt={d.label} className="aspect-[3/4] w-full object-cover group-hover:scale-105 transition duration-700" />
                <p className="glass-dark px-4 py-3 text-center text-xs uppercase tracking-[0.25em] text-gold">{d.label} — Tap to Customize</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Heritage — Archive Plates + Halftone design world */}
      <section className="relative -mx-4 px-4 py-24 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/designs/hero-halftone-white-kalu.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10130d] via-transparent to-[#10130d]" />
        <div className="relative max-w-3xl mx-auto text-center">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.35em] text-gold">Archive Plates · Halftone Print Series</p>
            <h2 className="serif text-3xl md:text-5xl mt-3">{"Heritage is the canvas.".split("").map((ch, i) => (<span key={i} className="brand-letter">{ch === " " ? "\u00A0" : ch}</span>))}<br />{"You are the shade.".split("").map((ch, i) => (<span key={i} className="brand-letter">{ch === " " ? "\u00A0" : ch}</span>))}</h2>
            <div className="gold-line" />
            <p className="mt-4 text-sm md:text-base opacity-90">
              From the frescoes of Sigiriya to the streets of Colombo — KALU designs carry Sri Lankan
              history into modern luxury, worn by real people, in every fit. Anyone Can Style.
            </p>
            <Link href="/shop" className="btn btn-gold mt-6">Shop the Story</Link>
          </Reveal>
        </div>
      </section>


      {/* Philosophy + Intelligence */}
      <section className="bg-emerald-deep text-ivory -mx-4 px-4 py-14 text-center">
        <h2 className="serif text-3xl md:text-4xl">Fashion is personal. Your identity is yours.</h2>
        <p className="mt-3 max-w-2xl mx-auto text-sm md:text-base opacity-90">
          KALU celebrates all skin tones and body types, with particular expertise in personalised recommendations
          for darker and brown skin tones.
        </p>
        <div id="intelligence" className="mt-8">
          <p className="serif text-2xl text-gold">Your style. Understood.</p>
          <p className="mt-2 text-sm opacity-90">
            Ask KALU is live — tap the chat and tell it your skin tone, occasion and style in English or
            Singlish, and it will recommend real pieces for you. The full TONE, FIT, FABRIC and STYLE
            questionnaire is the next phase.
          </p>
          <Link href="/shop" className="btn btn-gold mt-5">Start Your Style Journey</Link>
        </div>
      </section>
      </div>
    </div>
  );
}
