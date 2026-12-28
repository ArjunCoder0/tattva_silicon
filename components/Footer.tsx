"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { company, nav, services } from "@/lib/content";
import Go from "./Go";
import Logo from "./Logo";

function ThemeSwitch() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.dataset.theme === "light"), []);
  const flip = () => {
    const t = light ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("ts-theme", t); } catch {}
    setLight(!light);
  };
  return <button type="button" onClick={flip} className="min-h-11 rounded border border-line px-3.5 text-[15px] font-semibold hover:border-sky">{light ? "Dark mode" : "Light mode"}</button>;
}

export default function Footer() {
  const home = usePathname() === "/";
  const col = "flex flex-col items-start gap-0.5 [&_a]:py-1.5 [&_a]:text-soft [&_a:hover]:text-ink";
  return (
    <footer className={`relative z-10 border-t border-line ${home ? "bg-bg/85" : "bg-raise"}`}>
      <div className="wrap grid gap-x-10 gap-y-10 py-14 max-sm:grid-cols-2 max-sm:gap-x-6 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.5fr_1fr]">
        <div className="max-sm:col-span-2">
          <Logo />
          <p className="mt-5 text-soft">{company.legal}<br />{company.address.map((l) => <span key={l} className="block">{l}</span>)}</p>
          <a className="link mt-3 inline-block py-1" href={`mailto:${company.email}`}>{company.email}</a>
        </div>
        <nav aria-label="Pages" className={col}><h2 className="mb-2 text-lg">Company</h2><Link href="/">Home</Link>{nav.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}<Link href="/contact">Contact us</Link></nav>
        <nav aria-label="Services" className={col}><h2 className="mb-2 text-lg">Services</h2>{services.map((s) => <Link key={s.id} href={`/services#${s.id}`} className="leading-snug">{s.name}</Link>)}</nav>
        <nav aria-label="Academy" className={col}><h2 className="mb-2 text-lg">Academy</h2><Go href={company.courses}>Browse courses</Go><Go href="https://edu.tattvasilicon.com/login/signup.php">Create an account</Go><Go href="https://edu.tattvasilicon.com/">Academy home</Go></nav>
      </div>
      <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pb-24 pt-5 text-[15px] text-soft sm:pb-8 sm:pr-44">
        <span>© {new Date().getFullYear()} {company.legal}</span>
        <Link href="/privacy-policy" className="py-2 hover:text-ink">Privacy policy</Link>
        <Link href="/terms-of-service" className="py-2 hover:text-ink">Terms of service</Link>
        <span className="sm:ml-auto"><ThemeSwitch /></span>
      </div>
    </footer>
  );
}
