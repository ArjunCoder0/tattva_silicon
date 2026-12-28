"use client";
import { useEffect, useState } from "react";
import { news } from "@/lib/content";
import Go from "./Go";

/** Rolling news line. Stops while hovered or focused, or with the pause button. */
export default function News() {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  const [hold, setHold] = useState(false);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false); }, []);
  useEffect(() => {
    if (!play || hold) return;
    const t = setInterval(() => setI((n) => (n + 1) % news.length), 5000);
    return () => clearInterval(t);
  }, [play, hold]);
  return (
    <section aria-label="News" className="border-y border-line bg-bg/85" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="wrap flex min-h-16 items-center gap-3 py-2 sm:max-2xl:!pr-40">
        <strong className="rounded-sm bg-gold px-2.5 py-0.5 text-[15px] text-navy">News</strong>
        <div className="min-w-0 flex-1"><Go key={i} href={news[i].href} className="news-item block font-medium leading-snug hover:underline">{news[i].text}</Go></div>
        <button type="button" onClick={() => setPlay(!play)} aria-label={play ? "Pause news" : "Play news"} className="grid size-11 shrink-0 place-items-center">
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor"><path d={play ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} /></svg>
        </button>
        <button type="button" onClick={() => setI((i + 1) % news.length)} aria-label="Next news item" className="-ml-3 hidden size-11 shrink-0 place-items-center sm:grid">
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5.5 2.5 5.5 5.5-5.5 5.5" /></svg>
        </button>
      </div>
    </section>
  );
}
