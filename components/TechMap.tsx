"use client";
import { useEffect, useRef, useState } from "react";
import { technology } from "@/lib/content";

/** The chip in the middle has a pin for each area; choosing one lights its traces to the platforms. */
type Line = { d: string; area: number; x: number; y: number };
export default function TechMap() {
  const [area, setArea] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const cut = Math.ceil(technology.length / 2);

  useEffect(() => {
    const el = box.current!;
    const draw = () => {
      const o = el.getBoundingClientRect(), out: Line[] = [];
      const at = (q: string) => el.querySelector<HTMLElement>(q)?.getBoundingClientRect();
      technology.forEach((t, i) => {
        const pin = at(`[data-pin="${i}"]`);
        if (!pin) return;
        t.items.forEach((_, k) => {
          const c = at(`[data-node="${i}-${k}"]`);
          if (!c || !c.width) return;
          const left = c.left < pin.left, s = left ? -1 : 1;
          // Leave the pin side by side, run out, turn at 45 degrees, then run in
          const x0 = (left ? pin.left : pin.right) - o.left, y0 = pin.top - o.top + (pin.height * (k + 1)) / (t.items.length + 1);
          const x1 = (left ? c.right : c.left) - o.left, y1 = c.top - o.top + c.height / 2;
          const run = Math.abs(x1 - x0), dy = y1 - y0, slope = Math.min(Math.abs(dy), run * 0.62), lane = run * 0.12 + ((dy > 0 ? t.items.length - 1 - k : k) * run * 0.24) / t.items.length;
          const turn = x0 + s * Math.min(lane, run - slope);
          const mid = turn + s * slope;
          out.push({ area: i, x: x1, y: y1, d: `M${x0} ${y0}H${turn}${Math.abs(dy) > slope ? `V${y1 - Math.sign(dy) * slope}` : ""}L${mid} ${y1}H${x1}` });
        });
      });
      setLines(out);
    };
    draw();
    const w = new ResizeObserver(draw);
    w.observe(el);
    document.fonts?.ready.then(draw);
    return () => w.disconnect();
  }, []);

  const nodes = (i: number) => technology[i].items.map((n, k) => {
    const on = i === area;
    return <li key={n}><button type="button" data-node={`${i}-${k}`} onClick={() => setArea(i)} className={`relative min-h-9 rounded border px-3.5 font-display text-[15px] font-semibold transition-all duration-300 ${on ? "border-gold bg-[#12306b] text-white shadow-[0_0_24px_-4px_#2f7bff]" : "border-line bg-raise text-soft hover:border-sky hover:text-ink"}`}>{n}</button></li>;
  });
  const side = (from: number, to: number, right: boolean) => <div className="relative flex flex-col justify-between gap-4">{technology.slice(from, to).map((_, k) => <ul key={k} className={`flex flex-col gap-1.5 ${right ? "items-start" : "items-end"}`}>{nodes(from + k)}</ul>)}</div>;
  const t = technology[area];

  return (
    <>
      {/* Wide screens: platforms on both sides of the chip */}
      <div ref={box} className="relative mt-9 hidden grid-cols-[210px_1fr_210px] lg:grid">
        <svg aria-hidden className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinejoin="round">
          {[...lines].sort((p, q) => +(p.area === area) - +(q.area === area)).map((l) => {
            const on = l.area === area;
            return <g key={l.d}><path d={l.d} strokeWidth={on ? 2.5 : 1.5} className={`transition-[stroke] duration-300 ${on ? "stroke-gold" : "stroke-line"}`} />{on && <path d={l.d} className="signal" stroke="#fff" strokeWidth="3" strokeLinecap="round" />}<circle cx={l.x} cy={l.y} r="4" className={on ? "fill-gold" : "fill-line"} /></g>;
          })}
        </svg>
        {side(0, cut, false)}
        <div className="relative grid place-items-center">
          <div className="relative grid w-[46%] min-w-[400px] grid-cols-2 gap-3 rounded-lg border border-[#3c5fa6] bg-gradient-to-br from-[#123472] to-[#071838] p-5 text-white shadow-[0_0_90px_-10px_#1b6dff]">
            <Pins />
            {Array.from({ length: cut }, (_, r) => [r, r + cut]).flat().map((i) => i < technology.length && <button key={i} type="button" data-pin={i} aria-pressed={i === area} onClick={() => setArea(i)} className={`relative min-h-[92px] rounded border p-3.5 text-left font-display text-[17px] font-semibold leading-snug transition-colors ${i === area ? "border-gold bg-gold text-navy" : "border-[#3c5fa6] bg-[#0a2352] hover:border-white"}`}>{technology[i].name}</button>)}
            <p key={area} className="panel-in col-span-2 min-h-[3.2em] border-t border-[#3c5fa6] pt-4 text-[#d5e2ff]" aria-live="polite">{t.text}</p>
          </div>
        </div>
        {side(cut, technology.length, true)}
      </div>

      {/* Phones and tablets: choose an area, and its platforms fan out below the chip */}
      <div className="mt-8 lg:hidden">
        <div className="relative rounded-lg border border-[#3c5fa6] bg-gradient-to-br from-[#123472] to-[#071838] p-3.5 text-white shadow-[0_0_60px_-14px_#1b6dff]">
          <div className="grid grid-cols-2 gap-2.5">{technology.map((x, i) => <button key={x.name} type="button" aria-pressed={i === area} onClick={() => setArea(i)} className={`min-h-[72px] rounded border p-3 text-left font-display font-semibold leading-tight transition-colors ${i === area ? "border-gold bg-gold text-navy" : "border-[#3c5fa6] bg-[#0a2352]"}`}>{x.name}</button>)}</div>
          <p className="mt-3.5 min-h-[3em] text-[#d5e2ff]" aria-live="polite">{t.text}</p>
        </div>
        <ul key={area} className="panel-in relative ml-7 pt-5">
          {t.items.map((n, k) => (
            <li key={n} className="relative py-1.5 pl-10">
              <svg aria-hidden viewBox="0 0 40 60" preserveAspectRatio="none" className="absolute -top-5 left-0 h-[calc(50%+20px)] w-10 overflow-visible" fill="none"><path d="M0 0V38L16 60H40" vectorEffect="non-scaling-stroke" strokeWidth="2.5" className="stroke-gold" /><path d="M0 0V38L16 60H40" vectorEffect="non-scaling-stroke" strokeWidth="3" stroke="#fff" className="signal" style={{ animationDelay: `${k * -0.3}s` }} /></svg>
              <span className="inline-flex min-h-11 items-center rounded border border-gold bg-[#12306b] px-4 font-display text-lg font-semibold text-white">{n}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
const Pins = () => <>{["-top-2.5 inset-x-6 h-2 flex-row", "-bottom-2.5 inset-x-6 h-2 flex-row"].map((c) => <span key={c} aria-hidden className={`absolute flex justify-between ${c}`}>{Array.from({ length: 22 }, (_, i) => <i key={i} className="h-full w-1.5 rounded-[1px] bg-[#e0b765]" />)}</span>)}</>;
