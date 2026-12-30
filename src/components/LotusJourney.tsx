"use client";
import { useEffect, useRef } from "react";

/**
 * The heritage lotus: a real 3D layered-petal flower fixed at the centre
 * BEHIND the page text, slowly spinning, coming forward from the
 * background and blooming open as the customer scrolls.
 */
const PETALS: { a: number; z: number; cls: string; ry: number; s: number }[] = [
  { a: -78, z: -64, cls: "lotus-back", ry: -38, s: 0.92 },
  { a: 78, z: -64, cls: "lotus-back", ry: 38, s: 0.92 },
  { a: -56, z: -48, cls: "lotus-back", ry: -30, s: 1.0 },
  { a: 56, z: -48, cls: "lotus-back", ry: 30, s: 1.0 },
  { a: -38, z: -34, cls: "lotus-mid", ry: -22, s: 1.04 },
  { a: 38, z: -34, cls: "lotus-mid", ry: 22, s: 1.04 },
  { a: -22, z: -20, cls: "lotus-mid", ry: -14, s: 1.02 },
  { a: 22, z: -20, cls: "lotus-mid", ry: 14, s: 1.02 },
  { a: -11, z: -8, cls: "lotus-front", ry: -7, s: 0.96 },
  { a: 11, z: -8, cls: "lotus-front", ry: 7, s: 0.96 },
  { a: 0, z: 6, cls: "lotus-front", ry: 0, s: 0.9 },
];

export default function LotusJourney() {
  const flowerRef = useRef<HTMLDivElement>(null);
  const petalRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    let spin = 0;
    let smoothP = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = () => {
      spin += reduced ? 0 : 0.3;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const target = reduced ? 0.65 : max > 0 ? Math.min(1, window.scrollY / max) : 0;
      smoothP += (target - smoothP) * 0.06;
      const p = smoothP;
      const flower = flowerRef.current;
      if (flower) {
        const mobile = window.innerWidth < 640;
        const scale = (0.4 + p * 1.35) * (mobile ? 0.5 : 1);
        flower.style.transform = `translate(-50%,-50%) scale(${scale}) rotateX(${20 - p * 12}deg) rotateY(${spin}deg)`;
        flower.style.opacity = String((0.3 + Math.min(1, p * 2.2) * 0.6) * (mobile ? 0.55 : 1));
        flower.style.setProperty("--lotus-p", p.toFixed(3));
      }
      PETALS.forEach((petal, i) => {
        const el = petalRefs.current[i];
        if (el) {
          el.style.transform = `translateZ(${petal.z}px) rotateY(${petal.ry * (0.4 + p * 0.6)}deg) rotate(${petal.a * (0.18 + p * 1.0)}deg) scale(${petal.s})`;
        }
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed left-1/2 top-1/2 z-0" style={{ perspective: "800px" }}>
      <div
        ref={flowerRef}
        className="relative"
        style={{
          width: 240,
          height: 180,
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
          filter: "drop-shadow(0 18px 34px rgba(0,0,0,0.55)) drop-shadow(0 0 30px rgba(232,180,160,0.35))",
        }}
      >
        {PETALS.map((petal, i) => (
          <div
            key={i}
            ref={(el) => {
              petalRefs.current[i] = el;
            }}
            className={`lotus-petal ${petal.cls}`}
          />
        ))}
        {[
          [-95, 30, 9], [-70, -18, 6], [-42, 58, 7], [-18, -52, 5], [8, 72, 8],
          [34, -38, 6], [62, 44, 9], [88, -8, 6], [105, 52, 7], [-108, 74, 6],
          [48, 88, 5], [-58, 96, 6],
        ].map(([x, y, size], i) => (
          <span
            key={`pollen-${i}`}
            className="lotus-pollen"
            style={{
              left: `calc(50% + ${x}px)`,
              top: `${y}px`,
              width: size,
              height: size,
              animationDelay: `${i * 0.45}s`,
            }}
          />
        ))}
        <div className="lotus-core" />
        {[-18,-11,-5,0,5,11,18].map((x,i)=>(
          <span key={i} className="lotus-stamen" style={{ left: `calc(50% + ${x}px)`, height: 22 + (i%3)*5, transform: `rotate(${x*0.9}deg)` }} />
        ))}
      </div>
    </div>
  );
}
