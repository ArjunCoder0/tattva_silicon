"use client";
import { partnerTypes } from "@/lib/content";
import Film, { FilmStep, goToStep, tag } from "./Film";
import Go from "./Go";

const load = () => import("@/lib/scenes/partnerWafer").then((m) => m.makePartnerWafer);
const topic = (name: string) => (name.startsWith("Vendors") ? "vendor" : name.startsWith("Univ") ? "training" : "partner");
const value = (at: number) => at;

/** Opening of the Partners page: the wafer turns and lifts one part for each kind of partner, then joins again. */
export default function PartnersFilm() {
  return (
    <Film load={load} value={value} onPick={(id) => goToStep(Number(id) + 1)} label="Animation: a silicon wafer turns and lifts one part for each kind of partnership"
      labels={partnerTypes.map((p, i) => <button key={p.name} type="button" data-at={i} tabIndex={-1} onClick={() => goToStep(i + 1)} className="invisible absolute left-0 top-0 size-0"><span className={`pointer-events-auto absolute w-max max-w-[130px] -translate-x-1/2 -translate-y-1/2 text-center !whitespace-normal sm:max-w-none ${tag(false)} hover:border-white`}>{p.name}</span></button>)}>
      <FilmStep n={0} open>
        <h1 className="h-page">Build the next chip, course or product with us</h1>
        <p className="lead mt-4 lg:mt-6">We work alongside foundries, universities and technology companies, and we are open to more.</p>
        <button type="button" onClick={() => goToStep(partnerTypes.length + 1)} className="btn btn-gold mt-6">Become a partner</button>
      </FilmStep>
      {partnerTypes.map((p, i) => (
        <FilmStep key={p.name} n={i + 1} side={i % 2 ? "left" : "right"}>
          <h2 className="h-sec">{p.name}</h2>
          <p className="lead mt-3">{p.text}</p>
          <Go href={`/contact?topic=${topic(p.name)}`} arrow className="link mt-3 inline-flex min-h-11 items-center gap-2">{p.cta}</Go>
        </FilmStep>
      ))}
      <FilmStep n={partnerTypes.length + 1} side="right">
        <h2 className="h-sec">It takes all of them to make a chip</h2>
        <p className="lead mt-3">Tell us which part you bring, and we will find the right way to work together.</p>
        <Go href="/contact?topic=partner" className="btn btn-gold mt-5">Become a partner</Go>
      </FilmStep>
    </Film>
  );
}
