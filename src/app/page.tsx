import Link from "next/link";
import { getCollections, getProducts } from "@/lib/data";
import { STYLES } from "@/lib/demo-data";
import ProductCard from "@/components/ProductCard";

export default async function HomePage() {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  const featured = [...products]
    .sort((a, b) => (a.gender === "men" ? 0 : a.gender === "unisex" ? 1 : 2) - (b.gender === "men" ? 0 : b.gender === "unisex" ? 1 : 2))
    .slice(0, 8);

  return (
    <div>
      {/* Hero — men-led editorial campaign */}
      <section className="relative -mx-4 mt-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1507680434567-5739c80be1ac?q=80&w=1800&auto=format&fit=crop"
          alt="KALU men's editorial campaign — linen and tailored looks"
          className="h-[70vh] w-full object-cover"
        />
        <div className="absolute inset-0 bg-charcoal/55 flex flex-col items-center justify-center text-center text-ivory px-4">
          <p className="serif text-6xl md:text-8xl tracking-[0.2em]">KALU</p>
          <p className="mt-3 text-xl md:text-3xl tracking-[0.3em] uppercase text-gold">Own Your Shade</p>
          <p className="mt-2 text-sm uppercase tracking-widest">Born in Sri Lanka. Made for the world.</p>
          <p className="mt-4 max-w-xl text-sm md:text-base opacity-90">
            Fashion should understand the individual. Discover clothing and personal styling designed around
            your preferences, proportions and lifestyle. <span className="text-gold">Anyone Can Style.</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Link href="/shop" className="btn btn-gold">Explore Collection</Link>
            <Link href="/about#intelligence" className="btn border-ivory text-ivory">Discover Your Style</Link>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section id="collections" className="py-14">
        <h2 className="serif text-3xl md:text-4xl text-center">The Collections</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((c) => (
            <Link key={c.id} href={`/shop?collection=${c.slug}`} className="group relative block overflow-hidden">
              {c.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image_url} alt={c.name} className="aspect-[3/4] w-full object-cover group-hover:scale-105 transition duration-500" />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-charcoal/75 text-ivory p-4">
                <p className="serif text-lg">{c.name}</p>
                <p className="text-xs opacity-80">{c.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Shop by Style */}
      <section className="py-6">
        <h2 className="serif text-3xl md:text-4xl text-center">Shop by Style</h2>
        <p className="text-center mt-2 opacity-80">Every style, for every shade. Anyone Can Style.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STYLES.map((s) => (
            <Link key={s} href={`/shop?style=${encodeURIComponent(s)}`} className="border border-charcoal/20 bg-white px-6 py-8 text-center hover:bg-emerald-deep hover:text-ivory transition">
              <span className="serif text-xl">{s}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="py-14">
        <h2 className="serif text-3xl md:text-4xl text-center">Featured Pieces</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
        <div className="text-center mt-8">
          <Link href="/shop" className="btn btn-dark">Shop All</Link>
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
            KALU Intelligence — TONE, FIT, FABRIC and STYLE — is coming to this portal as the next phase.
            For now, browse by style and find the fit that is yours.
          </p>
          <Link href="/shop" className="btn btn-gold mt-5">Start Your Style Journey</Link>
        </div>
      </section>
    </div>
  );
}
