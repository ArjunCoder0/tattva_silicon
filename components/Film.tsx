"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { MakeModel } from "@/lib/stage";
import Backdrop from "./Backdrop";
import Stage3D from "./Stage3D";

type Props<V> = {
  load: () => Promise<MakeModel<V>>;
  /** Turns the reading position into what the scene shows. 0 is the first step, 1.5 is halfway from the second to the third. */
  value: (at: number) => V;
  onPick?: (id: string) => void;
  label: string;
  /** Labels over the scene, marked data-at="id". */
  labels?: ReactNode;
  /** The steps: <FilmStep n={0}>, <FilmStep n={1}>, ... */
  children: ReactNode;
};

/**
 * One scene that stays on the screen while short cards pass over it. Scrolling plays it, and scrolling back rewinds it.
 * On phones the scene keeps to the upper part of the screen and the cards slide over it, so words are never covered.
 */
export default function Film<V>({ load, value, onPick, label, labels, children }: Props<V>) {
  const words = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const box = words.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const read = () => {
      const cards = [...box.querySelectorAll<HTMLElement>("[data-step]")].map((s) => { const r = (s.querySelector("[data-card]") ?? s).getBoundingClientRect(); return r.top + r.height / 2; });
      const line = innerHeight * (innerWidth >= 1024 ? 0.5 : 0.7);
      let v = 0;
      for (let i = 0; i < cards.length - 1; i++) if (line > cards[i]) v = i + Math.min(Math.max(((line - cards[i]) / (cards[i + 1] - cards[i]) - 0.2) / 0.6, 0), 1);
      setAt(still ? Math.round(v) : Math.round(v * 500) / 500);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    const grow = new ResizeObserver(read);
    grow.observe(box);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); grow.disconnect(); };
  }, []);

  return (
    <div className="relative">
      <div className="sticky top-0 h-[62svh] overflow-hidden max-lg:[mask-image:linear-gradient(#000_84%,transparent)] lg:h-svh">
        <Backdrop at="50% 52%" />
        <Stage3D load={load} value={value(at)} onPick={onPick} label={label} className="h-full">{labels}</Stage3D>
      </div>
      <div ref={words} className="pointer-events-none relative z-10 -mt-[62svh] lg:-mt-[100svh]">{children}</div>
    </div>
  );
}

type StepProps = {
  n: number;
  id?: string;
  /** Where the card sits on wide screens. */
  side?: "left" | "right";
  /** Words straight on the background on wide screens, for the opening. */
  open?: boolean;
  className?: string;
  children: ReactNode;
};
export function FilmStep({ n, id, side = "left", open, className = "", children }: StepProps) {
  return (
    <section data-step={n} id={id} className={`flex items-end max-lg:px-3 max-lg:pb-[5svh] ${n ? "min-h-[100svh]" : "min-h-svh"} lg:min-h-[130svh] lg:items-center lg:py-28 ${n ? "" : "lg:!min-h-svh"}`}>
      <div className="wrap max-lg:!px-0">
        <div data-card className={`film-card pointer-events-auto ${open ? "film-open" : ""} ${side === "right" ? "lg:ml-auto" : ""} ${className}`}>{children}</div>
      </div>
    </section>
  );
}

/** Scrolls to a step of the film on this page. */
export const goToStep = (n: number) => document.querySelector(`[data-step="${n}"] [data-card]`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: innerWidth >= 1024 ? "center" : "end" });
/** Look of a label that sits over a scene. */
export const tag = (on: boolean) => `whitespace-nowrap rounded border px-2.5 py-1 font-display text-[13px] font-semibold leading-snug shadow-lg transition-colors sm:text-sm ${on ? "border-gold bg-gold text-navy" : "border-[#2f8fd8] bg-[#071b45]/90 text-white"}`;
