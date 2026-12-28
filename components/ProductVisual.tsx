import type { ReactNode } from "react";
import { asset } from "@/lib/asset";
import type { Product } from "@/lib/content";

/** Where each IP block sits on the die picture, in percent: left, top, width, height. */
const dieArea: Record<string, [number, number, number, number]> = {
  "ai-accelerator-ip": [32, 30, 38, 40],
  "memory-controller-ip": [87, 5, 9.5, 90],
  "connectivity-ip": [4, 5, 9, 90],
  "power-management-ip": [14, 68, 36, 27],
};
const photo: Record<string, [string, string]> = {
  "humanoid-robotics-platform": ["/images/humanoid.jpg", "Upper body of a humanoid robot on a workbench"],
  "iot-automation-devices": ["/images/board.jpg", "Circuit board with a processor, memory and power parts"],
};

const Bar = ({ w, c = "bg-[#c9d6ec]", h = "h-2" }: { w: string; c?: string; h?: string }) => <i className={`block rounded-full ${h} ${c}`} style={{ width: w }} />;
const T = ({ children }: { children: ReactNode }) => <b className="block font-display text-[15px] leading-tight text-navy">{children}</b>;
const Pill = ({ children, on }: { children: ReactNode; on?: boolean }) => <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${on ? "bg-gold text-navy" : "bg-[#e3ebf9] text-navy"}`}>{children}</span>;

const screens: Record<string, ReactNode> = {
  "autowin-erp": (
    <div className="grid h-full grid-cols-[1fr_1.5fr] gap-3">
      <div className="space-y-2.5"><T>Fleet today</T>{[["On rent", "72%", "bg-[#0b57e3]"], ["Available", "18%", "bg-[#3aa0ea]"], ["In service", "10%", "bg-gold"]].map(([l, w, c]) => <div key={l} className="space-y-1 text-[11px] text-navy">{l}<div className="rounded-full bg-[#e3ebf9]"><Bar w={w} c={c} h="h-2.5" /></div></div>)}</div>
      <div className="space-y-1.5"><T>Vehicles</T>{["Sedan", "SUV", "Van", "Pickup", "Truck"].map((v, i) => <div key={v} className="flex items-center gap-2 rounded bg-[#f0f4fc] px-2 py-1.5 text-[11px] text-navy"><svg viewBox="0 0 24 12" className="w-6 fill-[#0b57e3]"><path d={i > 1 ? "M1 1h13v8H1zM15 3h4l4 3v3h-8z" : "M1 7l3-1 3-4h8l4 4 4 1v3H1z"} /><circle cx="6" cy="10" r="2" className="fill-navy" /><circle cx="18" cy="10" r="2" className="fill-navy" /></svg><span className="flex-1">{v}</span><Pill on={i === 2}>{["On rent", "Available", "In service", "On rent", "On rent"][i]}</Pill></div>)}</div>
    </div>
  ),
  "uae-integration-hub": (
    <div className="relative grid h-full grid-cols-3 place-items-center text-[11px] font-semibold text-navy">
      <svg viewBox="0 0 300 180" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" stroke="#3aa0ea" strokeWidth="1.6">{[24, 57, 90, 123, 156].map((y) => <path key={y} className="route" d={`M150 90C200 90 200 ${y} 250 ${y}`} />)}<path className="route" d="M50 90h100" /></svg>
      <div className="relative rounded border border-[#c9d6ec] bg-white p-2.5 text-center">Your<br />ERP</div>
      <div className="relative grid size-16 place-items-center rounded-md bg-navy text-white">Hub</div>
      <div className="relative flex h-full w-full flex-col justify-between">{["TARS", "SALIK", "Parking", "Airports", "Municipality"].map((s) => <span key={s} className="rounded bg-[#e3ebf9] px-2 py-1.5 text-center">{s}</span>)}</div>
    </div>
  ),
  menuza: (
    <div className="flex h-full items-stretch justify-center gap-4">
      <div className="grid w-2/5 place-content-center gap-2 rounded bg-navy p-3 text-center text-[11px] font-semibold text-white"><svg viewBox="0 0 21 21" className="mx-auto w-20 rounded-sm bg-white fill-navy p-1">{[[0, 0], [14, 0], [0, 14]].map(([x, y]) => <path key={`${x}${y}`} fillRule="evenodd" d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}h5v5h-5zM${x + 2} ${y + 2}h3v3h-3z`} />)}{Array.from({ length: 90 }, (_, i) => [(i * 7) % 21, (i * 11 + (i >> 3)) % 21]).filter(([x, y]) => !((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12))).map(([x, y], i) => <rect key={i} x={x} y={y} width="1" height="1" />)}</svg>Scan to order</div>
      <div className="w-[46%] rounded-xl border-4 border-navy bg-white p-2.5 text-[11px] text-navy"><T>Menu</T>{["Paneer tikka", "Masala dosa", "Veg biryani"].map((d, i) => <div key={d} className="mt-2 flex items-center gap-2"><i className="size-7 shrink-0 rounded-full border-4 border-[#e3ebf9]" style={{ background: ["#e2873b", "#e0b04c", "#c9973a"][i] }} /><span className="flex-1 font-medium leading-tight">{d}</span><b className="grid size-5 place-items-center rounded bg-gold">+</b></div>)}<div className="mt-3 rounded bg-[#0b57e3] py-1.5 text-center font-semibold text-white">Order and pay</div></div>
    </div>
  ),
  gdms: (
    <div className="grid h-full grid-cols-[.8fr_2fr] gap-3 text-[11px] text-navy">
      <div className="space-y-1.5 rounded bg-navy p-2.5 text-white">{["Students", "Staff", "Courses", "Records", "Notices"].map((s, i) => <div key={s} className={`rounded px-2 py-1 ${i ? "" : "bg-white/20 font-semibold"}`}>{s}</div>)}</div>
      <div><T>Students</T><b className="font-display text-3xl">1,400+</b><div className="mt-2 grid grid-cols-7 gap-1">{Array.from({ length: 28 }, (_, i) => <i key={i} className={`h-4 rounded-sm ${[5, 12, 19].includes(i) ? "bg-gold" : i % 7 > 4 ? "bg-[#e3ebf9]" : "bg-[#3aa0ea]"}`} />)}</div><p className="mt-1.5">Attendance this month</p></div>
    </div>
  ),
  flowpro: (
    <div className="grid h-full grid-cols-2 gap-3 text-[11px] text-navy">
      <div className="relative">{[["customers", 0, 0], ["orders", 46, 38], ["items", 4, 74]].map(([n, x, y]) => <div key={n} className="absolute w-[54%] overflow-hidden rounded border border-[#9fb9e4] bg-white" style={{ left: `${x}%`, top: `${y}%` }}><b className="block bg-navy px-2 py-1 text-white">{n}</b><div className="space-y-1 p-1.5"><Bar w="80%" h="h-1.5" /><Bar w="55%" h="h-1.5" /></div></div>)}<svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" stroke="#0b57e3" strokeWidth="1"><path d="M54 12h18v26M46 52H30v22" vectorEffect="non-scaling-stroke" /></svg></div>
      <div className="space-y-2 rounded bg-navy p-3 font-mono text-[10.5px] leading-snug text-[#a9d8ff]"><p>GET /customers</p><p>POST /orders</p><p>GET /orders/:id</p><p>PATCH /items/:id</p><p className="text-gold">Admin panel ready</p></div>
    </div>
  ),
  autodrop: (
    <div className="grid h-full grid-cols-[1fr_1fr_1fr] gap-2.5 text-[11px] text-navy">{[["To do", ["Send quote", "Book the lab"]], ["Doing", ["Review layout", "Draft syllabus"]], ["Done", ["Share summary"]]].map(([t, l], i) => <div key={t as string} className="rounded bg-[#eaf0fb] p-2"><T>{t}</T>{(l as string[]).map((x) => <div key={x} className={`mt-2 space-y-1.5 rounded bg-white p-2 font-medium ${i === 1 ? "border-l-4 border-gold" : ""}`}>{x}<Bar w="70%" h="h-1.5" /></div>)}</div>)}</div>
  ),
  voyageverse: (
    <div className="relative h-full overflow-hidden rounded bg-[#d9ebf7] text-[11px] font-semibold text-navy">
      <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full"><path d="M0 120 60 62l34 34 52-70 62 78 40-40 72 62v64H0z" fill="#8fb6d6" /><path d="m146 26 24 30-16 6-10-9-18 6z" fill="#fff" /><path d="M0 150c70-34 130 20 200-8s90-10 120-14v62H0z" fill="#3f7d6a" /><path className="route" d="M30 164C80 120 120 176 170 138s70-60 116-60" fill="none" stroke="#071433" strokeWidth="2.5" />{[[30, 164], [170, 138], [286, 78]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#ffc83d" stroke="#071433" strokeWidth="2.5" />)}</svg>
      <div className="absolute right-3 top-3 space-y-1.5"><p className="rounded bg-white px-2.5 py-1.5">Day 1: Drive to the valley</p><p className="rounded bg-white px-2.5 py-1.5">Day 2: Ridge walk</p></div>
    </div>
  ),
};

/** Picture for a product: a place on the die, a photo, or a drawn screen. */
export default function ProductVisual({ p, className = "aspect-[4/3]" }: { p: Product; className?: string }) {
  const area = dieArea[p.slug];
  if (area) {
    const [l, t, w, h] = area;
    return (
      <div className={`relative overflow-hidden rounded-md bg-[#0b1020] ${className}`} role="img" aria-label={`Illustration of a chip die with the ${p.name.replace(" IP", "")} area lit`}>
        <div className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rotate-[-14deg]">
          <img src={asset("/images/die.jpg")} alt="" loading="lazy" className="size-full brightness-[.42] saturate-[.6]" />
          <div className="absolute inset-0" style={{ clipPath: `inset(${t}% ${100 - l - w}% ${100 - t - h}% ${l}%)` }}><img src={asset("/images/die.jpg")} alt="" loading="lazy" className="size-full brightness-[1.35] saturate-[1.25]" /></div>
          <i className="absolute border-2 border-gold" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }} />
        </div>
      </div>
    );
  }
  if (photo[p.slug]) return <img src={asset(photo[p.slug][0])} alt={photo[p.slug][1]} loading="lazy" className={`w-full rounded-md object-cover ${className}`} />;
  return (
    <div className={`grid place-items-center overflow-hidden rounded-md bg-[#0d2a63] ${className}`} role="img" aria-label={`Illustration of the ${p.name} screen`}>
      <div className="w-[84%] max-w-[470px] [perspective:1200px]" aria-hidden>
        <div className="rounded-lg bg-[#071433] p-2 shadow-[0_30px_50px_-18px_#020716] [transform:rotateX(10deg)_rotateY(-14deg)_rotateZ(2deg)]"><div className="h-[236px] rounded bg-white p-3.5">{screens[p.slug]}</div></div>
      </div>
    </div>
  );
}
