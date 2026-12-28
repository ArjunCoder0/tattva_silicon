"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { company, locations, nav, services } from "@/lib/content";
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

const groups: { name: string; links: [string, string][] }[] = [
  { name: "Company", links: [["Home", "/"], ...nav.map((n): [string, string] => [n.label, n.href]), ["Contact us", "/contact"]] },
  { name: "Services", links: services.map((s) => [s.name, `/services#${s.id}`]) },
  { name: "Academy", links: [["Browse courses", company.courses], ["Create an account", "https://edu.tattvasilicon.com/login/signup.php"], ["Academy home", company.academy], ["Training for teams and campuses", "/training#universities"]] },
];
const countries = [...new Set(locations.map((l) => l.country))].map((c) => ({ name: c, cities: locations.filter((l) => l.country === c).map((l) => l.city) }));

/** One heading with its links: always open from tablets up, opened by a tap on phones. */
function Group({ name, children }: { name: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-line max-sm:border-b">
      <h2 className="text-[1.05rem] max-sm:hidden">{name}</h2>
      <h2 className="text-lg sm:hidden"><button type="button" aria-expanded={open} aria-controls={`foot-${name}`} onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between text-left">{name}<svg viewBox="0 0 16 16" aria-hidden className={`size-4 text-sky transition-transform duration-300 ${open ? "rotate-45" : ""}`} stroke="currentColor" strokeWidth="2"><path d="M8 2v12M2 8h12" /></svg></button></h2>
      <div id={`foot-${name}`} className={`grid transition-[grid-template-rows,visibility] duration-300 sm:!visible sm:mt-3 sm:block ${open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}><div className="overflow-hidden max-sm:[&>*]:pb-4">{children}</div></div>
    </div>
  );
}

export default function Footer() {
  const home = usePathname() === "/";
  return (
    <footer className={`relative z-10 border-t border-line ${home ? "bg-bg/85" : "bg-raise"}`}>
      <div className="wrap flex flex-col gap-x-10 gap-y-6 pb-9 pt-12 lg:flex-row lg:items-center lg:justify-between lg:pt-14">
        <div>
          <Logo />
          <p className="mt-4 max-w-[34em] text-soft">Chips, machines and software, and the training to build them. From Navi Mumbai to the world.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <a className="link inline-flex min-h-11 items-center text-lg" href={`mailto:${company.email}`}>{company.email}</a>
          <Link href="/contact" className="btn btn-gold">Contact us</Link>
        </div>
      </div>
      <div className="wrap"><div className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10 sm:py-11 lg:grid-cols-4">
        {groups.map((g) => (
          <Group key={g.name} name={g.name}><ul>{g.links.map(([label, href]) => <li key={href}><Go href={href} className="block py-2 text-[16px] leading-snug text-soft hover:text-ink sm:py-1.5">{label}</Go></li>)}</ul></Group>
        ))}
        <Group name="Offices">
          <div>
            <address className="py-1.5 not-italic leading-snug text-soft"><b className="font-semibold text-ink">Headquarters</b>{company.address.map((l) => <span key={l} className="mt-0.5 block">{l}</span>)}</address>
            <dl className="mt-2 grid gap-2 leading-snug">{countries.map((c) => <div key={c.name}><dt className="inline font-semibold">{c.name}: </dt><dd className="inline text-soft">{c.cities.join(", ")}</dd></div>)}</dl>
            <Link href="/contact#locations" className="link mt-2 inline-block py-1.5">See them on the Earth</Link>
          </div>
        </Group>
      </div></div>
      {/* The space at the end keeps the last row clear of the "Ask us" button */}
      <div className="wrap"><div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-7 pt-6 text-[15px] text-soft max-sm:pb-24 sm:border-t sm:border-line sm:pr-40">
        <span className="max-sm:w-full">© {new Date().getFullYear()} {company.legal}</span>
        <Link href="/privacy-policy" className="py-2 hover:text-ink">Privacy policy</Link>
        <Link href="/terms-of-service" className="py-2 hover:text-ink">Terms of service</Link>
        {company.social.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener" className="py-2 hover:text-ink">{s.name}</a>)}
        <span className="sm:ml-auto"><ThemeSwitch /></span>
      </div></div>
    </footer>
  );
}
