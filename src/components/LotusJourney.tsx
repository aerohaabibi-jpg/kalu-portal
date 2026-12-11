"use client";
import { useEffect, useRef } from "react";

/**
 * The heritage lotus: fixed at the centre BEHIND the page text (z-0),
 * slowly spinning in 3D, coming forward from the background and blooming
 * bigger as the customer scrolls down the homepage.
 */
export default function LotusJourney() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let spin = 0;
    const frame = () => {
      spin += 0.45;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      const el = ref.current;
      if (el) {
        const scale = 0.35 + p * 1.5;
        el.style.transform = `translate(-50%,-50%) scale(${scale}) rotateX(${16 - p * 10}deg) rotateY(${spin}deg)`;
        el.style.opacity = String(0.14 + Math.min(1, p * 2.2) * 0.5);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-1/2 top-1/2 z-0"
      style={{ perspective: "800px" }}
    >
      <div ref={ref} style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/designs/lotus.webp"
          alt=""
          className="w-[340px] max-w-[70vw] rounded-full"
          style={{ mixBlendMode: "screen", filter: "drop-shadow(0 0 42px rgba(232,180,160,0.45))" }}
        />
      </div>
    </div>
  );
}
