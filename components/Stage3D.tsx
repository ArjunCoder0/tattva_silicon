"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { MakeModel, StageHandle } from "@/lib/stage";

type Props<V> = {
  /** Loads the scene. Define it outside the component, so that it stays the same function. */
  load: () => Promise<MakeModel<V>>;
  /** What the scene shows now. */
  value: V;
  /** Called with the id of a part the visitor taps. */
  onPick?: (id: string) => void;
  label: string;
  className?: string;
  /** Shown while loading, and kept if the device cannot draw 3D. */
  fallback?: ReactNode;
  /** Labels over the scene. Mark each with data-at="id" and place it from the scene. */
  children?: ReactNode;
};

/** A live 3D view. It loads when it comes near the screen and rests when it is out of sight. */
export default function Stage3D<V>({ load, value, onPick, label, className = "", fallback, children }: Props<V>) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const handle = useRef<StageHandle<V> | null>(null);
  const latest = useRef({ value, onPick });
  latest.current = { value, onPick };
  const [state, setState] = useState<"wait" | "on" | "off">("wait");

  useEffect(() => { handle.current?.set(value); }, [value]);
  useEffect(() => {
    const root = document.documentElement;
    let gone = false, begun = false, near = false;
    const run = () => (near && !document.hidden ? handle.current?.start() : handle.current?.stop());
    const theme = () => handle.current?.theme(root.dataset.theme === "light");
    const themes = new MutationObserver(theme);
    const size = new ResizeObserver(() => handle.current?.resize());

    const begin = async () => {
      try {
        const [{ createStage }, make] = await Promise.all([import("@/lib/stage"), load(), document.fonts?.load('700 92px "Red Hat Display Variable"').catch(() => null)]);
        if (gone) return;
        handle.current = createStage(canvas.current!, overlay.current!, make, matchMedia("(prefers-reduced-motion: reduce)").matches, (id) => latest.current.onPick?.(id));
      } catch (e) {
        console.warn("3D view not available", e);
        if (!gone) setState("off");
        return;
      }
      handle.current.resize();
      theme();
      handle.current.set(latest.current.value);
      themes.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      size.observe(canvas.current!);
      setState("on");
      run();
    };
    const see = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near && !begun) { begun = true; begin(); }
      run();
    }, { rootMargin: "200px" });
    see.observe(box.current!);
    document.addEventListener("visibilitychange", run);
    return () => {
      gone = true;
      see.disconnect();
      themes.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", run);
      handle.current?.dispose();
      handle.current = null;
    };
  }, [load]);

  return (
    <div ref={box} className={`relative ${className}`}>
      {state !== "on" && fallback}
      <canvas ref={canvas} role="img" aria-label={label} className={`absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-700 ${state === "on" ? "opacity-100" : "opacity-0"}`} />
      <div ref={overlay} className={`pointer-events-none absolute inset-0 overflow-hidden ${state === "on" ? "" : "hidden"}`}>{children}</div>
    </div>
  );
}
