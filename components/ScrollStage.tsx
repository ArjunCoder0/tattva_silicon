"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { MakeModel } from "@/lib/stage";
import Backdrop from "./Backdrop";
import Stage3D from "./Stage3D";

type Props<V> = {
  load: () => Promise<MakeModel<V>>;
  /** Turns the reading position (0, 0.5, 1, ...) into what the scene shows. */
  value: (at: number) => V;
  label: string;
  fallback?: ReactNode;
  /** The words. Mark each part with data-step={n}. */
  children: ReactNode;
  /**
   * What phones do. "pin": the view stays at the top while short words scroll under it.
   * "slots": the view moves into the data-slot box of the step on screen, so each step keeps its own picture.
   */
  phone?: "pin" | "slots";
};

/** A 3D view that follows the words: it stays beside them on wide screens. */
export default function ScrollStage<V>({ load, value, label, fallback, children, phone = "pin" }: Props<V>) {
  const words = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<V>(() => value(0));
  const map = useRef(value);
  map.current = value;

  useEffect(() => {
    const box = view.current!, text = words.current!;
    let slot = -1, timer = 0;

    /** Phones, "slots": put the view in the box that shows most, and hide that box's still picture. */
    const move = () => {
      const all = [...text.querySelectorAll<HTMLElement>("[data-slot]")];
      let best = -1, most = 0;
      all.forEach((s, i) => { const r = s.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (seen > most + 1) [best, most] = [i, seen]; });
      if (best < 0) best = Math.max(slot, 0);
      const to = all[best], home = box.parentElement!.getBoundingClientRect(), r = to.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(to).paddingTop);
      box.style.top = `${r.top - home.top + pad}px`;
      box.style.height = `${r.height - pad}px`;
      if (best === slot) return;
      slot = best;
      box.style.transition = "none";
      box.style.opacity = "0";
      all.forEach((s) => s.removeAttribute("data-live"));
      setNow(() => map.current(best));
      clearTimeout(timer);
      // Give the scene a moment to draw in its new place before it takes over from the still picture
      timer = window.setTimeout(() => {
        box.style.transition = "opacity .35s";
        box.style.opacity = "1";
        if (box.querySelector("canvas.opacity-100")) to.setAttribute("data-live", "");
        else timer = window.setTimeout(() => { slot = -1; move(); }, 700);
      }, 160);
    };

    const read = () => {
      const wide = innerWidth >= 1024;
      if (!wide && phone === "slots") return move();
      if (slot >= 0) { slot = -1; clearTimeout(timer); box.removeAttribute("style"); }
      const steps = [...text.querySelectorAll<HTMLElement>("[data-step]")];
      // The reading line: the middle of the screen, or of the space left below the view on phones
      const top = wide ? 0 : box.offsetHeight, line = top + (innerHeight - top) / 2;
      let at = 0;
      steps.forEach((s, i) => {
        const r = s.getBoundingClientRect(), hold = Math.min(r.height * 0.25, 160);
        if (line >= r.bottom - hold && i < steps.length - 1) at = i + Math.min(1, (line - (r.bottom - hold)) / (hold * 2));
        else if (line >= r.top + hold) at = i;
      });
      const near = Math.round(at);
      steps.forEach((s, i) => s.toggleAttribute("data-now", i === near));
      setNow(() => map.current(at));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    // Pictures and fonts can change the height of the words after the first look
    const grow = new ResizeObserver(read);
    grow.observe(text);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); grow.disconnect(); clearTimeout(timer); };
  }, [phone]);

  const slots = phone === "slots";
  return (
    <div className="relative lg:grid lg:grid-cols-[1fr_1.08fr]">
      <div ref={view} className={`z-10 lg:sticky lg:top-0 lg:order-2 lg:h-svh ${slots ? "max-lg:absolute max-lg:inset-x-0 max-lg:top-0" : "max-lg:sticky max-lg:top-0 max-lg:h-[44svh] max-lg:border-b max-lg:border-line max-lg:bg-bg"}`}>
        <Backdrop at="50% 52%" className={slots ? "max-lg:hidden" : ""} />
        <Stage3D load={load} value={now} label={label} fallback={fallback} className={`h-full ${slots ? "" : "max-lg:[&>canvas]:top-[62px] max-lg:[&>canvas]:h-[calc(100%-62px)]"}`} />
      </div>
      <div ref={words} className="relative lg:order-1">{children}</div>
    </div>
  );
}
/** Left edge of the words when they sit in a full-width half: lines up with .wrap */
export const HALF = "px-5 sm:px-[4vw] lg:pl-[max(clamp(20px,4vw,56px),calc(50vw-624px))] lg:pr-12";
