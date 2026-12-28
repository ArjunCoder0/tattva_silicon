"use client";
import { useState } from "react";

/** A working full adder. Switch the inputs and follow the signal; tap a gate to see what it does. */
const about = {
  "xor1": ["XOR", "is on when its two inputs are different. This one adds A and B."],
  "xor2": ["XOR", "is on when its two inputs are different. This one adds the carry and gives the sum."],
  "and1": ["AND", "is on only when both inputs are on. This one finds a carry from A and B."],
  "and2": ["AND", "is on only when both inputs are on. This one finds a carry from the earlier digit."],
  "or": ["OR", "is on when either input is on. It passes on whichever carry was found."],
} as const;
type GateId = keyof typeof about;

export default function AdderLab() {
  const [[a, b, c], set] = useState([true, false, true]);
  const [gate, setGate] = useState<GateId>("xor1");
  const x = a !== b, s = x !== c, g1 = a && b, g2 = x && c, out = g1 || g2;
  const total = +a + +b + +c;
  const wire = (on: boolean, d: string) => <g key={d} fill="none" strokeLinejoin="round" strokeWidth="4"><path d={d} className={`transition-[stroke] duration-300 ${on ? "stroke-gold" : "stroke-[#2a4a86] light:stroke-[#a9bcdd]"}`} />{on && <path d={d} className="signal" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}</g>;
  const input = (i: number, name: string, y: number, on: boolean) => {
    const flip = () => set(([p, q, r]) => [i === 0 ? !p : p, i === 1 ? !q : q, i === 2 ? !r : r]);
    return (
      <g role="switch" aria-checked={on} aria-label={`Input ${name}`} tabIndex={0} onClick={flip} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } }} className="cursor-pointer">
        <rect x="0" y={y - 36} width="116" height="72" fill="transparent" />
        <text x="0" y={y + 8} fontSize="24" fontWeight="700" className="fill-ink font-display">{name}</text>
        <rect x="34" y={y - 20} width="74" height="40" rx="20" className={`transition-colors duration-200 ${on ? "fill-gold" : "fill-[#2a4a86] light:fill-[#a9bcdd]"}`} />
        <circle cx={on ? 88 : 54} cy={y} r="15" fill={on ? "#071433" : "#fff"} className="transition-all duration-200" />
        <text x={on ? 53 : 89} y={y + 7} fontSize="18" fontWeight="700" textAnchor="middle" fill={on ? "#071433" : "#fff"}>{on ? 1 : 0}</text>
      </g>
    );
  };
  const body = (id: GateId, px: number, py: number, on: boolean, d: string, extra?: string) => (
    <g transform={`translate(${px} ${py})`} role="button" tabIndex={0} aria-label={`${about[id][0]} gate`} aria-pressed={gate === id} onClick={() => setGate(id)} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setGate(id); } }} className="cursor-pointer">
      <path d={d} strokeWidth={gate === id ? 4.5 : 3} className={`transition-colors duration-200 ${on ? "fill-[#0b57e3]" : "fill-raise"} ${gate === id ? "stroke-gold" : "stroke-sky"}`} />
      {extra && <path d={extra} fill="none" strokeWidth={gate === id ? 4.5 : 3} className={gate === id ? "stroke-gold" : "stroke-sky"} />}
      <text x="36" y="37" fontSize="17" fontWeight="700" textAnchor="middle" className={on ? "fill-white" : "fill-ink"}>{about[id][0]}</text>
    </g>
  );
  const OR = "M0 0Q14 30 0 60Q50 62 78 30Q50 -2 0 0Z", BACK = "M-11 0Q3 30 -11 60", AND = "M0 0H40A30 30 0 0 1 40 60H0Z";
  const lamp = (name: string, y: number, on: boolean) => (
    <g><circle cx="634" cy={y} r="38" fill="#ffc83d" opacity={on ? 0.22 : 0} className="transition-opacity duration-300" /><circle cx="634" cy={y} r="24" strokeWidth="3" className={`transition-colors duration-300 ${on ? "fill-gold stroke-white" : "fill-raise stroke-line"}`} /><text x="634" y={y + 8} textAnchor="middle" fontSize="22" fontWeight="700" className={on ? "fill-[#071433]" : "fill-soft"}>{on ? 1 : 0}</text><text x="634" y={name === "Sum" ? y - 38 : y + 50} textAnchor="middle" fontSize="19" fontWeight="650" className="fill-ink font-display">{name}</text></g>
  );
  return (
    <div className="px-5 lg:pl-6 lg:pr-[clamp(20px,4vw,56px)]">
      <div className="rounded-md border border-line bg-raise/70 p-4 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h2 className="h-sub">A working adder. Flip its switches.</h2><p aria-live="polite" className="font-display text-xl font-bold tabular-nums">{+a} + {+b} + {+c} = {total}</p></div>
        <svg viewBox="-4 14 690 398" className="mt-3 block w-full select-none" role="group" aria-label="Full adder circuit">
          {wire(a, "M112 80H200")}{wire(a, "M150 80V262H400")}{wire(b, "M112 180H176V108H200")}{wire(b, "M176 180V292H400")}
          {wire(x, "M284 94H400")}{wire(x, "M330 94V182H400")}
          {wire(c, "M112 350H364V124H400")}{wire(c, "M364 210H400")}
          {wire(s, "M484 109H610")}{wire(g2, "M476 196H510V262H524")}{wire(g1, "M476 278H524")}{wire(out, "M604 271H634V290")}
          {[[150, 80, a], [176, 180, b], [330, 94, x], [364, 210, c]].map(([px, py, on]) => <circle key={`${px}`} cx={px as number} cy={py as number} r="6" className={on ? "fill-gold" : "fill-[#2a4a86] light:fill-[#a9bcdd]"} />)}
          {body("xor1", 206, 64, x, OR, BACK)}{body("xor2", 406, 79, s, OR, BACK)}{body("and2", 406, 166, g2, AND)}{body("and1", 406, 248, g1, AND)}{body("or", 526, 241, out, OR)}
          {input(0, "A", 80, a)}{input(1, "B", 180, b)}{input(2, "C", 350, c)}
          {lamp("Sum", 109, s)}{lamp("Carry", 330, out)}
        </svg>
        <p className="mt-2 min-h-[3.2em] border-t border-line pt-4 text-soft" aria-live="polite"><b className="font-semibold text-ink">{about[gate][0]}</b> {about[gate][1]}</p>
      </div>
    </div>
  );
}
