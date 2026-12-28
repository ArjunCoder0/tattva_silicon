"use client";
import { useEffect, useState, type ReactNode } from "react";

/** Small working demos of the software products, with made-up data. */
const chip = (on: boolean) => `min-h-10 rounded border px-3 font-semibold transition-colors ${on ? "border-[#0b57e3] bg-[#0b57e3] text-white" : "border-[#c3d1e8] bg-white text-navy hover:border-[#0b57e3]"}`;
const Title = ({ children }: { children: ReactNode }) => <b className="block font-display text-base leading-tight">{children}</b>;

const STATES = ["On rent", "Available", "In service"], TONES = ["#0b57e3", "#3aa0ea", "#ffc83d"];
function Fleet() {
  const [cars, set] = useState([0, 1, 2, 0, 1, 0]);
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">{STATES.map((s, i) => { const n = cars.filter((c) => c === i).length; return <div key={s} className="rounded bg-[#eef3fc] p-2.5"><b className="font-display text-2xl leading-none">{n}</b><span className="block">{s}</span><i className="mt-1.5 block h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.max(4, (n / 6) * 100)}%`, background: TONES[i] }} /></div>; })}</div>
      <div className="grid flex-1 grid-cols-2 gap-2">{["Sedan 01", "Sedan 02", "SUV 07", "Van 03", "Pickup 05", "Truck 02"].map((v, i) => <button key={v} type="button" onClick={() => set(cars.map((c, k) => (k === i ? (c + 1) % 3 : c)))} className="flex items-center gap-2.5 rounded border border-[#d5dfef] px-2.5 text-left hover:border-[#0b57e3]"><i className="size-3 shrink-0 rounded-full transition-colors" style={{ background: TONES[cars[i]] }} /><span className="leading-tight"><b className="font-semibold">{v}</b><span className="block text-[#4b5a7c]">{STATES[cars[i]]}</span></span></button>)}</div>
      <p>Tap a vehicle to change its status.</p>
    </div>
  );
}

const GOV: [string, string][] = [["TARS", "Vehicle records matched"], ["SALIK", "Toll trips imported"], ["Traffic fines", "Fines matched to drivers"], ["Parking", "Parking charges imported"], ["Airports", "Airport charges imported"], ["Municipality", "Municipality records updated"]];
function Hub() {
  const [at, setAt] = useState(0), [done, setDone] = useState(true);
  useEffect(() => { if (done) return; const t = setTimeout(() => setDone(true), 1100); return () => clearTimeout(t); }, [done, at]);
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="relative grid flex-1 grid-cols-[1fr_auto_1.3fr] items-center gap-x-10">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none"><path d="M14 50H44" className="route" stroke="#0b57e3" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />{GOV.map((_, i) => <path key={i} d={`M44 50C56 50 54 ${8.4 + i * 16.6} 66 ${8.4 + i * 16.6}`} className={i === at ? "route" : ""} stroke={i === at ? "#0b57e3" : "#cbd8ec"} strokeWidth={i === at ? 3 : 1.5} vectorEffect="non-scaling-stroke" />)}</svg>
        <span className="relative rounded border border-[#c3d1e8] bg-white p-3 text-center font-semibold">Your ERP</span>
        <span className={`relative grid size-14 place-items-center rounded-md font-display font-bold transition-colors ${done ? "bg-navy text-white" : "bg-gold text-navy"}`}>Hub</span>
        <div className="relative grid h-full content-between gap-1">{GOV.map(([s], i) => <button key={s} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setDone(false); }} className={`min-h-9 rounded border px-2 text-left font-semibold leading-tight ${i === at ? "border-[#0b57e3] bg-[#0b57e3] text-white" : "border-[#c3d1e8] bg-white hover:border-[#0b57e3]"}`}>{s}</button>)}</div>
      </div>
      <p aria-live="polite" className="rounded bg-[#eef3fc] px-3 py-2">{done ? <><b className="font-semibold">{GOV[at][0]}:</b> {GOV[at][1]}</> : `Asking ${GOV[at][0]}...`}</p>
    </div>
  );
}

const DISHES: [string, string][] = [["Paneer tikka", "#e2873b"], ["Masala dosa", "#e0b04c"], ["Veg biryani", "#c9973a"], ["Mango lassi", "#ffc83d"]];
function Menu() {
  const [n, set] = useState([1, 0, 0, 0]), [sent, setSent] = useState(false);
  const all = n.reduce((a, b) => a + b, 0);
  const add = (i: number, d: number) => { setSent(false); set(n.map((x, k) => (k === i ? Math.max(0, x + d) : x))); };
  const round = "grid size-10 place-items-center rounded text-lg font-bold leading-none";
  return (
    <div className="mx-auto flex h-full max-w-[330px] flex-col">
      <Title>Table 4</Title>
      {sent ? (
        <div className="panel-in grid flex-1 place-content-center gap-3 text-center" aria-live="polite"><svg viewBox="0 0 48 48" className="mx-auto w-16" fill="none" stroke="#0b57e3" strokeWidth="4"><circle cx="24" cy="24" r="21" /><path d="m14 25 7 7 14-15" /></svg><p className="font-display text-lg font-semibold">The kitchen has your order</p><button type="button" className={chip(false)} onClick={() => { set([0, 0, 0, 0]); setSent(false); }}>Order again</button></div>
      ) : (
        <>
          <div className="flex-1 divide-y divide-[#dfe7f4]">{DISHES.map(([d, c], i) => <div key={d} className="flex items-center gap-3 py-1.5"><i className="size-9 shrink-0 rounded-full border-4 border-[#e3ebf9]" style={{ background: c }} /><span className="flex-1 font-semibold leading-tight">{d}</span>{n[i] > 0 && <><button type="button" aria-label={`Remove one ${d}`} onClick={() => add(i, -1)} className={`${round} bg-[#e3ebf9]`}>−</button><b className="w-3 text-center">{n[i]}</b></>}<button type="button" aria-label={`Add ${d}`} onClick={() => add(i, 1)} className={`${round} bg-gold`}>+</button></div>)}</div>
          <button type="button" disabled={!all} onClick={() => setSent(true)} className="mt-2 min-h-11 rounded bg-[#0b57e3] font-semibold text-white disabled:bg-[#b9c6dd]">{all ? `Order ${all} ${all === 1 ? "item" : "items"}` : "Add a dish to order"}</button>
        </>
      )}
    </div>
  );
}

function Campus() {
  const [tab, setTab] = useState(0), [away, setAway] = useState([4, 11, 17]);
  const [read, setRead] = useState<number[]>([]);
  return (
    <div className="flex h-full flex-col gap-3">
      <div role="group" aria-label="Section" className="flex gap-2">{["Attendance", "Notices"].map((t, i) => <button key={t} type="button" aria-pressed={i === tab} onClick={() => setTab(i)} className={chip(i === tab)}>{t}</button>)}</div>
      {tab === 0 ? (
        <><div className="flex items-end justify-between"><Title>Class of 24 students</Title><b className="font-display text-3xl leading-none">{Math.round(((24 - away.length) / 24) * 100)}%</b></div>
          <div className="grid flex-1 grid-cols-8 gap-1.5">{Array.from({ length: 24 }, (_, i) => { const off = away.includes(i); return <button key={i} type="button" aria-pressed={!off} aria-label={`Student ${i + 1}, ${off ? "absent" : "present"}`} onClick={() => setAway(off ? away.filter((x) => x !== i) : [...away, i])} className={`rounded font-semibold transition-colors ${off ? "bg-gold text-navy" : "bg-[#d8e8fb] hover:bg-[#b9d8f8]"}`}>{i + 1}</button>; })}</div>
          <p>Tap a student to mark them present or absent.</p></>
      ) : (
        <div className="grid flex-1 content-start gap-2">{["Exam timetable is out", "Lab closed on Friday", "Library cards ready"].map((x, i) => <button key={x} type="button" onClick={() => setRead(read.includes(i) ? read.filter((y) => y !== i) : [...read, i])} className="flex min-h-14 items-center gap-3 rounded border border-[#d5dfef] px-3 text-left font-semibold hover:border-[#0b57e3]"><i className={`size-2.5 rounded-full ${read.includes(i) ? "bg-[#d5dfef]" : "bg-[#0b57e3]"}`} /><span className="flex-1">{x}</span><span className="font-normal text-[#4b5a7c]">{read.includes(i) ? "Read" : "New"}</span></button>)}</div>
      )}
    </div>
  );
}

const TABLES = ["customers", "orders", "items", "payments"];
function Backend() {
  const [on, set] = useState(["customers", "orders"]);
  return (
    <div className="grid h-full grid-cols-[1fr_1.35fr] gap-3">
      <div className="flex flex-col gap-2"><Title>Your tables</Title>{TABLES.map((t) => { const y = on.includes(t); return <button key={t} type="button" aria-pressed={y} onClick={() => set(y ? on.filter((x) => x !== t) : TABLES.filter((x) => x === t || on.includes(x)))} className={`${chip(y)} flex-1 text-left`}>{t}</button>; })}</div>
      <div className="flex flex-col overflow-hidden rounded bg-navy p-3.5 font-mono text-[13px] leading-[1.55] text-[#a9d8ff]" aria-live="polite">
        {on.length === 0 && <p>Choose a table to start.</p>}
        {on.map((t) => <div key={t} className="panel-in"><p>GET /{t}</p><p>POST /{t}</p><p>PATCH /{t}/:id</p></div>)}
        {on.length > 0 && <p className="mt-auto pt-1 text-gold">Admin panel: {on.length} {on.length === 1 ? "page" : "pages"}</p>}
      </div>
    </div>
  );
}

const TASKS = ["Send quote", "Book the lab", "Review layout", "Draft syllabus", "Share summary"];
function Board() {
  const [at, set] = useState([0, 0, 1, 1, 2]);
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid flex-1 grid-cols-3 gap-2">{["To do", "Doing", "Done"].map((c, k) => <div key={c} className="rounded bg-[#e9f0fb] p-2"><Title>{c}</Title>{TASKS.map((t, i) => at[i] === k && <button key={t} type="button" onClick={() => set(at.map((x, j) => (j === i ? (x + 1) % 3 : x)))} className={`panel-in mt-2 block min-h-11 w-full rounded bg-white px-2 py-1.5 text-left font-semibold leading-tight shadow-sm hover:ring-2 hover:ring-[#0b57e3] ${k === 2 ? "text-[#4b5a7c] line-through" : ""}`}>{t}</button>)}</div>)}</div>
      <p>Tasks found in one meeting. Tap a task to move it on.</p>
    </div>
  );
}

const STOPS: [string, number, number][] = [["Harbour", 34, 158], ["Old town", 98, 92], ["Lake", 168, 150], ["Viewpoint", 214, 58], ["Beach", 290, 128]];
function Trip() {
  const [on, set] = useState([0, 2, 3]);
  // Shortest route from the first stop, trying every order
  const orders = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x) => orders(l.filter((y) => y !== x)).map((r) => [x, ...r])));
  const far = (r: number[]) => r.slice(1).reduce((s, x, i) => s + Math.hypot(STOPS[x][1] - STOPS[r[i]][1], STOPS[x][2] - STOPS[r[i]][2]), 0);
  const route = on.length ? orders(on.filter((x) => x !== on[0])).map((r) => [on[0], ...r]).reduce((a, b) => (far(b) < far(a) ? b : a)) : [];
  const flip = (i: number) => set(on.includes(i) ? on.filter((x) => x !== i) : [...on, i].sort());
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="relative flex-1 overflow-hidden rounded bg-[#cfe6f5]">
        <svg viewBox="0 0 330 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <path d="M0 60q50-40 110-26t110-20 110 10v176H0z" fill="#8fc3a5" /><path d="M0 104q70-30 130 4t200-14v106H0z" fill="#6aa98a" /><path d="M136 132q34-20 62 4t-8 38-54-42z" fill="#5fb2e4" /><path d="M256 200q6-50 74-74v74z" fill="#f0dca6" /><path d="m190 66 26-40 26 40z" fill="#4d7f77" /><path d="m208 38 8-12 8 12-8 5z" fill="#fff" />
          {route.length > 1 && <path className="route" d={"M" + route.map((i) => `${STOPS[i][1]} ${STOPS[i][2]}`).join("L")} fill="none" stroke="#071433" strokeWidth="3" strokeLinejoin="round" />}
          {STOPS.map(([n, x, y], i) => { const k = route.indexOf(i); return <g key={n} onClick={() => flip(i)} className="cursor-pointer"><circle cx={x} cy={y} r="20" fill="transparent" /><circle cx={x} cy={y} r="11" fill={k < 0 ? "#fff" : "#ffc83d"} stroke="#071433" strokeWidth="2.5" />{k >= 0 && <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#071433">{k + 1}</text>}</g>; })}
        </svg>
      </div>
      <div role="group" aria-label="Stops" className="flex flex-wrap gap-1.5">{STOPS.map(([n], i) => <button key={n} type="button" aria-pressed={on.includes(i)} onClick={() => flip(i)} className={`${chip(on.includes(i))} !px-2.5`}>{n}</button>)}</div>
    </div>
  );
}

const demos: Record<string, () => ReactNode> = { "autowin-erp": Fleet, "uae-integration-hub": Hub, menuza: Menu, gdms: Campus, flowpro: Backend, autodrop: Board, voyageverse: Trip };
export default function SoftwareDemo({ slug, name }: { slug: string; name: string }) {
  const Demo = demos[slug];
  return (
    <div className="rounded-md bg-[#0d2a63] p-3 sm:p-5">
      <div className="mx-auto max-w-[560px] overflow-hidden rounded-lg border-[6px] border-[#071433] bg-white text-sm leading-snug text-navy">
        <div className="flex items-center justify-between bg-[#071433] px-2.5 pb-2 pt-1 text-[13px] text-white"><b className="font-display font-semibold">{name}</b><span className="text-[#a9b8d8]">Demo with sample data</span></div>
        <div className="h-[330px] p-3">{Demo && <Demo />}</div>
      </div>
    </div>
  );
}
