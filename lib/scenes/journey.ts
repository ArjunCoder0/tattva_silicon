import * as THREE from "three";
import { waferTexture } from "@/lib/chipScene";
import { ease, type MakeModel } from "@/lib/stage";
import { FONT, V, glowMat, mat, mesh, rng, rod } from "./parts";

/**
 * From logic gates to silicon: one swarm of 2,600 small cells that rearranges itself for each stage of `journey`
 * in lib/content.ts. The value is the reading position: 0 for the first stage, 7 for the last, and anything between.
 */
const N = 2600, W = 6;
type Form = { at: Float32Array; size: Float32Array; color: Float32Array };

export const makeJourney: MakeModel<number> = (stage) => {
  const { scene, camera } = stage;
  const r = rng(99), c = new THREE.Color();
  const form = (fill: (i: number) => { p: [number, number, number]; s: [number, number, number]; c: string; dim?: number }): Form => {
    const f = { at: new Float32Array(N * 3), size: new Float32Array(N * 3), color: new Float32Array(N * 3) };
    for (let i = 0; i < N; i++) { const o = fill(i); f.at.set(o.p, i * 3); f.size.set(o.s, i * 3); c.set(o.c).multiplyScalar(o.dim ?? 1); f.color.set([c.r, c.g, c.b], i * 3); }
    return f;
  };
  /** Paints something small and puts a cell on every lit pixel. */
  const picture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d", { willReadFrequently: true })!; draw(g);
    const d = g.getImageData(0, 0, w, h).data, lit: { x: number; y: number; c: string }[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (d[k + 3] > 118) lit.push({ x, y, c: `rgb(${d[k]},${d[k + 1]},${d[k + 2]})` }); }
    const u = W / w, s = u * 0.86, step = Math.max(1, lit.length / N);
    return form((i) => {
      const q = lit[Math.floor(i * step)];
      // Cells that are not needed wait as faint dust behind the picture
      if (!q) return { p: [(r() - 0.5) * 9, (r() - 0.5) * 6, -1.6 - r() * 2], s: [0.022, 0.022, 0.022], c: "#2b62b8" };
      return { p: [(q.x - w / 2) * u, (h / 2 - q.y) * u, 0], s: [s, s, s], c: q.c };
    });
  };

  const gates = picture(150, 104, (g) => {
    g.lineWidth = 2; g.lineCap = "square";
    const wire = (col: string, ...p: number[]) => { g.strokeStyle = col; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? "lineTo" : "moveTo"](p[i], p[i + 1]); g.stroke(); };
    const Y = "#ffc83d", B = "#2f8bff";
    wire(Y, 2, 20, 46, 20); wire(B, 2, 38, 46, 38); wire(Y, 24, 20, 24, 68, 48, 68); wire(B, 12, 38, 12, 84, 48, 84); wire(Y, 98, 29, 146, 29); wire(B, 90, 76, 146, 76);
    g.strokeStyle = "#d6f3ff"; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(48, 11); g.quadraticCurveTo(60, 29, 48, 47); g.quadraticCurveTo(80, 48, 98, 29); g.quadraticCurveTo(80, 10, 48, 11); g.stroke();
    g.beginPath(); g.moveTo(41, 11); g.quadraticCurveTo(53, 29, 41, 47); g.stroke();
    g.beginPath(); g.moveTo(48, 58); g.lineTo(70, 58); g.arc(70, 76, 18, -Math.PI / 2, Math.PI / 2); g.lineTo(48, 94); g.closePath(); g.stroke();
    g.fillStyle = "#ffffff"; for (const [x, y] of [[24, 20], [12, 38]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  });
  const code = picture(150, 96, (g) => {
    g.font = "700 12.5px ui-monospace, Consolas, 'Liberation Mono', monospace"; g.textBaseline = "top";
    [["module", " adder ("], ["  input", "  a, b,"], ["  output", " s, c);"], [" assign", " s = a ^ b;"], [" assign", " c = a & b;"], ["endmodule", ""]].forEach(([a, b], i) => { g.fillStyle = "#ffc83d"; g.fillText(a, 2, 4 + i * 15.4); g.fillStyle = "#8fe6ff"; g.fillText(b, 2 + g.measureText(a).width, 4 + i * 15.4); });
  });
  const waves = picture(150, 96, (g) => {
    g.lineWidth = 2; g.lineCap = "square"; g.font = `700 11px ${FONT}`; g.textBaseline = "middle";
    const rows: [string, string, string][] = [["clk", "0101010101010101", "#6f93cf"], ["a", "0000111100001111", "#2f8bff"], ["b", "0011001100110011", "#2f8bff"], ["s", "0011110000111100", "#ffc83d"], ["c", "0000001100000011", "#ffc83d"]];
    rows.forEach(([n, bits, col], k) => { const y = 8 + k * 19; g.fillStyle = "#d6f3ff"; g.fillText(n, 1, y + 6); g.strokeStyle = col; g.beginPath(); [...bits].forEach((b, i) => { const x = 24 + i * 7.7, h = b === "1" ? y : y + 11; g[i ? "lineTo" : "moveTo"](x, h); g.lineTo(x + 7.7, h); }); g.stroke(); });
  });
  const tints = ["#2f8bff", "#57dcff", "#ffc83d", "#8fb5ff", "#1e5fd0"];
  const netlist = form((i) => {
    const hub = i % 26, a = hub * 2.39996, q = Math.sqrt((hub + 0.5) / 26) * 2.55, hx = Math.cos(a) * q * 1.12, hy = Math.sin(a) * q * 0.86, hz = Math.sin(hub * 1.7) * 0.6;
    if (i % 3 === 0) { // links between neighbouring clusters
      const o = (hub + 8) % 26, b = o * 2.39996, w = Math.sqrt((o + 0.5) / 26) * 2.55, t = r();
      return { p: [hx + (Math.cos(b) * w * 1.12 - hx) * t, hy + (Math.sin(b) * w * 0.86 - hy) * t, hz + (Math.sin(o * 1.7) * 0.6 - hz) * t], s: [0.026, 0.026, 0.026], c: "#3f7fd8" };
    }
    const u = 1 - 2 * r(), v = r() * 6.283, d = 0.11 + r() * 0.3, z = Math.sqrt(1 - u * u);
    return { p: [hx + Math.cos(v) * z * d, hy + Math.sin(v) * z * d, hz + u * d], s: [0.05 + (i % 4) * 0.018, 0.05, 0.05], c: tints[hub % 5] };
  });
  // The placed design: rows of standard cells in blocks
  const cols = 65, rows = 40, L = 4.4, cell = (i: number) => { const x = i % cols, y = Math.floor(i / cols); return { x, y, px: ((x + 0.5) / cols - 0.5) * L, py: ((y + 0.5) / rows - 0.5) * L }; };
  const block = (x: number, y: number) => (x < 14 ? 4 : y < 11 ? (x < 40 ? 0 : 3) : x > 50 ? 2 : y > 27 ? 1 : 0);
  const gap = (x: number, y: number) => x === 14 || (x > 14 && (y === 11 || (y === 27 && x < 50))) || (x === 50 && y > 11);
  const placed = form((i) => { const q = cell(i), g = gap(q.x, q.y); return { p: [q.px, q.py, 0.06], s: [(L / cols) * 0.86, (L / rows) * (g ? 0.2 : 0.72), g ? 0.02 : 0.07 + ((i * 7) % 5) * 0.012], c: g ? "#ffe2a0" : tints[block(q.x, q.y)], dim: g ? 0.7 : 0.62 + ((i * 13) % 7) * 0.07 }; });
  const heat = (x: number, y: number) => Math.exp(-((x - 30) ** 2 / 130 + (y - 19) ** 2 / 44)) + 0.72 * Math.exp(-((x - 55) ** 2 / 36 + (y - 31) ** 2 / 30)) + 0.4 * Math.exp(-((x - 7) ** 2 / 24 + (y - 8) ** 2 / 50));
  const checked = form((i) => { const q = cell(i), h = Math.min(heat(q.x, q.y), 1), z = 0.05 + h * 0.95; return { p: [q.px, q.py, z / 2], s: [(L / cols) * 0.86, (L / rows) * 0.8, z], c: "#" + new THREE.Color("#1a4fc0").lerp(new THREE.Color("#57dcff"), Math.min(h * 2, 1)).lerp(new THREE.Color("#ffc83d"), Math.max(0, h * 2 - 1)).getHexString() }; });
  const layers = form((i) => {
    const k = i % 5, n = Math.floor(i / 5), z = (k - 2) * 0.74, along = k % 2 === 0, lane = (((n % 40) + 0.5) / 40 - 0.5) * L, len = 0.18 + r() * 0.62, pos = (r() - 0.5) * (L - len);
    if (k === 0) { const m = cell(n * 5); return { p: [m.px, m.py, z], s: [0.09, 0.075, 0.04], c: "#2a63c8" }; }
    return { p: along ? [pos, lane, z] : [lane, pos, z], s: along ? [len, 0.036, 0.03] : [0.036, len, 0.03], c: ["", "#2f8bff", "#57dcff", "#ffc83d", "#ffe2a0"][k] };
  });
  const wafer = form((i) => { const a = i * 2.39996, q = Math.sqrt(i / N) * 2.5; return { p: [Math.cos(a) * q, Math.sin(a) * q, -0.02], s: [0.05, 0.05, 0.001], c: "#57dcff" }; });
  const forms = [gates, code, waves, netlist, placed, checked, layers, wafer];

  const all = new THREE.Group(); scene.add(all);
  const swarm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.25, emissive: "#ffffff", emissiveIntensity: 0 }), N);
  swarm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
  swarm.frustumCulled = false; swarm.castShadow = swarm.receiveShadow = true;
  // Cells carry their own light, so their colours stay clear on a dark page
  swarm.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .3;"); };
  all.add(swarm);
  const slab = mesh(new THREE.BoxGeometry(L + 0.34, L + 0.34, 0.1), mat("#14264d", 0.35, 0.7), V(0, 0, -0.07), all);
  const seal = new THREE.Group(); all.add(seal);
  for (const [x, y, w, h] of [[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]]) mesh(new THREE.BoxGeometry(w ? L + 0.2 : 0.03, h ? L + 0.2 : 0.03, 0.03), mat("#e0b765", 0.3, 1), V((x * (L + 0.18)) / 2, (y * (L + 0.18)) / 2, 0), seal);
  const scan = mesh(new THREE.PlaneGeometry(0.05, L + 0.3).translate(0, 0, 1.05), glowMat("#ffffff", 0.9), V(), all);
  scan.castShadow = false;
  const sheet = mesh(new THREE.PlaneGeometry(1.1, L + 0.3), new THREE.MeshBasicMaterial({ color: "#57dcff", transparent: true, opacity: 0.14, depthWrite: false, blending: THREE.AdditiveBlending }), V(-0.55, 0, 1.05), scan);
  sheet.position.set(0, 0, 0.52); sheet.rotation.y = Math.PI / 2; sheet.castShadow = false;
  const map = waferTexture(2048), edge = mat("#5f7192", 0.3, 0.8);
  const disc = mesh(rod(2.62, 0.05, 2.62, 128).rotateX(Math.PI / 2), [edge, new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.14, color: "#c9d6f4", metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.1, iridescence: 0.3, iridescenceIOR: 1.8 }), edge], V(), all);
  const rim = new THREE.PointLight("#2f7bff", 40, 20); rim.position.set(5, 2, -3);
  const warm = new THREE.PointLight("#ffc83d", 14, 16); warm.position.set(-5, 3, 4);
  scene.add(rim, warm);

  // Each cell leaves at its own moment
  const delay = Float32Array.from({ length: N }, () => r() * 0.45), bend = Float32Array.from({ length: N }, () => (r() - 0.5) * 1.5);
  let goal = 0, now = 0, drawn = -1;
  const m = new THREE.Matrix4(), S = (t: number) => t * t * (3 - 2 * t), window = (v: number, a: number, b: number) => S(Math.min(Math.max((v - a) / (b - a), 0), 1));
  return {
    set(v) { goal = Math.min(Math.max(v, 0), 7); },
    theme(light) { rim.intensity = light ? 12 : 40; },
    frame(t, dt) {
      now = ease(now, goal, dt, 4.2);
      if (Math.abs(now - goal) < 0.0015) now = goal;
      if (now !== drawn) {
        drawn = now;
        const i = Math.min(Math.floor(now), 6), f = now - i, A = forms[i], B = forms[i + 1], e = m.elements, col = swarm.instanceColor!.array;
        for (let n = 0; n < N; n++) {
          const k = S(Math.min(Math.max((f - delay[n]) / 0.55, 0), 1)), j = n * 3, arc = Math.sin(k * Math.PI), h = 1 - k;
          e[0] = A.size[j] * h + B.size[j] * k; e[5] = A.size[j + 1] * h + B.size[j + 1] * k; e[10] = A.size[j + 2] * h + B.size[j + 2] * k;
          e[12] = A.at[j] * h + B.at[j] * k + arc * bend[n]; e[13] = A.at[j + 1] * h + B.at[j + 1] * k + arc * bend[(n + 9) % N]; e[14] = A.at[j + 2] * h + B.at[j + 2] * k + arc * 1.1;
          swarm.setMatrixAt(n, m);
          for (let q = 0; q < 3; q++) col[j + q] = A.color[j + q] * h + B.color[j + q] * k;
        }
        swarm.instanceMatrix.needsUpdate = true; swarm.instanceColor!.needsUpdate = true;
      }
      const die = window(now, 3.45, 3.95) * (1 - window(now, 6.1, 6.5)), last = window(now, 6.45, 6.98), tilt = window(now, 3.2, 4);
      slab.visible = seal.visible = die > 0.01;
      slab.scale.setScalar(Math.max(die, 0.01)); seal.scale.setScalar(Math.max(die, 0.01));
      slab.position.z = -0.07 - window(now, 5.3, 6) * 1.6;
      seal.position.z = slab.position.z + 0.07;
      const s = window(now, 4.7, 5) * (1 - window(now, 5.1, 5.4));
      scan.visible = s > 0.02; scan.scale.y = Math.max(s, 0.01);
      scan.position.x = Math.sin(t * 0.9) * (L / 2);
      disc.visible = last > 0.01; disc.scale.setScalar(Math.max(last, 0.01));
      swarm.visible = last < 0.99;
      const sway = stage.still ? 0 : Math.sin(t * 0.35) * 0.1;
      all.rotation.set(-tilt * 0.98 + window(now, 6.4, 7) * 0.2 + stage.turn.y, 0, 0);
      all.rotation.z = tilt * 0.6 + sway * tilt + stage.turn.x * tilt + (disc.visible ? last * t * 0.06 : 0);
      all.rotation.y = (1 - tilt) * (-0.3 + sway + stage.turn.x);
      const dist = (12.2 - tilt * 0.6) * Math.max(1, 1.05 / stage.aspect);
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
    },
  };
};
