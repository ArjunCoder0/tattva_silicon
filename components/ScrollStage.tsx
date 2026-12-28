"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { MakeModel } from "@/lib/stage";
import Stage3D from "./Stage3D";

/**
 * Words that scroll past a 3D view which stays in place: beside them on wide screens, above them on phones.
 * Mark each part of `children` with data-step={n}. `value` turns the reading position (0, 0.5, 1, ...) into what the scene shows.
 */
export default function ScrollStage<V>({ load, value, label, fallback, children, className = "" }: { load: () => Promise<MakeModel<V>>; value: (at: number) => V; label: string; fallback?: ReactNode; children: ReactNode; className?: string }) {
  const words = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<V>(() => value(0));
  const map = useRef(value);
  map.current = value;

  useEffect(() => {
    const read = () => {
      const steps = [...words.current!.querySelectorAll<HTMLElement>("[data-step]")];
      // The reading line: the middle of the screen, or of the space left below the view on phones
      const wide = innerWidth >= 1024, top = wide ? 0 : view.current!.offsetHeight, line = top + (innerHeight - top) / 2;
      let at = 0;
      steps.forEach((s, i) => {
        const r = s.getBoundingClientRect(), hold = Math.min(r.height * 0.25, 160);
        if (line >= r.bottom - hold && i < steps.length - 1) at = i + Math.min(1, (line - (r.bottom - hold)) / (hold * 2));
        else if (line >= r.top + hold) at = i;
      });
      setNow(() => map.current(at));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);

  return (
    <div className={`lg:grid lg:grid-cols-[1fr_1.08fr] ${className}`}>
      <div ref={view} className="sticky top-0 z-10 h-[44svh] border-b border-line bg-bg lg:order-2 lg:h-svh lg:border-0 lg:bg-transparent">
        <Stage3D load={load} value={now} label={label} fallback={fallback} className="h-full max-lg:pt-[70px] max-lg:[&>canvas]:top-[62px] max-lg:[&>canvas]:h-[calc(100%-62px)] lg:[&>canvas]:[mask-image:linear-gradient(90deg,transparent,#000_12%)]" />
      </div>
      <div ref={words} className="lg:order-1">{children}</div>
    </div>
  );
}
