"use client";
import { products } from "@/lib/content";
import Stage3D from "./Stage3D";

const load = () => import("@/lib/scenes/dieBlocks").then((m) => m.makeDieBlocks);
const ip = products.filter((p) => p.group === "ip");
const short = (name: string) => name.replace(" IP", "");

/** The open chip. Each block that can be licensed lifts out when it is chosen. */
export default function ChipView({ value, onPick, className }: { value: string | null; onPick: (slug: string | null) => void; className: string }) {
  const pick = (id: string) => onPick(id === value ? null : id);
  return (
    <Stage3D load={load} value={value} onPick={pick} label="Open chip with its licensable blocks" className={`[&>canvas]:[mask-image:radial-gradient(closest-side,#000_72%,transparent)] ${className}`}>
      {ip.map((p) => (
        <button key={p.slug} type="button" data-at={p.slug} tabIndex={-1} onClick={() => pick(p.slug)} className="invisible absolute left-0 top-0 size-0">
          <span className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border px-2.5 py-1 font-display text-[13px] font-semibold shadow-lg transition-colors sm:text-sm ${value === p.slug ? "border-gold bg-gold text-navy" : "border-[#2f8fd8] bg-[#071b45]/90 text-white hover:border-white max-sm:hidden"}`}>{short(p.name)}</span>
        </button>
      ))}
    </Stage3D>
  );
}
