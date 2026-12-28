"use client";
import { useState } from "react";
import { productGroups, products } from "@/lib/content";
import Film, { FilmStep, tag } from "./Film";
import Go from "./Go";
import { QuoteButton } from "./Quote";

const load = () => import("@/lib/scenes/productsFilm").then((m) => m.makeProductsFilm);
const ip = products.filter((p) => p.group === "ip"), software = products.filter((p) => p.group === "software");
const short = (name: string) => name.replace(" IP", "");
const [, devices] = productGroups;

/** Opening of the Products page: a chip opens, goes into a robot, and the robot leads to the software. */
export default function ProductsFilm() {
  const [slug, setSlug] = useState<string | null>(null);
  const pick = (id: string) => setSlug(id === slug ? null : id);
  const p = ip.find((x) => x.slug === slug);
  return (
    <Film load={load} value={(at) => ({ at, pick: slug })} onPick={pick} label="Animation: a chip opens layer by layer, goes into a robot, and the robot leads to our software"
      labels={ip.map((x) => <button key={x.slug} type="button" data-at={x.slug} tabIndex={-1} onClick={() => pick(x.slug)} className="invisible absolute left-0 top-0 size-0"><span className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 ${tag(x.slug === slug)}`}>{short(x.name)}</span></button>)}>
      <FilmStep n={0} open>
        <h1 className="h-page">Chip IP, machines and software</h1>
        <p className="lead mt-4 lg:mt-6">Scroll to go from the inside of a chip to the systems that run on it. Add what you need to your quote list, and we reply with a price and next steps.</p>
        <nav aria-label="Product groups" className="mt-6 flex flex-wrap gap-2.5">{productGroups.map((g) => <a key={g.id} href={`#${g.id}`} className="btn btn-line !min-h-11 !px-4 max-lg:w-full">{g.name}</a>)}</nav>
      </FilmStep>
      <FilmStep n={1} side="right">
        <h2 className="h-sec">Every layer has a job</h2>
        <p className="lead mt-3">The lid carries heat away. The die does the thinking. The substrate below connects it to the board.</p>
      </FilmStep>
      <FilmStep n={2}>
        <h2 className="h-sec">Four blocks you can license</h2>
        <div role="group" aria-label="Chip blocks" className="mt-4 flex flex-wrap gap-2">{ip.map((x) => <button key={x.slug} type="button" aria-pressed={x.slug === slug} onClick={() => pick(x.slug)} className={`min-h-11 rounded border px-3.5 font-semibold transition-colors ${x.slug === slug ? "border-gold bg-gold text-navy" : "border-line hover:border-ink"}`}>{short(x.name)}</button>)}</div>
        <div className="mt-4 lg:min-h-[150px]" aria-live="polite">
          {p ? <div key={p.slug} className="panel-in"><p className="text-soft">{p.text}</p><div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2"><QuoteButton slug={p.slug} /><Go href={`/products/${p.slug}`} className="link py-2">Details</Go></div></div> : <p className="text-soft">Choose a block to lift it out of the die and see what it does. Each one can go into your own chip.</p>}
        </div>
      </FilmStep>
      <FilmStep n={3} side="right">
        <h2 className="h-sec">The chip becomes a machine</h2>
        <p className="lead mt-3">Our boards and firmware bring robots and connected devices to life, from motor drives to AI on board.</p>
        <a href={`#${devices.id}`} className="link mt-3 inline-block py-2">See robots and devices</a>
      </FilmStep>
      <FilmStep n={4}>
        <h2 className="h-sec">Software runs the business</h2>
        <p className="lead mt-3">{software.length} platforms, ready to set up for fleets, restaurants, colleges and more.</p>
        <a href="#software" className="btn btn-gold mt-5">Try the software demos</a>
      </FilmStep>
    </Film>
  );
}
