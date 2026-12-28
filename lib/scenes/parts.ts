import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { drawDie, lidTexture } from "@/lib/chipScene";

/** Pieces shared by the 3D scenes: a complete chip, simple shapes, and painted screens. */
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const mat = (color: string, roughness = 0.4, metalness = 0, more: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...more });
export const glowMat = (color: string, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1, toneMapped: false });
export const paint = {
  white: () => mat("#e9eef6", 0.28, 0.05, { clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  dark: () => mat("#171c26", 0.45, 0.45),
  steel: () => mat("#aab3c2", 0.28, 1),
  gold: () => mat("#ffc65a", 0.25, 1),
  navy: () => mat("#0d2a5e", 0.4, 0.35),
};
export function mesh<M extends THREE.Material | THREE.Material[]>(geo: THREE.BufferGeometry, m: M, at: THREE.Vector3 = V(), parent?: THREE.Object3D) {
  const x = new THREE.Mesh(geo, m);
  x.position.copy(at);
  x.castShadow = x.receiveShadow = true;
  parent?.add(x);
  return x;
}
export const box = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const rod = (r: number, h: number, r2 = r, n = 40) => new THREE.CylinderGeometry(r2, r, h, n);
export const pill = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 10, 28);
export function many(geo: THREE.BufferGeometry, m: THREE.Material, at: THREE.Vector3[], parent?: THREE.Object3D) {
  const x = new THREE.InstancedMesh(geo, m, at.length), t = new THREE.Matrix4();
  at.forEach((p, i) => x.setMatrixAt(i, t.makeTranslation(p)));
  x.castShadow = x.receiveShadow = true;
  x.frustumCulled = false;
  parent?.add(x);
  return x;
}
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const dieTexture = (size = 1024) => canvasTexture(size, size, (g) => drawDie(g, size, size > 1200));
export const dieMat = (map: THREE.Texture, shine = 0.16) => new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: shine, metalness: 0.8, roughness: 0.26, iridescence: 0.55, iridescenceIOR: 1.7, clearcoat: 0.6, clearcoatRoughness: 0.15 });
export const FONT = '"Red Hat Display Variable", "Segoe UI", sans-serif';

/** A finished chip, 4.3 wide, sitting on y = 0: solder balls, substrate, pads, capacitors, die and lid. */
export function makeChip(die = true) {
  const group = new THREE.Group(), gold = paint.gold();
  const sub = mesh(box(4.3, 0.16, 4.3, 0.05), mat("#0b2f25", 0.38, 0.2), V(0, 0.2, 0), group);
  const balls: THREE.Vector3[] = [], pads: THREE.Vector3[] = [], caps: THREE.Vector3[] = [];
  for (let i = 0; i < 17; i++) for (let j = 0; j < 17; j++) if (i < 3 || j < 3 || i > 13 || j > 13) balls.push(V((i - 8) * 0.245, 0.06, (j - 8) * 0.245));
  many(new THREE.SphereGeometry(0.075, 10, 8), gold, balls, group);
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) pads.push(V((i - 12.5) * 0.158, 0.283, s * 2.02), V(s * 2.02, 0.283, (i - 12.5) * 0.158));
  many(new THREE.BoxGeometry(0.08, 0.015, 0.08), gold, pads, group);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) caps.push(V((i - 3) * 0.32, 0.33, s * 1.42), V(s * 1.42, 0.33, (i - 3) * 0.32));
  many(box(0.15, 0.1, 0.15, 0.02), mat("#75634b", 0.55, 0.2), caps, group);
  const side = mat("#5f7192", 0.3, 0.8);
  let core: THREE.Mesh | null = null;
  if (die) core = mesh(new THREE.BoxGeometry(1.9, 0.09, 1.9), [side, side, dieMat(dieTexture()), side, side, side], V(0, 0.33, 0), group);
  const lid = new THREE.Group(), steel = mat("#b9bec6", 0.3, 1), mark = lidTexture();
  mesh(box(3.62, 0.1, 3.62, 0.05), steel, V(), lid);
  mesh(box(3.12, 0.3, 3.12, 0.1), steel, V(0, 0.12, 0), lid);
  mesh(new THREE.PlaneGeometry(2.88, 2.88).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: mark.map, bumpMap: mark.bump, bumpScale: 1.5, metalness: 0.95, roughness: 0.3 }), V(0, 0.272, 0), lid).castShadow = false;
  lid.position.y = 0.43;
  group.add(lid);
  return { group, sub, die: core, lid };
}

/** Lines of light that run out from a square on a dark board. Returns the board and a function that moves the light. */
export function makeBoard(size: number, inner: number, seed = 21) {
  const r = rng(seed), group = new THREE.Group(), S = 1024, px = (v: number) => (v / size + 0.5) * S;
  const traces: [number, number][][] = [];
  for (let side = 0; side < 4; side++) for (let i = 0; i < 18; i++) {
    const u = ((i - 8.5) / 9) * inner * 0.92, a = inner + 0.08 + r() * 0.5, jog = Math.sign(u) * (0.1 + Math.abs(u) * (0.5 + r() * 0.5));
    const pts: [number, number][] = [[u, inner], [u, a], [u + jog, a + Math.abs(jog)], [u + jog, Math.min(a + Math.abs(jog) + 0.4 + r() * 1.6, size / 2 - 0.12)]];
    traces.push(pts.map(([x, z]) => (side === 0 ? [x, z] : side === 1 ? [z, -x] : side === 2 ? [-x, -z] : [-z, x])));
  }
  const draw = (line: string, bg: string, dot: string) => canvasTexture(S, S, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.strokeStyle = line; g.fillStyle = dot; g.lineWidth = 4; g.lineJoin = "round";
    for (const t of traces) {
      g.beginPath(); t.forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](px(x), px(z))); g.stroke();
      const [x, z] = t[3]; g.beginPath(); g.arc(px(x), px(z), 7, 0, 7); g.fill();
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: draw("#1d4c94", "#071633", "#c79a4e"), emissive: "#ffffff", emissiveMap: draw("#1b62d8", "#000000", "#2b8cff"), emissiveIntensity: 0.8, roughness: 0.55, metalness: 0.2 });
  const edge = mat("#0a1f45", 0.5, 0.2);
  mesh(new THREE.BoxGeometry(size, 0.08, size), [edge, edge, m, edge, edge, edge], V(0, -0.04, 0), group).castShadow = false;
  const sparks = many(new THREE.BoxGeometry(0.16, 0.012, 0.035), glowMat("#a5ecff"), traces.map(() => V()), group);
  sparks.castShadow = false;
  const o = new THREE.Object3D(), seeds = traces.map(() => [r() * 5, 0.7 + r() * 0.8]);
  const run = (time: number) => {
    traces.forEach((t, i) => {
      const seg = t.slice(1).map((p, k) => Math.hypot(p[0] - t[k][0], p[1] - t[k][1])), all = seg[0] + seg[1] + seg[2];
      let d = (seeds[i][0] + time * seeds[i][1]) % (all + 1.4), k = 0;
      o.scale.setScalar(d < all ? 1 : 0);
      while (k < 2 && d > seg[k]) d -= seg[k++];
      const f = Math.min(d / seg[k], 1), [x0, z0] = t[k], [x1, z1] = t[k + 1];
      o.position.set(x0 + (x1 - x0) * f, 0.008, z0 + (z1 - z0) * f);
      o.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
      o.updateMatrix();
      sparks.setMatrixAt(i, o.matrix);
    });
    sparks.instanceMatrix.needsUpdate = true;
  };
  run(2);
  return { group, run };
}

/** A white industrial robot arm that can reach a point. Its base stands at the origin. */
export function makeArm() {
  const group = new THREE.Group(), white = paint.white(), dark = paint.dark(), steel = paint.steel(), blue = glowMat("#38c6ff");
  const A = 1.35, B = 1.3, H = 0.72;
  mesh(rod(0.5, 0.12), dark, V(0, 0.06, 0), group);
  mesh(rod(0.42, 0.28, 0.38), white, V(0, 0.26, 0), group);
  mesh(rod(0.4, 0.03), blue, V(0, 0.415, 0), group);
  const turn = new THREE.Group(); group.add(turn);
  mesh(box(0.5, 0.56, 0.46, 0.14), white, V(0, H - 0.1, 0), turn);
  const joint = (parent: THREE.Object3D, r: number, w: number) => {
    mesh(rod(r, w).rotateX(Math.PI / 2), dark, V(), parent);
    for (const s of [-1, 1]) { mesh(rod(r * 0.78, 0.04).rotateX(Math.PI / 2), white, V(0, 0, s * (w / 2 + 0.01)), parent); mesh(new THREE.TorusGeometry(r * 0.52, 0.014, 8, 40), blue, V(0, 0, s * (w / 2 + 0.032)), parent); }
  };
  const upper = new THREE.Group(); upper.position.y = H; turn.add(upper);
  joint(upper, 0.27, 0.56);
  mesh(pill(0.185, A - 0.5), white, V(0, A / 2, 0), upper);
  mesh(box(0.13, A * 0.55, 0.4, 0.05), dark, V(0, A / 2, 0), upper);
  const fore = new THREE.Group(); fore.position.y = A; upper.add(fore);
  joint(fore, 0.225, 0.48);
  mesh(rod(0.18, B - 0.42, 0.115), white, V(0, B / 2 - 0.04, 0), fore);
  mesh(rod(0.128, 0.05), blue, V(0, B - 0.29, 0), fore);
  const wrist = new THREE.Group(); wrist.position.y = B; fore.add(wrist);
  joint(wrist, 0.13, 0.28);
  mesh(rod(0.1, 0.2), steel, V(0, 0.2, 0), wrist);
  mesh(box(0.44, 0.1, 0.18, 0.03), dark, V(0, 0.33, 0), wrist);
  const fingers = [-1, 1].map((s) => {
    const f = new THREE.Group(); wrist.add(f);
    mesh(box(0.05, 0.26, 0.12, 0.02), steel, V(0, 0.48, 0), f);
    mesh(box(0.05, 0.09, 0.13, 0.02), dark, V(-s * 0.02, 0.6, 0), f);
    return f;
  });
  return {
    group,
    /** x, y, z: where the fingertips go. grip: distance between the fingers. */
    reach(x: number, y: number, z: number, grip: number) {
      turn.rotation.y = -Math.atan2(z, x);
      // The wrist points straight down, so it stops above the target
      const d = Math.hypot(x, z), h = y + 0.66 - H, l = Math.min(Math.hypot(d, h), A + B - 0.01);
      const up = Math.atan2(h, d), a = Math.acos((A * A + l * l - B * B) / (2 * A * l)), b = Math.acos((A * A + B * B - l * l) / (2 * A * B));
      upper.rotation.z = up + a - Math.PI / 2;
      fore.rotation.z = b - Math.PI;
      wrist.rotation.z = -Math.PI - upper.rotation.z - fore.rotation.z;
      fingers.forEach((f, i) => (f.position.x = (i ? 1 : -1) * (grip / 2 + 0.025)));
    },
  };
}
