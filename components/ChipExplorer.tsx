"use client";
import { useState } from "react";
import { products } from "@/lib/content";
import Go from "./Go";
import LiveHead from "./LiveHead";
import { QuoteButton } from "./Quote";
import Stage3D from "./Stage3D";

const load = () => import("@/lib/scenes/dieBlocks").then((m) => m.makeDieBlocks);
const ip = products.filter((p) => p.group === "ip");
const short = (name: string) => name.replace(" IP", "");

/** The open chip. Each block that can be licensed lifts out when it is chosen. */
export function ChipView({ value, onPick, className }: { value: string | null; onPick: (slug: string | null) => void; className: string }) {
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

/** Opening of the Products page. */
export default function ChipExplorer() {
  const [slug, setSlug] = useState<string | null>(null);
  const p = ip.find((x) => x.slug === slug);
  return (
    <LiveHead title="Chip IP, machines and software" text="Add what you need to your quote list and send it to us. We reply with a price and next steps." visual={<ChipView value={slug} onPick={setSlug} className="h-[340px] sm:h-[460px] lg:h-[680px]" />}>
      <div className="mt-8 border-t border-line pt-6" aria-live="polite">
        <h2 className="h-sub">Look inside a chip</h2>
        <div role="group" aria-label="Chip blocks" className="mt-4 flex flex-wrap gap-2">
          {ip.map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === slug} onClick={() => setSlug(x.slug === slug ? null : x.slug)} className={`min-h-11 rounded border px-4 font-semibold transition-colors ${x.slug === slug ? "border-gold bg-gold text-navy" : "border-line hover:border-ink"}`}>{short(x.name)}</button>)}
        </div>
        <div className="mt-5 min-h-[190px]">
          {p ? (
            <div key={p.slug} className="panel-in">
              <p className="max-w-[34em] text-soft">{p.text}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2"><QuoteButton slug={p.slug} /><Go href={`/products/${p.slug}`} className="link py-2">Details</Go></div>
            </div>
          ) : (
            <p className="max-w-[34em] text-soft">Choose a block to lift it out of the die and see what it does. Each one can be licensed for your own chip.</p>
          )}
        </div>
      </div>
    </LiveHead>
  );
}
