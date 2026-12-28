"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { cityNotes, company, locations } from "@/lib/content";
import { abroad } from "@/lib/offices";
import ContactForm from "./ContactForm";
import Film, { FilmStep, goToStep, tag } from "./Film";
import Landmark from "./Landmark";

const load = () => import("@/lib/scenes/earth").then((m) => m.makeEarth);
const india = locations.filter((l) => l.country === "India");
const last = abroad.length + 2;

/** The Contact page: the form folds into India on the Earth, then light travels from there to each office. */
export default function ContactFilm() {
  const [city, setCity] = useState<{ name: string; step: number } | null>(null);
  const [energy, setEnergy] = useState(0);
  const box = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const near = useRef(0);
  const progress = useCallback((n: number) => setEnergy(n), []);

  // The join: as the form leaves, it shrinks into the place where India is on the screen
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = card.current!, hold = el.parentElement!;
    let raf = 0;
    const move = () => {
      raf = 0;
      const wide = innerWidth >= 1024, r = hold.getBoundingClientRect();
      // Never before the page has moved, however short the form is at the moment
      const busy = el.contains(document.activeElement); // someone is filling it in, so it stays longer
      const from = Math.min(innerHeight * (wide ? (busy ? 0.5 : 0.8) : busy ? 0.36 : 0.54), r.bottom + scrollY - 60), to = from - innerHeight * (wide ? 0.5 : 0.42), k = Math.min(Math.max((from - r.bottom) / (from - to), 0), 1);
      if (!k) { if (el.style.transform) el.removeAttribute("style"); return; }
      const mark = box.current!.querySelector<HTMLElement>('[data-at="India"]')?.getBoundingClientRect();
      const x = mark?.left || innerWidth * (wide ? 0.7 : 0.5), y = mark?.top || innerHeight * (wide ? 0.5 : 0.32);
      el.style.transformOrigin = `${x - r.left}px ${y - r.top}px`;
      el.style.transform = `scale(${1 - k * k * (3 - 2 * k)})`;
      el.style.opacity = String(1 - Math.max(0, k - 0.6) * 2.4);
      el.style.pointerEvents = k > 0.25 ? "none" : "";
      el.style.visibility = k > 0.99 ? "hidden" : "";
    };
    const ask = () => { raf ||= requestAnimationFrame(move); };
    move();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);

  const pick = (name: string) => {
    if (name === "India") return goToStep(1);
    const step = near.current, abroadStep = abroad.findIndex((l) => l.city === name);
    if (step === last || (step === 1 && abroadStep < 0)) setCity(city?.name === name ? null : { name, step });
    else goToStep(abroadStep < 0 ? 1 : abroadStep + 2);
  };
  const chosen = (name: string) => city?.name === name;
  return (
    <div ref={box} data-theme="dark" className="relative bg-bg text-ink">
      <Film load={load} onPick={pick} label="3D Earth showing TattvaSilicon offices in India, the UAE, Japan and the USA"
        value={(at) => { near.current = Math.round(at); return { at, energy, pick: city?.step === near.current ? city.name : null }; }}
        labels={<>
          {locations.map((l) => <button key={l.city} type="button" data-at={l.city} tabIndex={-1} onClick={() => pick(l.city)} className="invisible absolute left-0 top-0 size-0"><span className={`pointer-events-auto absolute ${side[l.city] ?? "bottom-6 left-2"} ${tag(chosen(l.city))}`}>{l.country === "India" ? l.city : `${l.city}, ${l.country}`}</span></button>)}
          <button type="button" data-at="India" tabIndex={-1} onClick={() => pick("India")} className="invisible absolute left-0 top-0 size-0"><span className={`pointer-events-auto absolute left-7 top-3 ${tag(false)} !border-gold`}>India, {india.length} offices</span></button>
        </>}>
        <section data-step={0} className="wrap flex items-center pb-10 pt-[29svh] max-lg:!px-3 lg:min-h-svh lg:pb-12 lg:pt-28">
          <div data-card className="mx-auto w-full max-w-[660px] lg:mx-0 lg:max-w-[min(560px,46vw)]"><div ref={card} data-theme="light" className="pointer-events-auto rounded-lg bg-white p-5 text-ink shadow-[0_30px_80px_-20px_#1b6dff99] sm:p-8">
            <h1 className="text-[2rem] sm:text-[2.500rem]">Contact us</h1>
            <p className="mb-5 mt-1.5 text-soft">Tell us what you need and the right engineer will reply. You can also write to <a href={`mailto:${company.email}`} className="link break-words">{company.email}</a>.</p>
            <Suspense><ContactForm onProgress={progress} /></Suspense>
          </div></div>
        </section>
        <FilmStep n={1} id="locations">
          <h2 className="h-sec">We start in India</h2>
          <p className="lead mt-3">Headquarters and engineering are in Navi Mumbai, with teams in four more cities.</p>
          <div role="group" aria-label="Cities in India" className="mt-5 flex flex-wrap gap-2">{india.map((l) => <button key={l.city} type="button" aria-pressed={chosen(l.city)} onClick={() => pick(l.city)} className={`min-h-11 rounded border px-3.5 font-semibold transition-colors ${chosen(l.city) ? "border-gold bg-gold text-navy" : "border-line hover:border-sky"}`}>{l.city}</button>)}</div>
          <address className="mt-5 border-t border-line pt-4 not-italic text-soft"><b className="text-ink">Headquarters</b>{company.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
          <a className="link inline-block py-2" target="_blank" rel="noopener" href={company.map}>Open in Google Maps</a>
        </FilmStep>
        {abroad.map((l, i) => (
          <FilmStep key={l.city} n={i + 2} side={i % 2 ? "left" : "right"}>
            <Landmark city={l.city} className="h-[84px] w-36 text-sky lg:h-[104px] lg:w-44" />
            <h2 className="h-sec mt-3">{l.city}, {l.country}</h2>
            <p className="mt-2 font-display text-lg font-semibold text-sky">{l.role}</p>
            {cityNotes[l.city] && <p className="lead mt-2">{cityNotes[l.city]}</p>}
          </FilmStep>
        ))}
        <FilmStep n={last}>
          <h2 className="h-sec">One team, {locations.length} offices</h2>
          <p className="mt-2 text-soft">Choose an office to fly there, or drag to turn the Earth.</p>
          <ul className="mt-4 grid grid-cols-2 gap-2">{locations.map((l) => (
            <li key={l.city}><button type="button" aria-pressed={chosen(l.city)} onClick={() => pick(l.city)} className={`flex h-full w-full items-center gap-2.5 rounded border p-2.5 text-left transition-colors ${chosen(l.city) ? "border-gold bg-[#12306b]" : "border-line hover:border-sky"}`}>
              <Landmark city={l.city} className={`h-9 w-14 shrink-0 max-sm:hidden ${chosen(l.city) ? "text-gold" : "text-sky"}`} />
              <span className="leading-tight"><b className="block font-display">{l.city}</b><span className="text-[15px] text-soft">{l.country}</span></span></button></li>
          ))}</ul>
          <button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })} className="btn btn-gold mt-5 w-full">Write to us</button>
        </FilmStep>
      </Film>
    </div>
  );
}
// Where a label sits around its pin, so that neighbours do not cover each other
const side: Record<string, string> = { "Navi Mumbai": "bottom-1 right-3", Pune: "left-3 top-0", Bengaluru: "right-3 top-0", Chennai: "left-3 top-0", Hyderabad: "bottom-1 left-3", Dubai: "bottom-3 right-1", Tokyo: "bottom-7 right-0 lg:left-2 lg:right-auto" };
