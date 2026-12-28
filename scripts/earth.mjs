// Regenerates lib/earth.json: land dots and the outline of India for the 3D Earth.
// The outline is Natural Earth's India point-of-view edition, so it shows the country's official boundary:
// https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries_ind.geojson
// Usage: node scripts/earth.mjs path/to/ne_10m_admin_0_countries_ind.geojson
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";
const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url)));
const land = feature(topo, topo.objects.land);

// Each row is [latitude, dots around the globe, first, count, first, count, ...]
const rows = [];
for (let lat = -78; lat <= 83; lat += 1.15) {
  const n = Math.round((360 * Math.cos((lat * Math.PI) / 180)) / 1.15), row = [+lat.toFixed(2), n];
  let run = 0;
  for (let i = 0; i <= n; i++) {
    const on = i < n && geoContains(land, [(i / n) * 360 - 180, lat]);
    if (on && !run) row.push(i);
    if (on) run++;
    else if (run) { row.push(run); run = 0; }
  }
  rows.push(row);
}

const world = JSON.parse(readFileSync(process.argv[2]));
const f = world.features.find((x) => x.properties.ADMIN === "India" || x.properties.NAME === "India");
const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
const main = polys.map((p) => p[0]).sort((a, b) => Math.abs(b.length) - Math.abs(a.length))[0];
const thin = (p, tol) => {
  if (p.length < 3) return p;
  const [ax, ay] = p[0], [bx, by] = p.at(-1), len = Math.hypot(bx - ax, by - ay);
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = p[i], d = len ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / len : Math.hypot(x - ax, y - ay);
    if (d > far) [far, at] = [d, i];
  }
  return far > tol ? [...thin(p.slice(0, at + 1), tol).slice(0, -1), ...thin(p.slice(at), tol)] : [p[0], p.at(-1)];
};
const india = thin(main, 0.07).map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]);
writeFileSync(new URL("../lib/earth.json", import.meta.url), JSON.stringify({ rows, india }));
console.log(rows.reduce((s, r) => s + r.filter((_, i) => i > 1 && i % 2).reduce((a, b) => a + b, 0), 0), "dots,", india.length, "outline points, north", Math.max(...india.map((p) => p[1])));
