"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { product } from "@/lib/content";

type Quote = { items: string[]; toggle(slug: string): void; clear(): void };
const Ctx = createContext<Quote>({ items: [], toggle() {}, clear() {} });
export const useQuote = () => useContext(Ctx);
const KEY = "ts-quote";

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<string[]>([]);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); if (Array.isArray(v)) setItems(v.filter((s) => product(s))); } catch {}
  }, []);
  const save = (v: string[]) => { setItems(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  return <Ctx.Provider value={{ items, toggle: (s) => save(items.includes(s) ? items.filter((x) => x !== s) : [...items, s]), clear: () => save([]) }}>{children}</Ctx.Provider>;
}

export function QuoteButton({ slug, className = "" }: { slug: string; className?: string }) {
  const { items, toggle } = useQuote();
  const on = items.includes(slug);
  return <button type="button" aria-pressed={on} onClick={() => toggle(slug)} className={`btn ${on ? "btn-line" : "btn-blue"} ${className}`}>{on ? "Added to quote ✓" : "Add to quote"}</button>;
}
