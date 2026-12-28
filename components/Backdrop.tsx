/** Soft blue light and faint circuit lines behind the 3D graphics. Quiet on purpose: edit --glow and --circuit in app/globals.css. */
const W = 1400, H = 900;
let seed = 23;
const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const step = (v: number) => Math.round(v / 14) * 14;
// Bundles of lines that run straight, turn at 45 degrees and end in a pad, like the ones on a board
const lines = Array.from({ length: 11 }, (_, b) => {
  const n = 2 + Math.floor(r() * 4), x = step((b % 4) * 370 + r() * 160 - 120), y = step(60 + Math.floor(b / 4) * 290 + r() * 120), a = step(140 + r() * 200), d = step(56 + r() * 130) * (r() > 0.5 ? 1 : -1), l = step(120 + r() * 240);
  return Array.from({ length: n }, (_, k) => { const o = k * 14, turn = x + a - Math.sign(d) * o; return { d: `M${x} ${y + o}H${turn}l${Math.abs(d)} ${d}h${l - k * 28}`, x: turn + Math.abs(d) + l - k * 28, y: y + o + d }; });
}).flat();

export default function Backdrop({ at = "68% 50%", className = "" }: { /** Centre of the light. */ at?: string; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="backdrop-glow absolute inset-0" style={{ background: `radial-gradient(ellipse 62% 66% at ${at}, var(--glow), transparent 72%)` }} />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="backdrop-lines absolute -inset-[4%] h-[108%] w-[108%]" fill="none" stroke="var(--circuit)" strokeWidth="1.4">
        {lines.map((l) => <g key={l.d}><path d={l.d} /><circle cx={l.x + 4} cy={l.y} r="4" /></g>)}
        {lines.filter((_, i) => i % 6 === 2).map((l, i) => <path key={l.d} d={l.d} pathLength={100} className="backdrop-spark" stroke="var(--sky)" strokeWidth="2" strokeLinecap="round" style={{ animationDelay: `${i * -3.1}s` }} />)}
      </svg>
    </div>
  );
}
