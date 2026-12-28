"use client";
import { journey } from "@/lib/content";
import ScrollStage, { HALF } from "./ScrollStage";

const load = () => import("@/lib/scenes/journey").then((m) => m.makeJourney);
const value = (at: number) => Math.round(at * 200) / 200;

/** Scroll from a logic gate to a finished wafer. The stages come from `journey` in lib/content.ts. */
export default function JourneyTour() {
  return (
    <section>
      <ScrollStage load={load} value={value} label="Animation of a chip design moving through eight stages">
        <div className={`pb-4 pt-10 lg:pb-8 lg:pt-28 ${HALF}`}><h2 className="h-sec">From logic gates to silicon</h2><p className="lead mt-4 max-w-[36em]">Scroll to watch one design go through all eight stages. Our courses follow the same order.</p></div>
        <ol className={`pb-[14svh] lg:pb-[24svh] ${HALF}`}>
          {journey.map((j, i) => (
            <li key={j.name} data-step={i} className="group flex min-h-[25svh] items-center py-1.5 lg:min-h-[max(36svh,250px)]">
              <div className="w-full rounded-md border border-line bg-bg/60 p-5 opacity-55 transition duration-300 group-data-now:border-gold group-data-now:bg-raise group-data-now:opacity-100 sm:p-7">
                <h3 className="text-[1.5rem] lg:text-[1.8rem]">{j.name}</h3>
                <p className="lead mt-2 max-w-[28em]">{j.text}</p>
                <div aria-hidden className="mt-4 flex max-w-[420px] gap-1.5">{journey.map((_, k) => <i key={k} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-gold" : "bg-line"}`} />)}</div>
              </div>
            </li>
          ))}
        </ol>
      </ScrollStage>
    </section>
  );
}
