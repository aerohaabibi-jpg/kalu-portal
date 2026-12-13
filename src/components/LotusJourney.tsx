"use client";
import { useEffect, useRef } from "react";

/**
 * The heritage lotus: a real 3D layered-petal flower fixed at the centre
 * BEHIND the page text, slowly spinning, coming forward from the
 * background and blooming open as the customer scrolls.
 */
const PETALS: { a: number; z: number; cls: string }[] = [
  { a: -66, z: -52, cls: "lotus-back" },
  { a: 66, z: -52, cls: "lotus-back" },
  { a: -42, z: -36, cls: "lotus-back" },
  { a: 42, z: -36, cls: "lotus-back" },
  { a: -26, z: -20, cls: "lotus-mid" },
  { a: 26, z: -20, cls: "lotus-mid" },
  { a: -13, z: -8, cls: "lotus-mid" },
  { a: 13, z: -8, cls: "lotus-mid" },
  { a: 0, z: 8, cls: "lotus-front" },
];

export default function LotusJourney() {
  const flowerRef = useRef<HTMLDivElement>(null);
  const petalRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    let spin = 0;
    const frame = () => {
      spin += 0.45;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      const flower = flowerRef.current;
      if (flower) {
        const mobile = window.innerWidth < 640;
        const scale = (0.4 + p * 1.35) * (mobile ? 0.5 : 1);
        flower.style.transform = `translate(-50%,-50%) scale(${scale}) rotateX(${20 - p * 12}deg) rotateY(${spin}deg)`;
        flower.style.opacity = String((0.3 + Math.min(1, p * 2.2) * 0.6) * (mobile ? 0.55 : 1));
      }
      PETALS.forEach((petal, i) => {
        const el = petalRefs.current[i];
        if (el) {
          el.style.transform = `translateZ(${petal.z}px) rotate(${petal.a * (0.22 + p * 0.98)}deg)`;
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
        <div className="lotus-core" />
      </div>
    </div>
  );
}
