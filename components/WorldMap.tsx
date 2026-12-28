import dots from "@/lib/world-dots.json";
import { locations } from "@/lib/content";

const at = (lon: number, lat: number) => [lon + 180, 78 - lat] as const;

export default function WorldMap() {
  const [hx, hy] = at(locations[0].lon, locations[0].lat);
  const far = locations.filter((l) => l.country !== "India");
  return (
    <div className="overflow-x-clip">
      <svg viewBox="22 6 338 124" className="block w-full" role="img" aria-label="World map with lines from Navi Mumbai to Dubai, Tokyo and Santa Clara">
        <g className="fill-soft/50">{(dots as number[][]).map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r=".72" />)}</g>
        {far.map((l) => {
          const [x, y] = at(l.lon, l.lat);
          return <path key={l.city} className="route stroke-sky" fill="none" strokeWidth=".8" d={`M${hx} ${hy}Q${(hx + x) / 2} ${Math.min(hy, y) - Math.abs(hx - x) * 0.17} ${x} ${y}`} />;
        })}
        {locations.map((l) => { const [x, y] = at(l.lon, l.lat); return <circle key={l.city} cx={x} cy={y} r={l.hq ? 2.3 : 1.35} className={l.hq ? "fill-gold" : "fill-sky"} />; })}
        <g className="fill-ink font-display max-sm:hidden" fontSize="5" fontWeight="650">
          <text x={hx - 4} y={hy + 1.5} textAnchor="end">Navi Mumbai</text>
          {far.map((l) => { const [x, y] = at(l.lon, l.lat); return <text key={l.city} x={x + (l.city === "Dubai" ? -3 : 3)} y={y + (l.city === "Dubai" ? -2 : 5)} textAnchor={l.city === "Dubai" ? "end" : "start"}>{l.city}</text>; })}
        </g>
      </svg>
    </div>
  );
}
