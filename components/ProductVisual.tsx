import { asset } from "@/lib/asset";
import type { Product } from "@/lib/content";
import { dieArea } from "@/lib/dieArea";

/** Picture for a semiconductor IP product: its place on the die, lit. */
export default function ProductVisual({ p, className = "aspect-[4/3]" }: { p: Product; className?: string }) {
  const [l, t, w, h] = dieArea[p.slug];
  return (
    <div className={`relative overflow-hidden rounded-md bg-[#0b1020] ${className}`} role="img" aria-label={`Illustration of a chip die with the ${p.name.replace(" IP", "")} area lit`}>
      <div className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rotate-[-14deg]">
        <img src={asset("/images/die.jpg")} alt="" loading="lazy" className="size-full brightness-[.42] saturate-[.6]" />
        <div className="absolute inset-0" style={{ clipPath: `inset(${t}% ${100 - l - w}% ${100 - t - h}% ${l}%)` }}><img src={asset("/images/die.jpg")} alt="" loading="lazy" className="size-full brightness-[1.35] saturate-[1.25]" /></div>
        <i className="absolute border-2 border-gold" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }} />
      </div>
    </div>
  );
}
