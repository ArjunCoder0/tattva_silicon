import * as THREE from "three";
import { ease, type MakeModel, type Stage } from "@/lib/stage";
import { services } from "@/lib/content";
import { FONT, V, box, canvasTexture, glowMat, makeArm, makeBoard, makeChip, many, mat, mesh, paint, pill, rng, rod } from "./parts";

/** One live scene for each service. The keys are the ids of `services` in lib/content.ts. */
type Scene = { group: THREE.Group; frame(time: number, dt: number): void; /** Camera height angle and distance. */ el?: number; dist?: number; y?: number };
const CYAN = "#5fdcff", BLUE = "#1f8bff", GOLD = "#ffc83d";
const smooth = (t: number) => { const x = Math.min(Math.max(t, 0), 1); return x * x * (3 - 2 * x); };
const between = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const add = (m: THREE.MeshBasicMaterial) => { m.blending = THREE.AdditiveBlending; m.depthWrite = false; m.transparent = true; return m; };

/** Rings of light on the floor. */
function rings(parent: THREE.Object3D, r = 1.9) {
  const all = [[0.7, 0.72, 0.9], [0.86, 0.92, 0.25], [1, 1.008, 0.8], [1.16, 1.25, 0.14]].map(([a, b, o], i) => {
    const g = new THREE.Group();
    for (const [s, l] of i % 2 ? [[0, 1.8], [2.3, 1.2], [4, 1.9]] : [[0, 6.284]]) mesh(new THREE.RingGeometry(r * a, r * b, 90, 1, s, l).rotateX(-Math.PI / 2), glowMat(i % 2 ? CYAN : BLUE, o), V(), g).castShadow = false;
    parent.add(g);
    return g;
  });
  return (t: number) => all.forEach((g, i) => (g.rotation.y = t * (i % 2 ? 0.25 : 0)));
}
/** Blue light around the edge of a chip, as if it shone from below. */
function halo(size: number, parent: THREE.Object3D, y = 0.012) {
  const t = canvasTexture(256, 256, (g) => { g.filter = "blur(13px)"; g.strokeStyle = "#1b8dff"; g.lineWidth = 26; g.strokeRect(44, 44, 168, 168); g.filter = "blur(3px)"; g.strokeStyle = "#8fe6ff"; g.lineWidth = 6; g.strokeRect(46, 46, 164, 164); });
  const m = mesh(new THREE.PlaneGeometry(size * 1.52, size * 1.52).rotateX(-Math.PI / 2), add(new THREE.MeshBasicMaterial({ map: t })), V(0, y, 0), parent);
  m.castShadow = false;
  return m.material as THREE.MeshBasicMaterial;
}

const chip = (): Scene => {
  const group = new THREE.Group(), board = makeBoard(6.4, 1.72), c = makeChip();
  c.group.scale.setScalar(0.78);
  halo(3.35, group);
  group.add(board.group, c.group);
  return { group, el: 30, dist: 11.4, y: 0.5, frame(t) {
    const open = between(t % 9, 1.5, 3.2) - between(t % 9, 6.2, 7.8);
    c.lid.position.y = 0.43 + open * 1.75;
    c.lid.rotation.z = open * 0.1;
    if (c.die) c.die.position.y = 0.33 + open * 0.45;
    board.run(t);
  } };
};

const robot = (): Scene => {
  const group = new THREE.Group(), arm = makeArm(), board = makeBoard(2.5, 0.5, 5);
  arm.group.position.set(-1.35, 0, 0);
  board.group.position.set(0.55, 0.06, 0.55);
  group.add(arm.group, board.group);
  const tray = mesh(box(0.9, 0.1, 0.9, 0.03), paint.dark(), V(-0.05, 0.05, -1.35), group);
  const part = new THREE.Group(), c = makeChip(false);
  c.group.scale.setScalar(0.17);
  part.add(c.group);
  group.add(part);
  const turn = rings(group, 2.35);
  const a = V(tray.position.x, 0.1, tray.position.z), b = V(0.55, 0.06, 0.55), p = V();
  return { group, el: 20, dist: 9.6, y: 1.05, frame(t) {
    // Pick from the tray, place on the board, wait, and put it back
    const q = (t % 14) / 7, back = q >= 1, k = q % 1, from = back ? b : a, to = back ? a : b;
    const go = between(k, 0.2, 0.55), lift = Math.sin(go * Math.PI), dip = between(k, 0, 0.12) * (1 - between(k, 0.62, 0.74));
    p.lerpVectors(from, to, go);
    p.y += lift * 0.95;
    const held = k > 0.13 && k < 0.62;
    const rest = k >= 0.62 ? to : from;
    part.position.copy(held ? p : rest);
    arm.reach(p.x + 1.35, p.y + 0.06 + (1 - dip) * 0.55, p.z, held ? 0.24 : 0.34);
    board.run(t);
    turn(t);
  } };
};

const brain = (): Scene => {
  const group = new THREE.Group(), r = rng(77), pts: THREE.Vector3[] = [];
  for (let i = 0; i < 5200; i++) {
    const y = 1 - (2 * (i + 0.5)) / 5200, a = i * 2.39996, s = Math.sqrt(1 - y * y), n = V(Math.cos(a) * s, y, Math.sin(a) * s);
    // Folds: keep the ridges and push the grooves in
    const w = Math.sin(n.x * 7 + 3.2 * Math.sin(n.y * 5 + n.z * 2)) + Math.sin(n.y * 9 + 3 * Math.sin(n.z * 6 - n.x * 2));
    if (Math.abs(w) < 0.5 || Math.abs(n.z) < 0.055) continue;
    const d = 1 + 0.045 * Math.sign(w) * Math.min(Math.abs(w), 1);
    const flat = n.y < -0.25 ? 1 - (-0.25 - n.y) * 0.42 : 1;
    pts.push(V(n.x * 1.42 * d, n.y * 1.08 * d * flat + (n.x < 0 ? 0 : -0.05 * n.x), n.z * 1.12 * d));
  }
  for (let i = 0; i < 420; i++) { const y = 1 - (2 * i) / 420, a = i * 2.4, s = Math.sqrt(1 - y * y); pts.push(V(-0.92 + Math.cos(a) * s * 0.5, -0.86 + y * 0.32, Math.sin(a) * s * 0.55)); }
  for (let i = 0; i < 170; i++) { const a = i * 2.4, h = i / 170; pts.push(V(-0.42 - h * 0.14 + Math.cos(a) * 0.17, -0.85 - h * 0.72, Math.sin(a) * 0.17)); }
  const color = new THREE.Color(), cols = pts.flatMap((p) => color.set("#2b86ff").lerp(new THREE.Color("#8af0ff"), Math.min(1, Math.max(0, p.y * 0.5 + 0.45 + r() * 0.3))).toArray());
  const cloud = new THREE.BufferGeometry().setFromPoints(pts);
  cloud.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const mind = new THREE.Group();
  mind.position.y = 1.85;
  mind.add(new THREE.Points(cloud, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false })));
  const hub = pts.filter((_, i) => i % 11 === 0), links = hub.flatMap((p, i) => hub.slice(i + 1).filter((q) => p.distanceTo(q) < 0.4).slice(0, 3).map((q) => [p, q] as const));
  mind.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(links.flat()), new THREE.LineBasicMaterial({ color: "#46b4ff", transparent: true, opacity: 0.6 })));
  const inside = mesh(new THREE.SphereGeometry(1, 40, 28).scale(1.3, 0.94, 1.02), new THREE.MeshBasicMaterial({ color: "#0a2f7a", transparent: true, opacity: 0.6 }), V(), mind);
  inside.castShadow = false;
  const sparks = many(new THREE.SphereGeometry(0.032, 8, 6), glowMat("#ffffff"), Array.from({ length: 46 }, () => V()), mind);
  sparks.castShadow = false;
  group.add(mind);
  // The AI chip at the centre
  const core = new THREE.Group();
  core.position.set(0.1, 1.85, 1.24);
  mesh(box(1.04, 1.04, 0.12, 0.06), mat("#0c2c66", 0.3, 0.6), V(), core);
  const face = canvasTexture(256, 256, (g) => { g.fillStyle = "#0a2350"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#7fe6ff"; g.lineWidth = 7; g.strokeRect(22, 22, 212, 212); g.fillStyle = "#fff"; g.font = `800 128px ${FONT}`; g.textAlign = "center"; g.fillText("AI", 128, 174); });
  mesh(new THREE.PlaneGeometry(0.94, 0.94), new THREE.MeshBasicMaterial({ map: face, toneMapped: false }), V(0, 0, 0.062), core);
  const pins: THREE.Vector3[] = [];
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) pins.push(V((i - 3) * 0.13, s * 0.6, 0), V(s * 0.6, (i - 3) * 0.13, 0));
  many(new THREE.BoxGeometry(0.06, 0.06, 0.04), paint.gold(), pins, core);
  group.add(core);
  const turn = rings(group, 1.75), o = new THREE.Object3D();
  return { group, el: 8, dist: 8.6, y: 1.55, frame(t) {
    mind.rotation.y = Math.sin(t * 0.3) * 0.32;
    core.position.y = 1.85 + Math.sin(t * 1.1) * 0.03;
    for (let i = 0; i < 46; i++) {
      const k = t * (0.7 + (i % 5) * 0.13) + i * 0.37, l = links[(i * 53 + Math.floor(k) * 97) % links.length];
      o.position.lerpVectors(l[0], l[1], k % 1); o.updateMatrix(); sparks.setMatrixAt(i, o.matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
    turn(t);
  } };
};

const card = (title: string, draw: (g: CanvasRenderingContext2D) => void) => canvasTexture(360, 240, (g) => {
  g.fillStyle = "#0c2657"; g.fillRect(0, 0, 360, 240); g.fillStyle = "#123a80"; g.fillRect(0, 0, 360, 54);
  g.fillStyle = "#fff"; g.font = `700 28px ${FONT}`; g.fillText(title, 20, 37); draw(g);
});
const erp = (): Scene => {
  const group = new THREE.Group(), alu = mat("#c3cad6", 0.32, 0.9), laptop = new THREE.Group();
  mesh(box(3.3, 0.1, 2.15, 0.05), alu, V(0, 0.32, 0.35), laptop);
  const keys: THREE.Vector3[] = [];
  for (let i = 0; i < 14; i++) for (let j = 0; j < 5; j++) if (j < 4 || i < 4 || i > 9) keys.push(V((i - 6.5) * 0.205, 0.375, -0.42 + j * 0.2));
  many(box(0.175, 0.03, 0.17, 0.02), mat("#1a2130", 0.6), keys, laptop);
  mesh(box(0.8, 0.03, 0.02, 0.01), mat("#1a2130", 0.6), V(0, 0.375, 0.49), laptop);
  mesh(box(1.05, 0.012, 0.6, 0.01), mat("#aab2c0", 0.4, 0.8), V(0, 0.373, 0.98), laptop);
  const lid = new THREE.Group();
  lid.position.set(0, 0.36, -0.72);
  lid.rotation.x = -0.24;
  mesh(box(3.3, 2.1, 0.07, 0.05), alu, V(0, 1.05, 0), lid);
  const view = canvasTexture(1280, 800, (g) => {
    g.fillStyle = "#071737"; g.fillRect(0, 0, 1280, 800);
    g.fillStyle = "#0d2757"; g.fillRect(0, 0, 210, 800);
    g.fillStyle = "#fff"; g.font = `800 58px ${FONT}`; g.fillText("ERP", 40, 90);
    g.font = `500 27px ${FONT}`; ["Finance", "Sales", "Stock", "People", "Projects", "Reports"].forEach((s, i) => { g.fillStyle = i ? "#9fb7e2" : "#ffc83d"; g.fillText(s, 40, 172 + i * 62); });
    const tile = (x: number, y: number, w: number, h: number, t: string) => { g.fillStyle = "#0f2d65"; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.fillStyle = "#cfe0ff"; g.font = `600 26px ${FONT}`; g.fillText(t, x + 24, y + 42); };
    tile(240, 30, 640, 420, "Orders by month"); tile(904, 30, 346, 420, "Stock by site"); tile(240, 474, 500, 296, "Cash flow"); tile(764, 474, 486, 296, "Approvals");
    [["#2f8bff", 0, 2.7], ["#57dcff", 2.7, 4.6], ["#ffc83d", 4.6, 6.28]].forEach(([c, a, b]) => { g.strokeStyle = c as string; g.lineWidth = 44; g.beginPath(); g.arc(1077, 262, 104, (a as number) - 1.57, (b as number) - 1.6); g.stroke(); });
    g.strokeStyle = "#57dcff"; g.lineWidth = 7; g.beginPath(); [0, 40, 22, 78, 60, 118, 104, 150].forEach((v, i) => g[i ? "lineTo" : "moveTo"](272 + i * 62, 730 - v)); g.stroke();
    ["Purchase order", "Leave request", "Vendor invoice"].forEach((s, i) => { g.fillStyle = "#fff"; g.font = `500 26px ${FONT}`; g.fillText(s, 790, 572 + i * 66); g.fillStyle = i === 1 ? "#ffc83d" : "#2f8bff"; g.beginPath(); g.roundRect(1120, 542 + i * 66, 100, 42, 8); g.fill(); });
  });
  mesh(new THREE.PlaneGeometry(3.12, 1.95), new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), V(0, 1.05, 0.037), lid);
  const heights = [0.32, 0.46, 0.4, 0.6, 0.52, 0.7, 0.62, 0.8], bars = heights.map((_, i) => mesh(new THREE.PlaneGeometry(0.12, 1).translate(0, 0.5, 0), glowMat(i === 7 ? GOLD : "#2f8bff"), V(-0.86 + i * 0.185, 0.96, 0.042), lid));
  laptop.add(lid);
  group.add(laptop);
  const cards = ([["Stock", (g) => { for (let i = 0; i < 12; i++) { g.fillStyle = [3, 8].includes(i) ? "#ffc83d" : "#2f8bff"; g.fillRect(24 + (i % 6) * 53, 80 + Math.floor(i / 6) * 70, 42, 54); } }],
    ["People", (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = ["#57dcff", "#2f8bff", "#ffc83d", "#8fb5ff"][i]; g.beginPath(); g.arc(62 + i * 78, 122, 23, 0, 7); g.fill(); g.beginPath(); g.arc(62 + i * 78, 200, 36, Math.PI, 0); g.fill(); } }],
    ["Finance", (g) => { g.strokeStyle = "#57dcff"; g.lineWidth = 8; g.beginPath(); [20, 60, 44, 96, 80, 130].forEach((v, i) => g[i ? "lineTo" : "moveTo"](28 + i * 60, 214 - v)); g.stroke(); }]] as [string, (g: CanvasRenderingContext2D) => void][]).map(([t, d], i) => {
    const p = new THREE.Group();
    p.position.copy([V(-2.05, 1.5, 0.55), V(2.05, 1.1, 0.75), V(1.85, 2.35, -0.1)][i]);
    p.rotation.y = i ? -0.42 : 0.42;
    mesh(box(1.06, 0.72, 0.04, 0.03), mat("#1b4a9e", 0.3, 0.5), V(), p);
    mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: card(t, d), toneMapped: false }), V(0, 0, 0.022), p);
    group.add(p);
    return p;
  });
  const turn = rings(group, 2);
  return { group, el: 14, dist: 10, y: 1.25, frame(t) {
    bars.forEach((b, i) => (b.scale.y = heights[i] * (0.86 + 0.14 * Math.sin(t * 1.4 + i * 0.9))));
    cards.forEach((c, i) => (c.position.y = [1.5, 1.1, 2.35][i] + Math.sin(t * 0.9 + i * 2) * 0.06));
    turn(t);
  } };
};

const cloudData = (): Scene => {
  const group = new THREE.Group(), r = rng(31), shell = mat("#141b2a", 0.4, 0.6), front = canvasTexture(256, 640, (g) => {
    g.fillStyle = "#0b111d"; g.fillRect(0, 0, 256, 640);
    for (let i = 0; i < 16; i++) { g.fillStyle = "#1c2740"; g.fillRect(12, 12 + i * 39, 232, 33); g.fillStyle = "#0b111d"; for (let k = 0; k < 14; k++) g.fillRect(82 + k * 11, 18 + i * 39, 6, 21); }
  });
  const lamps: THREE.Vector3[] = [];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.76, z = -Math.abs(i - 2) * 0.14;
    mesh(box(0.7, 1.72, 0.8, 0.03), shell, V(x, 0.88, z), group);
    mesh(new THREE.PlaneGeometry(0.62, 1.6), new THREE.MeshStandardMaterial({ map: front, roughness: 0.5, metalness: 0.4 }), V(x, 0.88, z + 0.405), group).castShadow = false;
    for (let k = 0; k < 16; k++) lamps.push(V(x - 0.235, 1.6 - k * 0.0975, z + 0.41), V(x - 0.185, 1.6 - k * 0.0975, z + 0.41));
  }
  const leds = many(new THREE.BoxGeometry(0.03, 0.03, 0.012), new THREE.MeshBasicMaterial({ toneMapped: false }), lamps, group), color = new THREE.Color();
  leds.castShadow = false;
  // The cloud: points on the outside of a few joined spheres
  const lumps = [[0, 0.1, 0, 0.72], [-0.78, -0.1, 0, 0.52], [0.8, -0.06, 0, 0.56], [-0.36, 0.42, 0, 0.5], [0.45, 0.34, 0.05, 0.46], [-1.18, -0.28, 0, 0.32], [1.24, -0.27, 0, 0.34]].map(([x, y, z, s]) => ({ c: V(x, y, z), s }));
  const pts = lumps.flatMap(({ c, s }, k) => Array.from({ length: Math.round(s * s * 3000) }, () => { const y = 1 - 2 * r(), a = r() * 6.283, q = Math.sqrt(1 - y * y); return V(Math.cos(a) * q, y, Math.sin(a) * q).multiplyScalar(s).add(c); }).filter((p) => p.y > -0.5 && lumps.every((l, j) => j === k || p.distanceTo(l.c) > l.s)));
  const cloud = new THREE.Group();
  cloud.position.y = 3;
  cloud.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), new THREE.PointsMaterial({ color: "#6fdcff", size: 0.034, transparent: true, opacity: 0.9, depthWrite: false })));
  for (const { c, s } of lumps) mesh(new THREE.SphereGeometry(s * 0.97, 32, 24), new THREE.MeshPhysicalMaterial({ color: "#1b63d8", emissive: "#0a3fa8", emissiveIntensity: 0.65, roughness: 0.35, transparent: true, opacity: 0.42, depthWrite: false }), c, cloud).castShadow = false;
  const up = new THREE.Shape([[-0.11, -0.36], [0.11, -0.36], [0.11, 0.04], [0.32, 0.04], [0, 0.42], [-0.32, 0.04], [-0.11, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)));
  mesh(new THREE.ExtrudeGeometry(up, { depth: 0.05, bevelSize: 0.02, bevelThickness: 0.02 }), glowMat("#ffffff"), V(0, 0.02, 0.78), cloud).castShadow = false;
  group.add(cloud);
  const streams = Array.from({ length: 34 }, (_, i) => ({ x: (r() - 0.5) * 3.1, z: (r() - 0.5) * 0.5, s: 0.35 + r() * 0.6, o: r(), up: i % 3 }));
  const drops = many(new THREE.BoxGeometry(0.014, 0.2, 0.014), add(glowMat(CYAN, 0.95)), streams.map(() => V()), group), o = new THREE.Object3D();
  drops.castShadow = false;
  const turn = rings(group, 2.2);
  let beat = -1;
  return { group, el: 12, dist: 10.6, y: 1.8, frame(t) {
    cloud.position.y = 3 + Math.sin(t * 0.8) * 0.05;
    const b = Math.floor(t * 5);
    if (b !== beat) { beat = b; lamps.forEach((_, i) => { const on = Math.sin(i * 12.9898 + Math.floor(b / (2 + (i % 5))) * 78.233) * 43758.5; leds.setColorAt(i, color.set(on - Math.floor(on) > 0.42 ? (i % 11 ? "#46d3ff" : GOLD) : "#12305c")); }); if (leds.instanceColor) leds.instanceColor.needsUpdate = true; }
    streams.forEach((d, i) => { const k = (d.o + t * d.s) % 1; o.position.set(d.x, 1.78 + (d.up ? k : 1 - k) * 0.92, d.z); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); });
    drops.instanceMatrix.needsUpdate = true;
    turn(t);
  } };
};

const shield = (): Scene => {
  const group = new THREE.Group(), body = new THREE.Group();
  const shape = (s: number) => { const p = new THREE.Shape(); p.moveTo(0, 1.35 * s); p.bezierCurveTo(0.4 * s, 1.1 * s, 0.8 * s, 1.0 * s, 1.1 * s, 1.0 * s); p.bezierCurveTo(1.16 * s, -0.1 * s, 0.75 * s, -0.95 * s, 0, -1.4 * s); p.bezierCurveTo(-0.75 * s, -0.95 * s, -1.16 * s, -0.1 * s, -1.1 * s, 1.0 * s); p.bezierCurveTo(-0.8 * s, 1.0 * s, -0.4 * s, 1.1 * s, 0, 1.35 * s); return p; };
  const slab = (s: number, d: number, z: number, m: THREE.Material) => mesh(new THREE.ExtrudeGeometry(shape(s), { depth: d, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 40 }), m, V(0, 0, z), body);
  slab(1.12, 0.16, -0.14, mat("#b9c6da", 0.2, 1));
  slab(0.99, 0.12, -0.03, mat("#0b2f73", 0.22, 0.6, { clearcoat: 1, emissive: "#062a75", emissiveIntensity: 0.6 }));
  const line = shape(0.86).getPoints(60).map((p) => V(p.x, p.y, 0.16));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line, true), 240, 0.014, 6, true), glowMat(CYAN), V(), body).castShadow = false;
  const lock = new THREE.Group(), steel = mat("#e6edf8", 0.2, 0.9);
  mesh(box(0.86, 0.68, 0.24, 0.09), steel, V(0, -0.2, 0.3), lock);
  mesh(new THREE.TorusGeometry(0.27, 0.07, 16, 40, Math.PI), steel, V(0, 0.3, 0.3), lock);
  for (const s of [-1, 1]) mesh(rod(0.07, 0.22), steel, V(s * 0.27, 0.2, 0.3), lock);
  mesh(rod(0.085, 0.02).rotateX(Math.PI / 2), glowMat("#0b4fc4"), V(0, -0.13, 0.425), lock);
  mesh(box(0.06, 0.2, 0.02, 0.02), glowMat("#0b4fc4"), V(0, -0.27, 0.425), lock);
  body.add(lock);
  body.position.y = 1.85;
  group.add(body);
  const radar = new THREE.Group();
  radar.position.set(0, 1.85, -0.45);
  const arcs = [[1.62, 1.66, 0.4, 1.8], [1.62, 1.66, 3.2, 1.5], [1.82, 1.94, 1, 0.9], [1.82, 1.94, 4, 1.5], [2.08, 2.095, 0, 6.283]].map(([a, b, s, l], i) => mesh(new THREE.RingGeometry(a, b, 90, 1, s, l), glowMat(i % 2 ? BLUE : CYAN, 0.65), V(), radar));
  const ticks: THREE.Vector3[] = Array.from({ length: 72 }, (_, i) => V(Math.cos(i * 0.0873) * 2.2, Math.sin(i * 0.0873) * 2.2, 0));
  many(new THREE.BoxGeometry(0.025, 0.025, 0.01), glowMat(CYAN), ticks, radar);
  group.add(radar);
  // Threats that stop at the outer ring
  const seeds = Array.from({ length: 16 }, (_, i) => ({ a: i * 2.4, o: (i * 0.37) % 1 })), hits = many(new THREE.SphereGeometry(0.045, 10, 8), glowMat("#ff6a5c"), seeds.map(() => V()), radar), o = new THREE.Object3D();
  const turn = rings(group, 1.6);
  return { group, el: 6, dist: 10.4, y: 1.75, frame(t) {
    body.rotation.y = Math.sin(t * 0.6) * 0.34;
    arcs.forEach((a, i) => (a.rotation.z = t * [0.3, 0.3, -0.22, -0.22, 0][i]));
    seeds.forEach((s, i) => { const k = (s.o + t * 0.28) % 1, d = 2.9 - Math.min(k / 0.6, 1) * 0.68; o.position.set(Math.cos(s.a) * d, Math.sin(s.a) * d, 0); o.scale.setScalar(k < 0.6 ? smooth(k * 4) : Math.max(0, 1 - (k - 0.6) * 5)); o.updateMatrix(); hits.setMatrixAt(i, o.matrix); });
    hits.instanceMatrix.needsUpdate = true;
    turn(t);
  } };
};

const training = (): Scene => {
  const group = new THREE.Group(), r = rng(12);
  const skin = canvasTexture(1400, 940, (g) => {
    g.fillStyle = "#0a2c63"; g.fillRect(0, 0, 1400, 940);
    g.strokeStyle = "#17509f"; g.lineWidth = 4;
    for (let i = 0; i < 70; i++) { const x = r() * 1400, y = r() * 940, a = 60 + r() * 220, d = (r() - 0.5) * 120; g.beginPath(); g.moveTo(x, y); g.lineTo(x + a, y); g.lineTo(x + a + Math.abs(d), y + d); g.lineTo(x + a + Math.abs(d) + 120, y + d); g.stroke(); }
    g.fillStyle = "#d9b36a"; for (let i = 0; i < 170; i++) { g.beginPath(); g.arc(r() * 1400, r() * 940, 4, 0, 7); g.fill(); }
    g.strokeStyle = g.fillStyle = "#e8f0ff"; g.lineWidth = 4; g.font = `700 44px ${FONT}`; g.fillText("TattvaSilicon", 60, 500);
    g.font = `500 28px ${FONT}`; g.fillText("Learn board", 60, 540); g.fillText("CLOCK", 1130, 250); g.fillText("COUNT", 830, 852); g.strokeRect(520, 300, 380, 380);
  });
  const edge = mat("#0a234f", 0.5);
  mesh(new THREE.BoxGeometry(4.2, 0.1, 2.82), [edge, edge, mat("#ffffff", 0.42, 0.15, { map: skin, clearcoat: 0.5 }), edge, edge, edge], V(0, 0.3, 0), group);
  const c = makeChip(false); c.group.scale.setScalar(0.225); c.group.position.set(0.03, 0.35, 0.06); group.add(c.group);
  const pins: THREE.Vector3[] = [];
  for (let i = 0; i < 28; i++) for (const z of [-1.28, -1.17]) pins.push(V(-1.85 + i * 0.11, 0.48, z));
  many(new THREE.BoxGeometry(0.035, 0.28, 0.035), paint.gold(), pins, group);
  mesh(box(3.1, 0.09, 0.24, 0.01), paint.dark(), V(-0.365, 0.39, -1.225), group);
  mesh(box(0.42, 0.17, 0.4, 0.06), paint.steel(), V(-2.0, 0.43, -0.45), group);
  mesh(box(0.55, 0.26, 0.5, 0.02), paint.steel(), V(-1.95, 0.48, 0.55), group);
  const cans = [V(1.35, 0.5, -0.75), V(1.62, 0.5, -0.75)]; many(rod(0.11, 0.28), paint.steel(), cans, group);
  const small: THREE.Vector3[] = []; for (let i = 0; i < 30; i++) small.push(V(-1.4 + (i % 10) * 0.12, 0.37, -0.85 + Math.floor(i / 10) * 0.14));
  many(new THREE.BoxGeometry(0.07, 0.04, 0.05), mat("#8a7357", 0.6), small, group);
  for (let i = 0; i < 3; i++) { mesh(box(0.26, 0.1, 0.26, 0.02), paint.steel(), V(-1.55 + i * 0.38, 0.4, 1.08), group); mesh(rod(0.075, 0.08), paint.dark(), V(-1.55 + i * 0.38, 0.48, 1.08), group); }
  // Two digits and eight lamps that count
  const digits = [0, 1].map((k) => {
    const d = new THREE.Group(); d.position.set(1.36 + k * 0.42, 0.42, 0.02); group.add(d);
    mesh(box(0.4, 0.16, 0.6, 0.02), mat("#0b0e14", 0.35), V(), d);
    return [[0, -0.21, 1], [0.1, -0.105, 0], [0.1, 0.105, 0], [0, 0.21, 1], [-0.1, 0.105, 0], [-0.1, -0.105, 0], [0, 0, 1]].map(([x, z, flat]) => mesh(new THREE.BoxGeometry(flat ? 0.16 : 0.034, 0.012, flat ? 0.034 : 0.17), new THREE.MeshBasicMaterial({ toneMapped: false }), V(x, 0.083, z), d).material);
  });
  const lamps = Array.from({ length: 8 }, (_, i) => mesh(box(0.13, 0.08, 0.18, 0.03), new THREE.MeshBasicMaterial({ toneMapped: false }), V(1.78 - i * 0.24, 0.39, 0.98), group).material);
  const shapes = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111, 119, 124, 57, 94, 121, 113], bed = rings(group, 2.4);
  group.rotation.x = 0.2;
  return { group, el: 34, dist: 10.6, y: 0.4, frame(t) {
    const n = Math.floor(t * 3) % 256;
    lamps.forEach((m, i) => m.color.set((n >> i) & 1 ? GOLD : "#4d4020"));
    digits.forEach((segs, k) => { const v = shapes[k ? n & 15 : n >> 4]; segs.forEach((m, i) => m.color.set((v >> i) & 1 ? "#5fe3ff" : "#13202c")); });
    bed(t);
  } };
};

const placement = (): Scene => {
  const group = new THREE.Group(), board = makeBoard(6, 1.6, 61), c = makeChip(false), dark = paint.dark();
  c.group.scale.setScalar(0.62);
  group.add(board.group, c.group);
  const light = halo(3, group, 0.014);
  for (const s of [-1, 1]) { mesh(box(3.2, 0.2, 0.2, 0.04), dark, V(0, 0.1, s * 1.5), group); mesh(box(0.2, 0.2, 3.2, 0.04), dark, V(s * 1.5, 0.1, 0), group); }
  const pads: THREE.Vector3[] = []; for (let i = 0; i < 17; i++) for (let j = 0; j < 17; j++) pads.push(V((i - 8) * 0.152, 0.02, (j - 8) * 0.152));
  many(rod(0.032, 0.03, 0.032, 10), paint.gold(), pads, group);
  const lever = new THREE.Group(); lever.position.set(1.72, 0.14, -1.45); group.add(lever);
  mesh(pill(0.03, 2.8).rotateX(Math.PI / 2), paint.steel(), V(0, 0, 1.45), lever);
  return { group, el: 30, dist: 11.2, y: 0.6, frame(t) {
    const k = t % 9, seat = between(k, 1, 3.2) - between(k, 7.6, 8.8), lock = between(k, 3.2, 4) - between(k, 6.8, 7.6);
    c.group.position.y = 0.06 + (1 - seat) * 1.9;
    c.group.rotation.y = (1 - seat) * 0.5;
    lever.rotation.x = -(1 - lock) * 0.9;
    light.opacity = 0.1 + lock * 0.9;
    board.run(lock > 0.5 ? t : 1e4);
  } };
};

const makers: Record<string, () => Scene> = { "custom-silicon": chip, "robotics-iot": robot, "agentic-ai": brain, enterprise: erp, "cloud-data": cloudData, cybersecurity: shield, "semiconductor-training": training, placement };

// The page opens on the robot arm placing a chip; after that each service has its own scene
const order = ["robotics-iot", ...services.map((s) => s.id)];

/** Its value is the reading position on the Services page. Between two services both scenes follow the scroll: one rises away as the next comes up. */
export const makeServices: MakeModel<number> = (stage: Stage) => {
  const made = new Map<string, Scene>();
  const { scene, camera } = stage;
  const blue = new THREE.PointLight("#2f7bff", 40, 22); blue.position.set(5, 3.5, -5);
  const warm = new THREE.PointLight("#ffc83d", 12, 16); warm.position.set(-6, 3, 5);
  scene.add(blue, warm);
  let goal = 0, at = -1, snap = false;
  const cam = { el: 25, dist: 10, y: 0.8 };
  const get = (id: string) => { let s = made.get(id); if (!s) { s = makers[id](); made.set(id, s); scene.add(s.group); } return s; };
  return {
    set(v) {
      if (Math.round(v) !== Math.round(goal)) stage.resetTurn();
      // On phones the view moves to another place on the page, so the new scene is simply there
      if (matchMedia("(max-width: 1023px)").matches) { snap = v !== goal; at = v; }
      goal = v;
    },
    theme(light) { blue.intensity = light ? 14 : 40; },
    frame(t, dt) {
      at = at < 0 ? goal : ease(at, goal, dt, 7);
      const i = Math.min(Math.floor(at + 0.001), order.length - 2), f = Math.max(at - i, 0);
      const parts = f < 0.02 ? [[order[i], 0]] : f > 0.98 ? [[order[i + 1], 0]] : [[order[i], between(f, 0, 0.74)], [order[i + 1], between(f, 0.26, 1) - 1]];
      made.forEach((x) => (x.group.visible = false));
      for (const [id, off] of parts as [string, number][]) {
        // off: 0 in place, towards 1 it leaves upwards, from -1 it arrives from below
        const x = get(id), far = Math.abs(off);
        if (far > 0.985) continue;
        x.group.visible = true;
        x.group.scale.setScalar(1 - far * 0.45);
        x.group.position.y = off * 4.6;
        x.group.rotation.y = stage.turn.x - off * 1.5 - 0.42 + (stage.still ? 0 : Math.sin(t * 0.24) * 0.22);
        x.frame(t, dt);
      }
      // Build the next scene while this one is at rest, so that the change itself never stutters
      if (f < 0.02 && !made.has(order[i + 1])) get(order[i + 1]).group.visible = false;
      const s = get(order[f > 0.5 ? i + 1 : i]);
      if (snap) { dt = 9; snap = false; }
      cam.el = ease(cam.el, s.el ?? 25, dt, 4);
      cam.dist = ease(cam.dist, (s.dist ?? 10) * Math.max(0.92, 1.02 / stage.aspect), dt, 4);
      cam.y = ease(cam.y, s.y ?? 0.8, dt, 4);
      const e = THREE.MathUtils.degToRad(cam.el) + stage.turn.y;
      camera.position.set(0, cam.y + Math.sin(e) * cam.dist, Math.cos(e) * cam.dist);
      camera.lookAt(0, cam.y, 0);
    },
  };
};
