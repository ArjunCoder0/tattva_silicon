"use client";
import { useState } from "react";
import { partnerTypes } from "@/lib/content";
import Go from "./Go";
import LiveHead from "./LiveHead";
import Stage3D from "./Stage3D";

const load = () => import("@/lib/scenes/partnerWafer").then((m) => m.makePartnerWafer);
const topic = (name: string) => (name.startsWith("Vendors") ? "vendor" : name.startsWith("Univ") ? "training" : "partner");

/** Opening of the Partners page: each part of the wafer is a way to work together. */
export default function PartnerWafer() {
  const [at, setAt] = useState<number | null>(null);
  const pick = (i: number) => setAt(at === i ? null : i);
  return (
    <LiveHead title="Build the next chip, course or product with us" text="We work alongside foundries, universities and technology companies, and we are open to more." visual={
      <Stage3D load={load} value={at} onPick={(id) => pick(Number(id))} label="Silicon wafer in four parts, one for each kind of partnership" className="h-[320px] sm:h-[460px] lg:h-[680px]">
        {partnerTypes.map((p, i) => <button key={p.name} type="button" data-at={i} tabIndex={-1} onClick={() => pick(i)} className="invisible absolute left-0 top-0 size-0"><span className={`pointer-events-auto absolute w-max max-w-[130px] -translate-x-1/2 -translate-y-1/2 rounded border px-2.5 py-1 text-center font-display text-[13px] font-semibold leading-tight shadow-lg transition-colors sm:max-w-none sm:text-base ${at === i ? "border-gold bg-gold text-navy" : "border-[#2f8fd8] bg-[#071b45]/90 text-white hover:border-white"}`}>{p.name}</span></button>)}
      </Stage3D>
    }>
      <h2 className="h-sub mt-9">Ways to work together</h2>
      <ul className="mt-3 border-t border-line">
        {partnerTypes.map((p, i) => (
          <li key={p.name} className="border-b border-line">
            <button type="button" aria-expanded={at === i} onClick={() => pick(i)} className={`flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-display text-lg font-semibold transition-colors hover:text-sky ${at === i ? "text-sky" : ""}`}>{p.name}<svg viewBox="0 0 16 16" aria-hidden className={`size-4 shrink-0 transition-transform ${at === i ? "rotate-45" : ""}`} stroke="currentColor" strokeWidth="2"><path d="M8 2v12M2 8h12" /></svg></button>
            {at === i && <div className="panel-in pb-5"><p className="max-w-[34em] text-soft">{p.text}</p><Go href={`/contact?topic=${topic(p.name)}`} arrow className="link mt-1 inline-flex min-h-11 items-center gap-2">{p.cta}</Go></div>}
          </li>
        ))}
      </ul>
    </LiveHead>
  );
}
