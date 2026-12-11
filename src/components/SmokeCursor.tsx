"use client";
import { useEffect } from "react";

/** Small soft smoke puffs trail behind the cursor and fade (InfinityDesk style). */
export default function SmokeCursor() {
  useEffect(() => {
    let last = 0;
    const onMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - last < 30) return;
      last = now;
      const s = document.createElement("div");
      s.className = "smoke-puff";
      s.style.left = `${e.clientX + (Math.random() * 10 - 5)}px`;
      s.style.top = `${e.clientY + (Math.random() * 8 - 4)}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1650);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("pointermove", onMove);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("pointermove", onMove); };
  }, []);
  return null;
}
