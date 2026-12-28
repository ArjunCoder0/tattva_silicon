"use client";
import { useRef, useState } from "react";
import { locations } from "@/lib/content";
import Backdrop from "./Backdrop";
import Landmark from "./Landmark";
import Stage3D from "./Stage3D";

const load = () => import("@/lib/scenes/earth").then((m) => m.makeEarth);

/** 3D Earth with every office. Choosing a city flies there; the offices come from `locations` in lib/content.ts. */
export default function OfficeEarth() {
  const [city, setCity] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const go = (c: string | null) => {
    setCity(c);
    const row = list.current, card = c && row?.querySelector<HTMLElement>(`[data-city="${c}"]`);
    // Only the row of cards moves, never the page
    if (row && card) row.scrollTo({ left: card.offsetLeft - row.offsetLeft - 20, behavior: "smooth" });
  };
  const tab = (on: boolean) => `min-h-11 rounded px-4 font-semibold transition-colors ${on ? "bg-gold text-navy" : "text-ink hover:bg-white/10"}`;
  const inIndia = city === "India" || locations.find((l) => l.city === city)?.country === "India";
  return (
    <section id="locations" data-theme="dark" className="relative overflow-hidden bg-bg text-ink">
      <Backdrop at="35% 55%" />
      <div className="wrap relative pb-14 pt-16 lg:grid lg:grid-cols-[1.75fr_1fr] lg:gap-x-10 lg:pb-20 lg:pt-20">
        <div className="relative">
          <h2 className="h-sec">Based in India, working worldwide</h2>
          <p className="lead mt-3">Choose an office, or drag to turn the Earth.</p>
          <Stage3D load={load} value={city} onPick={go} label="3D Earth showing TattvaSilicon offices in India, the UAE, Japan and the USA" className="-mx-5 mt-2 h-[410px] [mask-image:linear-gradient(transparent,#000_9%,#000_91%,transparent),linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)] [mask-composite:intersect] sm:h-[540px] lg:mx-0 lg:h-[620px]">
            {locations.map((l) => (
              <button key={l.city} type="button" data-at={l.city} tabIndex={-1} onClick={() => go(l.city)} className="group invisible absolute left-0 top-0 size-0">
                <span className={`pointer-events-auto absolute flex items-center gap-1.5 whitespace-nowrap rounded border px-2.5 py-1 font-display text-[13px] font-semibold leading-snug shadow-lg sm:text-sm ${side[l.city] ?? "bottom-6 left-2"} ${city === l.city ? "border-gold bg-gold text-navy" : "border-[#2f8fd8] bg-[#071b45]/90 text-white hover:border-white"}`}>{l.country === "India" ? l.city : `${l.city}, ${l.country}`}</span>
              </button>
            ))}
            <button type="button" data-at="India" tabIndex={-1} onClick={() => go("India")} className="invisible absolute left-0 top-0 size-0"><span className="pointer-events-auto absolute left-7 top-3 whitespace-nowrap rounded border border-gold bg-[#071b45]/90 px-3 py-1.5 font-display text-sm font-bold text-white hover:bg-gold hover:text-navy sm:text-base">India, 5 offices</span></button>
          </Stage3D>
          <div role="group" aria-label="Earth view" className="mx-auto flex w-fit gap-1 rounded-md border border-line bg-bg/70 p-1 lg:mx-0">
            <button type="button" aria-pressed={!city} onClick={() => go(null)} className={tab(!city)}>Whole world</button>
            <button type="button" aria-pressed={inIndia} onClick={() => go("India")} className={tab(inIndia)}>India</button>
          </div>
        </div>
        <ul ref={list} className="-mx-5 mt-7 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 lg:mx-0 lg:mt-0 lg:flex-col lg:gap-2 lg:self-center lg:overflow-visible lg:p-0">
          {locations.map((l) => (
            <li key={l.city} data-city={l.city} className="w-[250px] shrink-0 snap-start lg:w-auto">
              <button type="button" aria-pressed={city === l.city} onClick={() => go(city === l.city ? null : l.city)} className={`flex h-full w-full flex-col gap-x-5 gap-y-3 rounded-md border p-4 text-left transition-colors lg:flex-row lg:items-center lg:px-4 lg:py-2.5 ${city === l.city ? "border-gold bg-[#12306b]" : "border-line bg-[#071b45]/60 hover:border-sky"}`}>
                <Landmark city={l.city} className={`h-[58px] w-24 shrink-0 ${city === l.city ? "text-gold" : "text-sky"}`} />
                <span><b className="block font-display text-lg font-semibold leading-tight">{l.city}, {l.country}</b><span className="mt-0.5 block text-[15px] leading-snug text-soft">{l.role}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
// Where a label sits around its pin, so that neighbours do not cover each other
const side: Record<string, string> = { "Navi Mumbai": "bottom-1 right-3", Pune: "left-3 top-0", Bengaluru: "right-3 top-0", Chennai: "left-3 top-0", Hyderabad: "bottom-1 left-3", Dubai: "bottom-3 right-1", Tokyo: "bottom-7 right-0 lg:left-2 lg:right-auto" };
