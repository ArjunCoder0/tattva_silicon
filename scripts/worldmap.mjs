// Regenerates lib/world-dots.json: a dotted land map, equirectangular, lat 78..-56.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";
const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url)));
const land = feature(topo, topo.objects.land);
const dots = [];
for (let lat = 77; lat > -56; lat -= 2.4)
  for (let lon = -168; lon < 180; lon += 2.4)
    if (geoContains(land, [lon, lat])) dots.push([+(lon + 180).toFixed(1), +(78 - lat).toFixed(1)]);
writeFileSync(new URL("../lib/world-dots.json", import.meta.url), JSON.stringify(dots));
console.log(dots.length, "dots");
