"use client";
import { useEffect, useRef, useState } from "react";
import { answers } from "@/lib/content";
import Go from "./Go";

type Msg = { me?: boolean; text: string; links?: [string, string][] };
const hello: Msg = { text: "Hello. Pick a question or type your own. I give set answers, and our team handles the rest." };

/** Finds the set answer that shares the most words with the question. */
export function reply(text: string): Msg {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const best = answers.map((a) => ({ a, n: words.filter((w) => a.match.split(" ").includes(w)).length })).sort((x, y) => y.n - x.n)[0];
  return best.n ? { text: best.a.a, links: best.a.links } : { text: "I don't have an answer for that. Send it to our team and they will reply by email.", links: [["Contact us", "/contact"]] };
}

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<Msg[]>([hello]);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null), end = useRef<HTMLDivElement>(null), opener = useRef<HTMLButtonElement>(null);
  const ask = (q: string) => { if (q.trim()) { setLog((l) => [...l, { me: true, text: q.trim() }, reply(q)]); setText(""); } };
  const close = () => { setOpen(false); opener.current?.focus(); };
  useEffect(() => { if (open && matchMedia("(hover: hover)").matches) input.current?.focus(); }, [open]);
  useEffect(() => { const box = end.current?.parentElement; if (box && log.length > 1) box.scrollTop = box.scrollHeight; }, [log, open]);
  const asked = log.filter((m) => m.me).map((m) => m.text);

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <section role="dialog" aria-label="Assistant" onKeyDown={(e) => e.key === "Escape" && close()} className="panel-in absolute bottom-0 right-0 flex h-[min(600px,calc(100dvh-32px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-line bg-raise shadow-2xl">
          <header className="flex items-center justify-between border-b border-line py-2 pl-5 pr-2">
            <h2 className="text-lg">Ask TattvaSilicon</h2>
            <button type="button" onClick={close} aria-label="Close assistant" className="grid size-11 place-items-center"><svg viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth="2"><path d="M3 3l10 10M13 3 3 13" /></svg></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-base leading-snug" aria-live="polite">
            {log.map((m, i) => (
              <div key={i} className={m.me ? "ml-10 w-fit justify-self-end rounded-md bg-[#0b57e3] px-4 py-2.5 text-white" : "mr-6 rounded-md bg-bg px-4 py-3"}>
                {m.text}
                {m.links && <span className="mt-2 flex flex-col items-start gap-1">{m.links.map(([l, h]) => <Go key={h} href={h} arrow className="link inline-flex min-h-9 items-center gap-2" onClick={() => setOpen(false)}>{l}</Go>)}</span>}
              </div>
            ))}
            <div className="flex flex-col items-start gap-2 pt-1">
              {answers.filter((a) => !asked.includes(a.q)).slice(0, log.length > 1 ? 3 : 7).map((a) => <button key={a.q} type="button" onClick={() => ask(a.q)} className="min-h-10 rounded border border-line px-3 py-1.5 text-left font-medium hover:border-sky">{a.q}</button>)}
            </div>
            <div ref={end} />
          </div>
          <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label htmlFor="ask" className="sr-only">Your question</label>
            <input id="ask" ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" autoComplete="off" className="field" />
            <button className="btn btn-blue !px-4">Ask</button>
          </form>
        </section>
      )}
      {!open && (
        <button ref={opener} type="button" onClick={() => setOpen(true)} className="flex min-h-[52px] items-center gap-2.5 rounded-md bg-[#0b57e3] px-4 font-semibold text-white shadow-lg hover:bg-[#2f7bff]">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d="M4 4h16v12h-9l-5 4v-4H4z" /><path d="M8.5 10h.01M12 10h.01M15.5 10h.01" strokeWidth="2.6" strokeLinecap="round" /></svg>
          <span className="max-sm:sr-only">Ask us</span>
        </button>
      )}
    </div>
  );
}
