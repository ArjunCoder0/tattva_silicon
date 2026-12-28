"use client";
import { technology } from "@/lib/content";
import Film, { FilmStep, goToStep, tag } from "./Film";

const load = () => import("@/lib/scenes/techBoard").then((m) => m.makeTechBoard);
const value = (at: number) => at;

/** Opening of the Technology page: a flight over one circuit board, with a stop at each area. */
export default function TechFilm() {
  return (
    <Film load={load} value={value} onPick={(id) => goToStep(Number(id) + 1)} label="Animation: a flight over a circuit board where each chip is one area of our technology"
      labels={technology.map((t, i) => t.items.map((n, k) => <span key={n} data-at={`${i}-${k}`} className="invisible absolute left-0 top-0 size-0"><span className={`absolute bottom-1.5 -translate-x-1/2 ${tag(false)}`}>{n}</span></span>))}>
      <FilmStep n={0} open>
        <h1 className="h-page">Technology ecosystem</h1>
        <p className="lead mt-4 lg:mt-6">The platforms our engineers build with every day, from microcontrollers to the cloud, on one board.</p>
        <button type="button" onClick={() => document.getElementById("map")?.scrollIntoView()} className="btn btn-line mt-6">See the full map</button>
      </FilmStep>
      {technology.map((t, i) => (
        <FilmStep key={t.name} n={i + 1} side={i % 2 ? "left" : "right"}>
          <h2 className="h-sec">{t.name}</h2>
          <p className="lead mt-3">{t.text}</p>
          <ul className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">{t.items.map((n) => <li key={n} className="rounded border border-line px-3 py-1.5 text-[15px] font-semibold">{n}</li>)}</ul>
        </FilmStep>
      ))}
      <FilmStep n={technology.length + 1} side="right">
        <h2 className="h-sec">One system, end to end</h2>
        <p className="lead mt-3">The same team connects all six areas, so your device, your cloud and your business software work as one.</p>
      </FilmStep>
    </Film>
  );
}
