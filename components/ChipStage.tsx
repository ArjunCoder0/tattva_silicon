"use client";
import { useEffect, useRef, useState } from "react";
import type { ChipScene } from "@/lib/chipScene";
import { asset } from "@/lib/asset";

/** Fixed 3D chip behind the homepage. Follows the sections marked with data-chip="0..6". */
export default function ChipStage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    let scene: ChipScene | null = null;
    let gone = false;
    const root = document.documentElement;

    const stopAt = () => {
      const mid = innerHeight / 2;
      const marks = [...document.querySelectorAll<HTMLElement>("[data-chip]")].map((s) => {
        const r = s.getBoundingClientRect();
        // The span over which this section is being read, so the chip holds still while it is.
        const pad = Math.min(r.height * 0.3, innerHeight * 0.3);
        return { n: Number(s.dataset.chip), a: r.top + pad, b: r.bottom - pad };
      });
      for (let i = 0; i < marks.length; i++) {
        if (mid < marks[i].a) {
          if (!i) return marks[0].n;
          const p = marks[i - 1];
          return p.n + ((mid - p.b) / (marks[i].a - p.b)) * (marks[i].n - p.n);
        }
        if (mid <= marks[i].b) return marks[i].n;
      }
      return marks.at(-1)?.n ?? 0;
    };
    const onScroll = () => scene?.set(stopAt());
    const onSize = () => { scene?.resize(); onScroll(); };
    const onHide = () => (document.hidden ? scene?.stop() : scene?.start());
    const theme = new MutationObserver(() => scene?.theme(root.dataset.theme === "light"));

    (async () => {
      const [{ createChipScene }] = await Promise.all([import("@/lib/chipScene"), document.fonts?.load('700 92px "Red Hat Display Variable"').catch(() => null)]);
      if (gone) return;
      try {
        scene = createChipScene(el, matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch {
        return; // No WebGL: the still picture stays.
      }
      scene.theme(root.dataset.theme === "light");
      scene.resize();
      scene.set(stopAt(), true);
      scene.start();
      setReady(true);
      theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onSize);
      document.addEventListener("visibilitychange", onHide);
    })();
    return () => {
      gone = true;
      theme.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onSize);
      document.removeEventListener("visibilitychange", onHide);
      scene?.dispose();
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 h-lvh overflow-hidden bg-bg">
      {!ready && <img src={asset("/images/chip-poster.jpg")} alt="" className="absolute inset-0 h-full w-full object-cover light:hidden max-lg:object-[72%_50%]" />}
      <canvas ref={ref} className={`h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
