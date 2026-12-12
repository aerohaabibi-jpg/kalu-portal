import { colourHex } from "@/lib/colours";
export default function ColourDot({ name, size = 14 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      title={name}
      className="inline-block shrink-0 rounded-full border border-black/25 align-[-2px]"
      style={{ width: size, height: size, background: `radial-gradient(circle at 35% 30%, #ffffff99, ${colourHex(name)} 65%)` }}
    />
  );
}
