import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * The homepage chip. One scene, seven stops; scrolling moves between them.
 * Edit STOPS to change what the chip does beside each section.
 *
 * az/el/dist: camera angle (degrees) and distance. y: height the camera looks at.
 * lid/die: how far each layer is lifted. wafer: 0 = chip on its board, 1 = die on a wafer.
 * side: where the chip sits on wide screens (-1 left, 0 centre, 1 right). glow: circuit brightness.
 */
type Stop = { az: number; el: number; dist: number; y: number; lid: number; die: number; wafer: number; side: number; glow: number };
export const STOPS: Stop[] = [
  { az: 38, el: 33, dist: 12.4, y: 0.1, lid: 0, die: 0, wafer: 0, side: 1, glow: 1 }, // hero: the finished chip
  { az: 62, el: 15, dist: 15, y: 1.75, lid: 3.3, die: 1.6, wafer: 0, side: 1, glow: 0.8 }, // audiences: opened into layers
  { az: 24, el: 52, dist: 7.6, y: 0.7, lid: 9, die: 0.5, wafer: 0, side: -1, glow: 1 }, // training: inside, on the die
  { az: -22, el: 40, dist: 14, y: 0, lid: 12, die: 0, wafer: 1, side: 1, glow: 0.4 }, // services: the wafer
  { az: -48, el: 25, dist: 11, y: 0.25, lid: 0.55, die: 0, wafer: 0, side: -1, glow: 1 }, // products: the lid closes
  { az: -14, el: 58, dist: 21, y: 0, lid: 0, die: 0, wafer: 0, side: 1, glow: 1.3 }, // company: on the board
  { az: 45, el: 34, dist: 17, y: 1.5, lid: 0, die: 0, wafer: 0, side: 0, glow: 1.8 }, // contact and footer
];

const T_PATH = "M147 226H783L702 332H484Q449 332 449 367V764L346 663V367Q346 332 310 332H227Z";
const S_PATH = "M488 439H620A153 153 0 0 1 620 745H488V655H618A60 60 0 0 0 618 535H540A52 52 0 0 1 488 483Z";

const smooth = (t: number) => t * t * (3 - 2 * t);
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

function canvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}
function texture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * Draws a die the way one looks under a microscope: large SRAM arrays, seas of
 * standard cells, analog blocks with coils, wide power straps and a pad ring.
 */
export function drawDie(g: CanvasRenderingContext2D, S: number, fine = true) {
  const r = rng(4711);
  const u = S / 1000;
  const bg = g.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, "#2b2f45");
  bg.addColorStop(0.5, "#23384a");
  bg.addColorStop(1, "#3a2f3f");
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  const px = fine ? 1 : 1.6;

  const sram = (x: number, y: number, w: number, h: number) => {
    // Banks of memory: tight rows split by decoder strips
    const hue = ["#6b7f9c", "#7a7396", "#5f8791", "#8a7f86"][Math.floor(r() * 4)];
    const cols = Math.max(1, Math.round(w / (46 * u))), rows = Math.max(1, Math.round(h / (34 * u)));
    const cw = w / cols, ch = h / rows;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const bx = x + i * cw + 1.5 * u, by = y + j * ch + 1.5 * u, bw = cw - 3 * u, bh = ch - 3 * u;
        g.globalAlpha = 0.72 + r() * 0.22;
        g.fillStyle = hue;
        g.fillRect(bx, by, bw, bh);
        g.globalAlpha = 0.34;
        g.fillStyle = "#101826";
        for (let k = 0; k < bh; k += 3 * px) g.fillRect(bx, by + k, bw, px);
        g.globalAlpha = 0.55;
        g.fillRect(bx + bw * 0.47, by, bw * 0.06, bh);
      }
    g.globalAlpha = 1;
  };
  const cells = (x: number, y: number, w: number, h: number) => {
    // Synthesised logic: a mottled sea of cells in irregular clouds
    const tint = [["#4b6f86", "#8fb0ba"], ["#6a5a7c", "#b09fc0"], ["#7d6a52", "#c8ae84"], ["#3f7272", "#93c4bb"]][Math.floor(r() * 4)];
    g.fillStyle = tint[0];
    g.globalAlpha = 0.6;
    g.fillRect(x, y, w, h);
    const spots = Array.from({ length: 5 }, () => [x + r() * w, y + r() * h, (0.2 + r() * 0.4) * Math.max(w, h)]);
    for (const [cx, cy, cr] of spots) {
      const q = g.createRadialGradient(cx, cy, 0, cx, cy, cr);
      q.addColorStop(0, tint[1]);
      q.addColorStop(1, "transparent");
      g.globalAlpha = 0.24;
      g.fillStyle = q;
      g.fillRect(x, y, w, h);
    }
    const n = (w * h) / (fine ? 22 : 60);
    for (let i = 0; i < n; i++) {
      g.globalAlpha = 0.1 + r() * 0.36;
      g.fillStyle = r() > 0.5 ? tint[1] : "#0e1624";
      const l = (1 + r() * 5) * px;
      g.fillRect(x + r() * Math.max(w - l, 1), y + Math.floor((r() * h) / (2.4 * px)) * 2.4 * px, l, px);
    }
    g.globalAlpha = 1;
  };
  const analog = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = "#54503f";
    g.fillRect(x, y, w, h);
    g.strokeStyle = "#d9b776";
    const m = Math.min(w, h);
    for (let cx = x + m / 2; cx < x + w - m / 3; cx += m) {
      if (r() > 0.45) { // spiral inductor
        g.lineWidth = Math.max(1, m * 0.035);
        for (let k = 0.42; k > 0.14; k -= 0.075) {
          g.beginPath();
          for (let a = 0; a <= 8; a++) { const t = (a / 8) * Math.PI * 2 + Math.PI / 8; g[a ? "lineTo" : "moveTo"](cx + Math.cos(t) * m * k, y + h / 2 + Math.sin(t) * m * k); }
          g.stroke();
        }
      } else { // matched transistor fingers
        g.fillStyle = "#c4a468";
        for (let k = -0.38; k < 0.38; k += 0.055) g.fillRect(cx + k * m, y + h * 0.14, m * 0.026, h * 0.72);
      }
    }
  };
  const split = (x: number, y: number, w: number, h: number, d: number) => {
    const gap = 5 * u;
    if (d > 0 && (w > 150 * u || h > 150 * u)) {
      const f = 0.32 + r() * 0.36;
      if (w > h) { split(x, y, w * f, h, d - 1); split(x + w * f, y, w * (1 - f), h, d - 1); }
      else { split(x, y, w, h * f, d - 1); split(x, y + h * f, w, h * (1 - f), d - 1); }
      return;
    }
    const k = r(), a = [x + gap / 2, y + gap / 2, w - gap, h - gap] as const;
    if (k < 0.46) sram(...a);
    else if (k < 0.9 || Math.min(w, h) < 40 * u) cells(...a);
    else analog(...a);
  };
  // Physical interfaces down two sides, cores in the middle
  for (let i = 0; i < 9; i++) (i % 3 === 1 ? analog : cells)(48 * u, (52 + i * 100) * u, 74 * u, 94 * u);
  for (let i = 0; i < 9; i++) sram(882 * u, (52 + i * 100) * u, 70 * u, 94 * u);
  split(130 * u, 50 * u, 744 * u, 900 * u, 6);
  // Top metal: power straps catching the light
  g.fillStyle = "#e9c791";
  for (let i = 0; i < 46; i++) { g.globalAlpha = i % 4 ? 0.09 : 0.2; g.fillRect((130 + i * 16.4) * u, 48 * u, 2.4 * u, 904 * u); }
  for (let i = 0; i < 24; i++) { g.globalAlpha = 0.1; g.fillRect(46 * u, (60 + i * 38) * u, 908 * u, 3 * u); }
  g.globalAlpha = 1;
  // Pad ring and seal ring
  g.strokeStyle = "#caa566";
  g.lineWidth = 3 * u;
  g.strokeRect(9 * u, 9 * u, 982 * u, 982 * u);
  g.fillStyle = "#e2c084";
  for (let i = 28; i < 965; i += 15) for (const e of [19, 965]) { g.fillRect(i * u, e * u, 10 * u, 15 * u); g.fillRect(e * u, i * u, 15 * u, 10 * u); }
}

/** Nickel-plated heat spreader with laser marking. Returns colour and relief. */
export function lidTexture() {
  const [c, g] = canvas(1024);
  const [b, k] = canvas(1024);
  const r = rng(5);
  g.fillStyle = "#b9bec6";
  g.fillRect(0, 0, 1024, 1024);
  k.fillStyle = "#808080";
  k.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) {
    const x = r() * 1200 - 200, y = r() * 1024, l = 120 + r() * 600;
    g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(48,56,72,.05)";
    g.fillRect(x, y, l, 1);
    k.fillStyle = r() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.07)";
    k.fillRect(x, y, l, 1);
  }
  for (const [x, ink] of [[g, "#59616f"], [k, "#4a4a4a"]] as const) {
    x.fillStyle = ink;
    x.save();
    x.translate(150, 170);
    x.scale(0.42, 0.42);
    x.translate(-147, -226);
    for (const p of [T_PATH, S_PATH]) x.fill(new Path2D(p));
    x.restore();
    x.font = '700 88px "Red Hat Display Variable", "Segoe UI", sans-serif';
    x.fillText("TattvaSilicon", 146, 560);
    x.font = '500 38px "Red Hat Display Variable", "Segoe UI", sans-serif';
    x.fillText("TS-A01   REV 01", 150, 624);
    x.fillText("VLSI 001", 150, 676);
    // Data-matrix mark
    const q = rng(88);
    for (let i = 0; i < 18; i++) for (let j = 0; j < 18; j++) if (i === 0 || j === 17 || q() > 0.52) x.fillRect(724 + i * 9, 720 + j * 9, 9, 9);
    x.beginPath();
    x.arc(166, 868, 15, 0, 7);
    x.fill();
  }
  return { map: texture(c), bump: texture(b, false) };
}

type Trace = [number, number][];
/** Board traces: straight out from the chip, a 45° jog, then straight again. */
function makeTraces(): Trace[] {
  const r = rng(21);
  const out: Trace[] = [];
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < 26; i++) {
      const u = (i - 12.5) * 0.158;
      const a = 2.75 + r() * 1.5;
      const jog = Math.sign(u || 1) * (0.4 + Math.abs(u) * (0.9 + r() * 0.5));
      const b = a + Math.abs(jog);
      const pts: Trace = [[u, 2.2], [u, a], [u + jog, b], [u + jog, b + 1.5 + r() * 6]];
      out.push(pts.map(([x, z]) => (side === 0 ? [x, z] : side === 1 ? [z, -x] : side === 2 ? [-x, -z] : [-z, x])) as Trace);
    }
  return out;
}

const BOARD = 30;
function boardTextures(traces: Trace[], light: boolean) {
  const S = 2560;
  const [c, g] = canvas(S);
  const [e, h] = canvas(S);
  const px = (v: number) => (v / BOARD + 0.5) * S;
  const r = rng(9);
  const pal = light
    ? { base: "#dfe6f1", plane: "#d3dcea", wire: "#a9bad6", main: "#7f9fd2", via: "#c9a765", hole: "#8d97ab", silk: "#5c6c8c" }
    : { base: "#050d1f", plane: "#071229", wire: "#0b1f42", main: "#16356a", via: "#94743f", hole: "#030914", silk: "#7484a3" };
  g.fillStyle = pal.base;
  g.fillRect(0, 0, S, S);
  h.fillStyle = "#000";
  h.fillRect(0, 0, S, S);
  // Copper pours under the solder mask
  g.fillStyle = pal.plane;
  for (let i = 0; i < 60; i++) g.fillRect(Math.round((r() * S) / 40) * 40, Math.round((r() * S) / 40) * 40, 80 + r() * 380, 80 + r() * 300);
  // Bundles of secondary routing with 45° corners
  g.strokeStyle = pal.wire;
  g.lineWidth = 3;
  for (let i = 0; i < 90; i++) {
    const n = 3 + Math.floor(r() * 8), x = r() * S, y = r() * S, a = 80 + r() * 280, d = 40 + r() * 120, l = 80 + r() * 300, flip = r() > 0.5, s = r() > 0.5 ? 1 : -1;
    for (let k = 0; k < n; k++) {
      const o = k * 9, p: Trace = [[0, o], [a - o * 0.41 * s, o], [a + d - o * 0.41 * s, o + d * s], [a + d + l, o + d * s]];
      g.beginPath();
      p.forEach(([X, Y], j) => g[j ? "lineTo" : "moveTo"](x + (flip ? Y : X), y + (flip ? X : Y)));
      g.stroke();
    }
  }
  const via = (x: number, y: number, q: number) => {
    g.fillStyle = pal.via;
    g.beginPath(); g.arc(x, y, q, 0, 7); g.fill();
    g.fillStyle = pal.hole;
    g.beginPath(); g.arc(x, y, q * 0.5, 0, 7); g.fill();
  };
  for (const [ctx, col] of [[g, pal.main], [h, light ? "#04153a" : "#0c3a8c"]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    for (const t of traces) {
      ctx.beginPath();
      t.forEach(([x, z], i) => ctx[i ? "lineTo" : "moveTo"](px(x), px(z)));
      ctx.stroke();
    }
  }
  for (const t of traces) { const [x, z] = t[t.length - 1]; via(px(x), px(z), 8); }
  for (let i = 0; i < 900; i++) via(r() * S, r() * S, 4.5);
  // Silkscreen
  g.strokeStyle = g.fillStyle = pal.silk;
  g.globalAlpha = 0.75;
  g.lineWidth = 2.5;
  g.strokeRect(px(-2.45), px(-2.45), px(2.45) - px(-2.45), px(2.45) - px(-2.45));
  g.font = "500 21px ui-monospace, monospace";
  for (let i = 0; i < 90; i++) g.fillText("RCLU"[Math.floor(r() * 4)] + (100 + Math.floor(r() * 800)), r() * S, r() * S);
  g.globalAlpha = 1;
  return { map: texture(c), glow: texture(e) };
}

export function waferTexture(S = 3072) {
  const n = 11;
  const [c, g] = canvas(S);
  g.fillStyle = "#6c7282";
  g.fillRect(0, 0, S, S);
  const cell = S / n;
  const [one, og] = canvas(280);
  drawDie(og, 280, false);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const d = Math.hypot(i - (n - 1) / 2, j - (n - 1) / 2) + 0.7;
      if (d < n / 2) g.drawImage(one, i * cell + 3, j * cell + 3, cell - 6, cell - 6);
    }
  return texture(c);
}

export type ChipScene = { set(stop: number, instant?: boolean): void; theme(light: boolean): void; resize(): void; start(): void; stop(): void; dispose(): void };

export function createChipScene(el: HTMLCanvasElement, still: boolean): ChipScene {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.Fog(0, 14, 30);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  const key = new THREE.DirectionalLight("#fff4e2", 2.3);
  key.position.set(-6, 11, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 30 });
  key.shadow.bias = -0.0006;
  key.shadow.radius = 5;
  const rim = new THREE.PointLight("#2f7bff", 46, 24);
  rim.position.set(5, 3, -6);
  const warm = new THREE.PointLight("#ffc83d", 22, 18);
  warm.position.set(-6, 2.2, 5);
  scene.add(key, rim, warm);

  // Board
  const traces = makeTraces();
  const skins = { dark: boardTextures(traces, false), light: boardTextures(traces, true) };
  const board = new THREE.Group();
  const boardMat = new THREE.MeshStandardMaterial({ map: skins.dark.map, emissive: "#ffffff", emissiveMap: skins.dark.glow, roughness: 0.62, metalness: 0.1, envMapIntensity: 0.35 });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(BOARD, BOARD), boardMat);
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = -0.3;
  plate.receiveShadow = true;
  board.add(plate);

  // Real board furniture: leaded ICs, memory, inductors, electrolytic capacitors and chip resistors
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const pr = rng(43);
  const top = -0.3;
  const plastic = new THREE.MeshStandardMaterial({ color: "#14171d", roughness: 0.58, metalness: 0.05 });
  const tin = new THREE.MeshStandardMaterial({ color: "#a4abb6", roughness: 0.34, metalness: 1 });
  const lots = <T,>(geo: THREE.BufferGeometry, mat: THREE.Material, list: T[], put: (t: T) => [THREE.Vector3, number, THREE.Vector3]) => {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((t, i) => { const [p, turn, s] = put(t); mesh.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(up, turn), s)); });
    mesh.castShadow = mesh.receiveShadow = true;
    board.add(mesh);
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const ics = [[-6.4, 0.6, 1.5, 2.1], [-6.4, -2.2, 1.5, 2.1], [6.3, -1.4, 1.5, 2.1], [6.3, 1.4, 1.5, 2.1], [-1.4, -6.4, 2.1, 1.5], [1.6, -6.4, 2.1, 1.5], [4.7, 5.6, 1.7, 1.7], [-5.2, 5.6, 1.3, 1.3], [-9.6, -5.4, 2.2, 2.2], [9.4, 4.8, 2.4, 1.6], [0.5, 9.2, 2.6, 1.5], [9.2, -6.6, 1.6, 1.6], [-10, 3.4, 1.5, 2.4]];
  lots(new RoundedBoxGeometry(1, 1, 1, 3, 0.05), plastic, ics, ([x, z, w, d]) => [V(x, top + 0.16, z), 0, V(w, 0.24, d)]);
  const legs = ics.flatMap(([x, z, w, d]) => {
    const n = Math.floor((w > d ? w : d) / 0.15);
    return Array.from({ length: n * 2 }, (_, i) => {
      const o = ((i % n) - (n - 1) / 2) * 0.15, s = i < n ? 1 : -1;
      return w > d ? { x: x + o, z: z + s * (d / 2 + 0.05), t: 0 } : { x: x + s * (w / 2 + 0.05), z: z + o, t: Math.PI / 2 };
    });
  });
  lots(new THREE.BoxGeometry(0.07, 0.05, 0.2), tin, legs, (l) => [V(l.x, top + 0.04, l.z), l.t, one]);
  const cans = [[-4.4, -4.7], [-5.2, -4.7], [-6.0, -4.7], [4.6, -4.8], [5.4, -4.8], [-3.2, 6.6], [-2.4, 6.6], [7.6, 3.8], [8.6, -3.8], [-8.2, 6.4]];
  lots(new THREE.CylinderGeometry(0.31, 0.31, 0.56, 32), tin, cans, ([x, z]) => [V(x, top + 0.32, z), 0, one]);
  lots(new RoundedBoxGeometry(0.74, 0.12, 0.74, 2, 0.05), plastic, cans, ([x, z]) => [V(x, top + 0.06, z), 0, one]);
  const coils = [[-3.3, -4.9], [3.4, -4.9], [2.4, 5.6], [3.3, 6.8], [-7.9, 3.0], [7.9, -4.9]];
  lots(new RoundedBoxGeometry(0.9, 0.46, 0.9, 4, 0.09), new THREE.MeshStandardMaterial({ color: "#3b3e45", roughness: 0.75, metalness: 0.35 }), coils, ([x, z]) => [V(x, top + 0.23, z), 0, one]);
  const smds: number[][] = [];
  while (smds.length < 150) {
    const x = (pr() - 0.5) * 22, z = (pr() - 0.5) * 22;
    const near = [...ics.map(([a, b, w, d]) => [a, b, Math.max(w, d) / 2 + 0.35]), ...cans.map(([a, b]) => [a, b, 0.6]), ...coils.map(([a, b]) => [a, b, 0.75])];
    if (Math.max(Math.abs(x), Math.abs(z)) > 2.9 && near.every(([a, b, rad]) => Math.max(Math.abs(x - a), Math.abs(z - b)) > rad)) smds.push([x, z, pr() > 0.5 ? 0 : Math.PI / 2]);
  }
  lots(new THREE.BoxGeometry(0.2, 0.1, 0.13), new THREE.MeshStandardMaterial({ color: "#8a7357", roughness: 0.6 }), smds, ([x, z, t]) => [V(x, top + 0.06, z), t, one]);
  lots(new THREE.BoxGeometry(0.3, 0.09, 0.14), tin, smds, ([x, z, t]) => [V(x, top + 0.05, z), t, one]);

  // Light pulses that run along the traces
  const pulses = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.02, 0.05), new THREE.MeshBasicMaterial({ color: "#8fe3ff", toneMapped: false }), traces.length);
  pulses.frustumCulled = false;
  board.add(pulses);
  const lengths = traces.map((t) => t.slice(1).map((p, i) => Math.hypot(p[0] - t[i][0], p[1] - t[i][1])));
  const pulseSeed = traces.map((_, i) => ({ off: pr() * 14, v: 1.1 + pr() * 1.4, on: i % 3 !== 1 }));
  const v = new THREE.Vector3(), none = new THREE.Vector3(0, 0, 0);
  const movePulses = (time: number) => {
    traces.forEach((t, i) => {
      const seg = lengths[i], total = seg.reduce((a, b) => a + b, 0);
      let d = (pulseSeed[i].off + time * pulseSeed[i].v) % (total + 3), k = 0;
      const show = pulseSeed[i].on && d < total;
      while (show && d > seg[k] && k < seg.length - 1) d -= seg[k++];
      if (show) {
        const f = d / seg[k], [x0, z0] = t[k], [x1, z1] = t[k + 1];
        v.set(x0 + (x1 - x0) * f, -0.28, z0 + (z1 - z0) * f);
        q.setFromAxisAngle(up, -Math.atan2(z1 - z0, x1 - x0));
      }
      m.compose(v, q, show ? one : none);
      pulses.setMatrixAt(i, m);
    });
    pulses.instanceMatrix.needsUpdate = true;
  };

  // Substrate, solder balls and capacitors
  const base = new THREE.Group();
  const sub = new THREE.Mesh(new RoundedBoxGeometry(4.3, 0.16, 4.3, 3, 0.05), new THREE.MeshStandardMaterial({ color: "#0b2f25", roughness: 0.38, metalness: 0.2 }));
  sub.castShadow = sub.receiveShadow = true;
  base.add(sub);
  const gold = new THREE.MeshStandardMaterial({ color: "#ffc65a", roughness: 0.24, metalness: 1 });
  const N = 17;
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), gold, N * N);
  for (let i = 0; i < N * N; i++) balls.setMatrixAt(i, m.makeTranslation(((i % N) - 8) * 0.245, -0.14, (Math.floor(i / N) - 8) * 0.245));
  base.add(balls);
  const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.015, 0.2), gold, 26 * 4);
  for (let s = 0, k = 0; s < 4; s++)
    for (let i = 0; i < 26; i++) {
      q.setFromAxisAngle(up, (s * Math.PI) / 2);
      pads.setMatrixAt(k++, m.compose(new THREE.Vector3((i - 12.5) * 0.158, 0.086, 2.0).applyQuaternion(q), q, one));
    }
  base.add(pads);
  const caps = new THREE.InstancedMesh(new RoundedBoxGeometry(0.15, 0.1, 0.24, 2, 0.02), new THREE.MeshStandardMaterial({ color: "#75634b", roughness: 0.55, metalness: 0.2 }), 28);
  for (let s = 0, k = 0; s < 4; s++)
    for (let i = 0; i < 7; i++) {
      q.setFromAxisAngle(up, (s * Math.PI) / 2);
      caps.setMatrixAt(k++, m.compose(new THREE.Vector3((i - 3) * 0.32, 0.13, 1.42).applyQuaternion(q), q, one));
    }
  base.add(caps);
  const pin1 = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.24, 0), new THREE.Vector2(0, 0.24)])), gold);
  pin1.rotation.x = -Math.PI / 2;
  pin1.position.set(-2.08, 0.083, 2.08);
  base.add(pin1);

  // Die
  const [dc, dg] = canvas(2048);
  drawDie(dg, 2048);
  const dieMap = texture(dc);
  const dieTop = new THREE.MeshPhysicalMaterial({ map: dieMap, emissiveMap: dieMap, emissive: "#ffffff", emissiveIntensity: 0.16, metalness: 0.8, roughness: 0.24, iridescence: 0.55, iridescenceIOR: 1.7, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const dieSide = new THREE.MeshStandardMaterial({ color: "#5f7192", metalness: 0.8, roughness: 0.3 });
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 1.9), [dieSide, dieSide, dieTop, dieSide, dieSide, dieSide]);
  die.castShadow = die.receiveShadow = true;

  // Heat spreader (the lid)
  const lid = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: "#b9bec6", metalness: 1, roughness: 0.3 });
  const flange = new THREE.Mesh(new RoundedBoxGeometry(3.62, 0.1, 3.62, 3, 0.05), steel);
  const crown = new THREE.Mesh(new RoundedBoxGeometry(3.12, 0.3, 3.12, 5, 0.1), steel);
  crown.position.y = 0.12;
  const mark = lidTexture();
  const etch = new THREE.Mesh(new THREE.PlaneGeometry(2.88, 2.88), new THREE.MeshStandardMaterial({ map: mark.map, bumpMap: mark.bump, bumpScale: 1.5, metalness: 0.95, roughness: 0.3 }));
  etch.rotation.x = -Math.PI / 2;
  etch.position.y = 0.272;
  for (const p of [flange, crown]) p.castShadow = p.receiveShadow = true;
  lid.add(flange, crown, etch);

  // Wafer
  const wafer = new THREE.Group();
  const waferMap = waferTexture();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(10.45, 10.45, 0.08, 128), [
    dieSide,
    new THREE.MeshPhysicalMaterial({ map: waferMap, emissiveMap: waferMap, emissive: "#ffffff", emissiveIntensity: 0.3, metalness: 0.75, roughness: 0.3, iridescence: 0.55, iridescenceIOR: 1.8 }),
    dieSide,
  ]);
  disc.rotation.y = Math.PI / 2;
  wafer.add(disc);
  scene.add(board, base, die, lid, wafer);

  const cur: Stop = { ...STOPS[0] };
  let rimPower = 46, target = 0, shown = 0, raf = 0, last = 0, time = 3, w = 1, h = 1;

  const pose = () => {
    const i = Math.min(Math.max(Math.floor(shown), 0), STOPS.length - 2);
    const f = smooth(Math.min(Math.max(shown - i, 0), 1));
    for (const k of Object.keys(cur) as (keyof Stop)[]) cur[k] = STOPS[i][k] + (STOPS[i + 1][k] - STOPS[i][k]) * f;
    const wf = cur.wafer;
    const wide = w / h > 1.05;
    // On phones the layers open less, so all three fit above the words.
    if (!wide && cur.lid < 6) { cur.lid *= 0.62; cur.die *= 0.62; cur.y *= 0.62; }
    base.position.y = -0.07 - wf * 9;
    board.position.y = -wf * 11;
    board.visible = base.visible = wf < 0.98;
    wafer.visible = wf > 0.02;
    wafer.position.y = -0.02 - (1 - wf) * 8;
    die.position.y = 0.06 + cur.die - wf * 0.02;
    lid.position.y = 0.16 + cur.lid;
    lid.visible = cur.lid < 8.8;
    boardMat.emissiveIntensity = cur.glow * 0.6;
    rim.intensity = rimPower * (1 - wf);
    warm.intensity = 22 * (1 - wf);
    const drift = still ? 0 : Math.sin(time * 0.22) * 5;
    const az = THREE.MathUtils.degToRad(cur.az + drift), el2 = THREE.MathUtils.degToRad(cur.el);
    const dist = cur.dist * (wide ? 1 : 1.5);
    const fog = scene.fog as THREE.Fog;
    fog.near = dist + 1.5;
    fog.far = dist + 17;
    camera.position.set(Math.sin(az) * Math.cos(el2) * dist, cur.y + Math.sin(el2) * dist, Math.cos(az) * Math.cos(el2) * dist);
    camera.lookAt(0, cur.y, 0);
    // Slide the chip to the free side of the text on wide screens, and to the top on phones.
    if (wide) camera.setViewOffset(w, h, -cur.side * w * 0.225, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.215, w, h);
  };
  const draw = () => { pose(); movePulses(time); renderer.render(scene, camera); };
  const tick = (now: number) => {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    time += dt;
    shown += (target - shown) * (1 - Math.exp(-dt * 5));
    draw();
    raf = requestAnimationFrame(tick);
  };

  return {
    set(stop, instant) { target = stop; if (instant || still) { shown = stop; if (!raf) draw(); } },
    theme(light) {
      const s = light ? skins.light : skins.dark, bg = light ? "#f7f9fd" : "#040b1f";
      boardMat.map = s.map;
      boardMat.emissiveMap = s.glow;
      boardMat.envMapIntensity = light ? 0.9 : 0.35;
      (pulses.material as THREE.MeshBasicMaterial).color.set(light ? "#0b57e3" : "#8fe3ff");
      (scene.background as THREE.Color).set(bg);
      scene.fog!.color.set(bg);
      renderer.toneMappingExposure = light ? 1.15 : 1.0;
      scene.environmentIntensity = light ? 1 : 0.5;
      rimPower = light ? 12 : 46;
      if (!raf) draw();
    },
    resize() {
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 800 ? 1.5 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (!raf) draw();
    },
    start() { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const x = o as THREE.Mesh;
        x.geometry?.dispose();
        for (const mat of [x.material].flat()) if (mat) { for (const val of Object.values(mat)) if (val instanceof THREE.Texture) val.dispose(); mat.dispose(); }
      });
      for (const s of [skins.dark, skins.light]) { s.map.dispose(); s.glow.dispose(); }
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
