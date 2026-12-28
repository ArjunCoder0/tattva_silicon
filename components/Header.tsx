"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/content";
import Logo from "./Logo";
import { useQuote } from "./Quote";

export default function Header() {
  const path = usePathname();
  const { items } = useQuote();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const f = () => setSolid(scrollY > 24);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!open) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [open]);

  const contact = <Link href="/contact" className="btn btn-gold !min-h-[46px] !px-5">Contact us{items.length > 0 && <span className="rounded bg-navy px-1.5 text-sm leading-6 text-white" aria-label={`${items.length} products in your quote list`}>{items.length}</span>}</Link>;
  // These pages open on a light section, so the header is dark-on-light there until it turns solid.
  const overLight = !solid && !open && /^\/(privacy-policy|terms-of-service)\/?$/.test(path);
  // The Contact page is always dark at the top, also in light mode
  const overDark = !solid && !open && /^\/contact\/?$/.test(path);
  const on = (h: string) => path === h || path.startsWith(h + "/");

  // The solid header is a hair see-through (.995): a fully opaque bar over a 3D canvas made Chrome cut off the canvas's bottom edge.
  return (
    <header data-theme={overLight ? "light" : overDark ? "dark" : undefined} className={`fixed inset-x-0 top-0 z-40 text-ink transition-colors duration-300 ${solid || open ? "border-b border-line bg-bg/[.995]" : "border-b border-transparent bg-gradient-to-b from-bg/85 to-transparent"}`}>
      <div className="wrap flex h-[76px] items-center justify-between gap-6 sm:h-[84px]">
        <Link href="/" aria-label="TattvaSilicon home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={on(n.href) ? "page" : undefined} className={`border-b-2 py-1.5 font-semibold transition-colors ${on(n.href) ? "border-gold" : "border-transparent hover:border-ink/50"}`}>{n.label}</Link>
          ))}
          {contact}
        </nav>
        <button type="button" className="grid size-12 place-items-center lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={open ? "M5 5l14 14M19 5 5 19" : "M3 7h18M3 13h18M3 19h12"} /></svg>
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="wrap panel-in flex h-[calc(100dvh-76px)] flex-col overflow-y-auto pb-8 pt-2 lg:hidden">
          {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-line py-4 font-display text-2xl font-semibold">{n.label}</Link>)}
          <div className="mt-6 grid">{contact}</div>
        </nav>
      )}
    </header>
  );
}
