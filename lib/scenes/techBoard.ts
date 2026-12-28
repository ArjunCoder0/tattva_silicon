import * as THREE from "three";
import { technology } from "@/lib/content";
import { between, ease, track, type MakeModel } from "@/lib/stage";
import { FONT, V, box, canvasTexture, glowMat, many, mat, mesh, paint, rng } from "./parts";

/**
 * One long circuit board with a chip for each area of `technology` and a smaller chip for each platform.
 * Its value: 0 is the whole board, 1 to 6 visit one area each, 7 lights everything.
 */
const spots = [[-7.6, -4], [0, -4], [7.6, -4], [7.6, 4], [0, 4], [-7.6, 4]].map(([x, z]) => V(x, 0, z));
const W = 25, D = 17;
// Drawn on each lid, in a 100 x 100 box
const icons = [
  "M30 30h40v40h-40zM42 42h16v16h-16zM38 30v-12M50 30v-12M62 30v-12M38 82v-12M50 82v-12M62 82v-12M30 38h-12M30 50h-12M30 62h-12M82 38h-12M82 50h-12M82 62h-12",
  "M50 34a10 10 0 1 0 .1 0M22 24a7 7 0 1 0 .1 0M78 24a7 7 0 1 0 .1 0M22 66a7 7 0 1 0 .1 0M78 66a7 7 0 1 0 .1 0M28 35l14 6M72 35l-14 6M28 69l14-18M72 69l-14-18",
  "M20 82V32h32v50M52 82V18h28v64M14 82h72M29 44h14M29 56h14M29 68h14M62 32h9M62 45h9M62 58h9",
  "M16 22h68v56H16zM16 36h68M36 50l-9 8 9 8M64 50l9 8-9 8M54 48l-8 20",
  "M30 60a15 15 0 0 1 2-30a20 20 0 0 1 38-2a16 16 0 0 1 2 32zM34 72h32M40 84h20",
  "M50 14l30 11v24q0 24-30 38q-30-14-30-38V25zM36 50l10 11 19-22",
];

export const makeTechBoard: MakeModel<number> = (stage) => {
  const { scene, camera } = stage, r = rng(31);
  const all = new THREE.Group(); scene.add(all);
  // Printed board with quiet traces
  const skin = canvasTexture(2048, 1392, (g) => {
    g.fillStyle = "#061430"; g.fillRect(0, 0, 2048, 1392);
    g.strokeStyle = "#123672"; g.lineWidth = 3; g.fillStyle = "#1f56a8";
    for (let b = 0; b < 46; b++) {
      const x = r() * 2048, y = r() * 1392, a = 60 + r() * 260, d = (r() > 0.5 ? 1 : -1) * (30 + r() * 110), l = 60 + r() * 240, n = 2 + Math.floor(r() * 5);
      for (let k = 0; k < n; k++) { const o = k * 13; g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + a - Math.sign(d) * o, y + o); g.lineTo(x + a - Math.sign(d) * o + Math.abs(d), y + o + d); g.lineTo(x + a + Math.abs(d) + l - k * 20, y + o + d); g.stroke(); g.beginPath(); g.arc(x + a + Math.abs(d) + l - k * 20, y + o + d, 5, 0, 7); g.fill(); }
    }
  });
  const edge = mat("#0a1f45", 0.5, 0.3);
  mesh(new THREE.BoxGeometry(W, 0.14, D), [edge, edge, mat("#ffffff", 0.5, 0.25, { map: skin }), edge, edge, edge], V(0, -0.07, 0), all).castShadow = false;
  many(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 32), paint.gold(), [-1, 1].flatMap((x) => [-1, 1].map((z) => V((x * W) / 2 - x * 0.6, 0.01, (z * D) / 2 - z * 0.6))), all);
  many(new THREE.BoxGeometry(0.16, 0.07, 0.09), mat("#8a7357", 0.6), Array.from({ length: 150 }, () => V((r() - 0.5) * (W - 1), 0.035, (r() - 0.5) * (D - 1))).filter((p) => spots.every((s) => p.distanceTo(s) > 3.2)), all);

  const flow = { value: 0 };
  const glowMap = canvasTexture(256, 256, (g) => { const k = g.createRadialGradient(128, 128, 20, 128, 128, 128); k.addColorStop(0, "#3d92ff"); k.addColorStop(0.5, "#123f94"); k.addColorStop(1, "#000000"); g.fillStyle = k; g.fillRect(0, 0, 256, 256); });
  /** A flat wire that light runs along. `lit` 0..1, `grow` 0..1 is how much of it has power. */
  const wire = (pts: THREE.Vector3[], w: number, n: number) => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    pts.slice(1).forEach((p, i) => path.add(new THREE.LineCurve3(pts[i], p)));
    const lit = { value: 0 }, grow = { value: 1 };
    const m = mesh(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 72, w, 6), new THREE.ShaderMaterial({
      uniforms: { t: flow, n: { value: n }, lit, grow },
      vertexShader: "varying float x; void main(){ x=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `uniform float t,n,lit,grow; varying float x;
        void main(){
          float on = lit * step(x, grow) * step(.001, grow);
          float p = smoothstep(.62, 1., fract(x*n - t*.55));
          vec3 c = mix(vec3(.035,.11,.26), mix(vec3(.1,.5,1.), vec3(1.,.86,.45), p), on);
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }), V(0, 0.012, 0), all);
    m.scale.y = 0.35; m.castShadow = false;
    return { lit, grow };
  };
  // Main line from area to area
  const links = spots.slice(1).map((b, i) => { const a = spots[i], s = b.clone().sub(a).normalize(); return [-0.24, 0, 0.24].map((o) => { const off = V(s.z * o, 0, s.x * o); return wire([a.clone().addScaledVector(s, 1.3).add(off), b.clone().addScaledVector(s, -1.3).add(off)], 0.035, 1.5); }); });

  const dark = mat("#141b2b", 0.4, 0.35, { clearcoat: 0.4 }), gold = paint.gold(), steel = mat("#a9b4c8", 0.3, 0.95);
  const areas = technology.map((area, i) => {
    const g = new THREE.Group(); g.position.copy(spots[i]); g.userData.id = String(i); all.add(g);
    const base = mat("#0d2a5e", 0.4, 0.3);
    mesh(box(2.5, 0.16, 2.5, 0.05), base, V(0, 0.09, 0), g);
    const pads = [-1, 1].flatMap((s) => Array.from({ length: 13 }, (_, k) => [V((k - 6) * 0.175, 0.176, s * 1.15), V(s * 1.15, 0.176, (k - 6) * 0.175)])).flat();
    many(new THREE.BoxGeometry(0.09, 0.015, 0.09), gold, pads, g);
    mesh(box(2, 0.2, 2, 0.07), steel, V(0, 0.26, 0), g);
    const face = canvasTexture(512, 512, (c) => {
      const k = c.createLinearGradient(0, 0, 512, 512); k.addColorStop(0, "#143a80"); k.addColorStop(1, "#071a42"); c.fillStyle = k; c.fillRect(0, 0, 512, 512);
      c.save(); c.translate(136, 66); c.scale(2.4, 2.4); c.strokeStyle = "#bfe9ff"; c.lineWidth = 4; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D(icons[i])); c.restore();
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `700 46px ${FONT}`;
      const words = area.name.split(" and "), rows = words.length > 1 && area.name.length > 16 ? [`${words[0]} and`, words[1]] : area.name.length > 16 ? area.name.split(" ") : [area.name];
      rows.forEach((s, n) => c.fillText(s, 256, 380 + n * 54));
    });
    const top = new THREE.MeshPhysicalMaterial({ map: face, emissiveMap: face, emissive: "#ffffff", emissiveIntensity: 0.2, roughness: 0.3, metalness: 0.3, clearcoat: 0.8 });
    mesh(new THREE.PlaneGeometry(1.84, 1.84).rotateX(-Math.PI / 2), top, V(0, 0.362, 0), g).castShadow = false;
    const halo = mesh(new THREE.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: glowMap }), V(0, 0.02, 0), g); halo.castShadow = false;
    const trim = glowMat("#ffc83d");
    for (const [x, z, a, b] of [[0, -1.03, 2.1, 0.03], [0, 1.03, 2.1, 0.03], [-1.03, 0, 0.03, 2.1], [1.03, 0, 0.03, 2.1]]) mesh(new THREE.BoxGeometry(a, 0.03, b), trim, V(x, 0.18, z), g).castShadow = false;
    // Platforms fan out at both sides and in front, clear of the main line
    const row = i < 3 ? -1 : 1, n = area.items.length;
    const nodes = area.items.map((_, k) => {
      const col = k % 3 - 1, front = k < 3, p = front ? V((n === 4 && !front ? 0 : col) * 2.35, 0, row * 2.75) : V((k === 3 ? -1 : 1) * 2.45, 0, row * -1.75);
      const s = new THREE.Group(); s.position.copy(p); g.add(s);
      mesh(box(0.95, 0.16, 0.6, 0.03), dark, V(0, 0.12, 0), s);
      many(new THREE.BoxGeometry(0.06, 0.05, 0.8), steel, Array.from({ length: 7 }, (_, q) => V((q - 3) * 0.12, 0.04, 0)), s);
      const lamp = glowMat("#ffc83d"); mesh(new THREE.BoxGeometry(0.62, 0.012, 0.05), lamp, V(0, 0.206, 0.12), s).castShadow = false;
      const from = front ? V(col * 0.75, 0, row * 1.27) : V(Math.sign(p.x) * 1.27, 0, row * -0.75), o = spots[i];
      const mid = front ? [V(from.x, 0, row * (1.27 + 0.25)), V(p.x, 0, row * Math.min(1.52 + Math.abs(p.x - from.x), 2.3))] : [V(Math.sign(p.x) * 1.5, 0, from.z), V(p.x - Math.sign(p.x) * 0.48, 0, p.z)];
      const w = wire([from, ...mid, V(p.x, 0, p.z)].map((q) => q.add(o)), 0.03, 1);
      return { s, lamp, w, tip: V(p.x + o.x, 0.4, p.z + o.z), id: `${i}-${k}` };
    });
    return { g, top, halo, trim, nodes, base, level: 0 };
  });
  const blue = new THREE.PointLight("#2f7bff", 120, 40); blue.position.set(8, 7, -9);
  const spot = new THREE.PointLight("#6fc0ff", 0, 9); all.add(spot);
  scene.add(blue);
  Object.assign(stage.key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 40 });

  const keys = [
    { x: 0, z: 0, az: -0.42, el: 0.72, dist: 27, side: 1 },
    ...spots.map((s, i) => ({ x: s.x, z: s.z + (i < 3 ? -0.5 : 0.5), az: [-0.28, 0.1, 0.3, 0.26, -0.1, -0.3][i], el: 0.86, dist: 11, side: i % 2 ? 1 : -1 })),
    { x: 0, z: 0, az: 0.32, el: 0.82, dist: 26, side: -1 },
  ];
  const last = keys.length - 1;
  let goal = 0, at = -1, over: string | null = null;
  const p = V();
  return {
    targets: areas.map((a) => a.g),
    hover(id) { over = id; },
    set(v) { if (Math.round(v) !== Math.round(goal)) stage.resetTurn(); goal = v; },
    theme(light) { blue.intensity = light ? 40 : 120; },
    frame(t, dt) {
      at = at < 0 ? goal : ease(at, goal, dt, 7);
      flow.value = t;
      const end = between(at, last - 0.7, last), c = track(keys, at), f = at - Math.floor(at), flight = at > 1 && at < last - 1 ? Math.sin(f * Math.PI) * 2.2 : 0;
      areas.forEach((a, i) => {
        // An area wakes as the camera arrives and keeps a little light after it leaves
        const here = between(1 - Math.abs(at - i - 1), 0.3, 0.95), seen = at > i + 1 ? 0.3 : 0, hint = over === String(i) ? 0.35 : 0;
        a.level = ease(a.level, Math.max(here, seen, end, hint, 0.1 * (1 - Math.min(at, 1))), dt, 10);
        a.top.emissiveIntensity = 0.16 + a.level * 0.9;
        a.halo.material.opacity = a.level * 0.6;
        a.trim.color.set("#ffc83d").multiplyScalar(0.12 + a.level * 0.88);
        a.nodes.forEach((n) => {
          const on = Math.max(here, end, seen * 0.8);
          n.w.lit.value = on; n.w.grow.value = on > 0.98 ? 1 : Math.min(on * 1.1, 1);
          n.lamp.color.set("#ffc83d").multiplyScalar(0.1 + on * 0.9);
          stage.place(n.id, p.copy(n.tip).applyMatrix4(all.matrixWorld), here > 0.6 && end < 0.1);
        });
      });
      links.forEach((l, i) => { const g = Math.max(between(at, i + 1.15, i + 1.9), 0); for (const w of l) { w.lit.value = Math.max(0.9 * +(g > 0), end); w.grow.value = g; } });
      spot.position.set(c.x, 2.2, c.z); spot.intensity = 13 * (1 - end) * Math.min(at, 1);
      const wide = stage.wide, far = c.dist > 15 ? (wide ? 1.85 : 0.98) : wide ? 1.95 : 1.24;
      const dist = (c.dist + flight) * Math.max(1, far / stage.aspect), sway = stage.still ? 0 : Math.sin(t * 0.2) * 0.05;
      const az = c.az + sway - stage.turn.x, el = Math.min(Math.max(c.el + stage.turn.y * 0.6, 0.25), 1.4);
      stage.shift(c.side);
      camera.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
      camera.lookAt(c.x, 0, c.z);
    },
  };
};
