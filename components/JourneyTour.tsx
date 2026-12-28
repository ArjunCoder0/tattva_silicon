"use client";
import { journey } from "@/lib/content";
import ScrollStage from "./ScrollStage";

const load = () => import("@/lib/scenes/journey").then((m) => m.makeJourney);
const value = (at: number) => Math.round(at * 200) / 200;

/** Scroll from a logic gate to a finished wafer. The stages come from `journey` in lib/content.ts. */
export default function JourneyTour() {
  return (
    <section className="border-y border-line">
      <div className="wrap pt-20 lg:pt-24"><h2 className="h-sec">From logic gates to silicon</h2><p className="lead mt-4 max-w-[36em]">Scroll to watch one design go through all eight stages. Our courses follow the same order.</p></div>
      <ScrollStage load={load} value={value} label="Animation of a chip design moving through eight stages" className="wrap !pr-0 max-lg:mt-8 max-lg:!px-0">
        <ol>
          {journey.map((j, i) => (
            <li key={j.name} data-step={i} className="flex min-h-[46svh] flex-col justify-center py-10 max-lg:px-5 lg:min-h-[78svh] lg:last:min-h-[100svh]">
              <h3 className="h-sec">{j.name}</h3>
              <p className="lead mt-3 max-w-[28em]">{j.text}</p>
              <div aria-hidden className="mt-6 flex max-w-[420px] gap-1.5">{journey.map((_, k) => <i key={k} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-gold" : "bg-line"}`} />)}</div>
            </li>
          ))}
        </ol>
      </ScrollStage>
    </section>
  );
}
