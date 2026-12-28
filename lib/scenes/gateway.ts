import * as THREE from "three";
import { ease, type MakeModel } from "@/lib/stage";
import { FONT, V, box, canvasTexture, glowMat, makeChip, many, mat, mesh, paint, pill, rng, rod } from "./parts";

/** An industrial IoT gateway. "closed", "open" (lid off) or "live" (sending readings). */
export type GatewayView = "closed" | "open" | "live";
export const makeGateway: MakeModel<GatewayView> = (stage) => {
  const { scene, camera } = stage;
  const all = new THREE.Group(); scene.add(all);
  const r = rng(8), body = mat("#d9e0eb", 0.42, 0.15, { clearcoat: 0.3 }), dark = paint.dark(), steel = paint.steel(), gold = paint.gold();
  const W = 3.5, D = 2.5;
  // Case
  mesh(box(W, 0.12, D, 0.05), body, V(0, 0.06, 0), all);
  mesh(box(W, 0.5, 0.1, 0.04), body, V(0, 0.3, D / 2 - 0.05), all); mesh(box(W, 0.5, 0.1, 0.04), body, V(0, 0.3, -D / 2 + 0.05), all);
  mesh(box(0.1, 0.5, D, 0.04), body, V(W / 2 - 0.05, 0.3, 0), all); mesh(box(0.1, 0.5, D, 0.04), body, V(-W / 2 + 0.05, 0.3, 0), all);
  for (const s of [-1, 1]) { mesh(box(0.42, 0.08, 1.2, 0.03), body, V(s * (W / 2 + 0.17), 0.05, 0), all); mesh(rod(0.07, 0.1), steel, V(s * (W / 2 + 0.22), 0.06, 0.35), all); mesh(rod(0.07, 0.1), steel, V(s * (W / 2 + 0.22), 0.06, -0.35), all); }
  // Ports on the front
  for (let i = 0; i < 2; i++) { mesh(box(0.36, 0.28, 0.06, 0.02), steel, V(-1.2 + i * 0.46, 0.3, D / 2), all); mesh(box(0.26, 0.17, 0.02, 0.01), dark, V(-1.2 + i * 0.46, 0.29, D / 2 + 0.028), all); }
  mesh(box(0.2, 0.09, 0.05, 0.03), dark, V(-0.28, 0.27, D / 2 + 0.01), all);
  for (let i = 0; i < 6; i++) { mesh(box(0.145, 0.24, 0.1, 0.01), mat("#1c6b45", 0.5), V(0.36 + i * 0.16, 0.29, D / 2 + 0.03), all); mesh(rod(0.036, 0.02).rotateX(Math.PI / 2), steel, V(0.36 + i * 0.16, 0.33, D / 2 + 0.085), all); }
  const lamps = [0, 1, 2].map((i) => mesh(rod(0.03, 0.03).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#46d3ff", toneMapped: false }), V(1.42, 0.42 - i * 0.1, D / 2 + 0.01), all).material);
  // Circuit board inside
  const skin = canvasTexture(1024, 720, (g) => {
    g.fillStyle = "#0a2c63"; g.fillRect(0, 0, 1024, 720); g.strokeStyle = "#1b57ab"; g.lineWidth = 3;
    for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 720, a = 40 + r() * 170, d = (r() - 0.5) * 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + a, y); g.lineTo(x + a + Math.abs(d), y + d); g.lineTo(x + a + Math.abs(d) + 80, y + d); g.stroke(); }
    g.fillStyle = "#d9b36a"; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(r() * 1024, r() * 720, 3, 0, 7); g.fill(); }
    g.fillStyle = "#e8f0ff"; g.font = `700 30px ${FONT}`; g.fillText("TS GATEWAY", 40, 680);
  });
  mesh(new THREE.BoxGeometry(3.2, 0.05, 2.2), mat("#ffffff", 0.45, 0.15, { map: skin }), V(0, 0.2, 0), all);
  const chip = makeChip(false).group; chip.scale.setScalar(0.2); chip.position.set(-0.35, 0.225, 0.1); all.add(chip);
  mesh(box(0.72, 0.1, 0.5, 0.02), steel, V(0.95, 0.28, -0.55), all); mesh(box(0.6, 0.09, 0.42, 0.02), steel, V(0.95, 0.27, 0.15), all);
  for (const [x, z] of [[-0.35, -0.7], [0.12, -0.7], [-1.2, 0.05], [-1.2, 0.5]]) { mesh(box(0.34, 0.08, 0.42, 0.01), dark, V(x, 0.27, z), all); }
  many(rod(0.09, 0.22), steel, [V(-1.35, 0.33, -0.75), V(-1.1, 0.33, -0.75), V(1.4, 0.33, 0.7)], all);
  many(new THREE.BoxGeometry(0.08, 0.04, 0.05), mat("#8a7357", 0.6), Array.from({ length: 46 }, () => V((r() - 0.5) * 2.9, 0.245, (r() - 0.5) * 1.9)), all);
  many(rod(0.03, 0.05), gold, Array.from({ length: 8 }, (_, i) => V(0.55 + i * 0.1, 0.25, 0.75)), all);
  // Lid
  const lid = new THREE.Group(); all.add(lid);
  mesh(box(W, 0.12, D, 0.05), body, V(), lid);
  const plate = canvasTexture(1024, 720, (g) => { g.fillStyle = "#0d2a5e"; g.fillRect(0, 0, 1024, 720); g.fillStyle = "#fff"; g.font = `700 92px ${FONT}`; g.fillText("TattvaSilicon", 64, 150); g.fillStyle = "#8fd9ff"; g.font = `500 44px ${FONT}`; g.fillText("Industrial IoT gateway", 66, 216); g.strokeStyle = "#2f7bff"; g.lineWidth = 6; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(66 + i * 44, 720); g.lineTo(66 + i * 44, 560 - i * 16); g.lineTo(240 + i * 44, 386 - i * 16); g.lineTo(1024, 386 - i * 16); g.stroke(); } });
  mesh(new THREE.PlaneGeometry(W - 0.5, D - 0.42).rotateX(-Math.PI / 2), mat("#ffffff", 0.35, 0.2, { map: plate, clearcoat: 0.6 }), V(0, 0.063, 0), lid);
  many(rod(0.06, 0.02), steel, [V(-1.62, 0.066, -1.12), V(1.62, 0.066, -1.12), V(-1.62, 0.066, 1.12), V(1.62, 0.066, 1.12)], lid);
  // Aerials and the waves they send
  const waves: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  for (const x of [-1.25, 1.25]) {
    mesh(rod(0.075, 0.2).rotateX(Math.PI / 2), gold, V(x, 0.34, -D / 2 - 0.08), all); mesh(pill(0.065, 1.35), dark, V(x, 1.05, -D / 2 - 0.2), all);
    for (let i = 0; i < 3; i++) { const w = mesh(new THREE.TorusGeometry(0.42, 0.011, 8, 60, 1.5).rotateZ(Math.PI / 2 - 0.75), glowMat("#45cdff", 0.8), V(x, 1.72, -D / 2 - 0.2), all); w.castShadow = false; waves.push(w); }
  }
  const floor = mesh(new THREE.CircleGeometry(5, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.4 }), V(), scene); floor.castShadow = false;
  const rim = new THREE.PointLight("#2f7bff", 40, 20); rim.position.set(4, 3, -5); scene.add(rim);
  let view: GatewayView = "closed", lift = 0, live = 0;
  return {
    set(v) { view = v; stage.resetTurn(); },
    theme(light) { rim.intensity = light ? 12 : 40; (floor.material as THREE.ShadowMaterial).opacity = light ? 0.18 : 0.4; },
    frame(t, dt) {
      lift = ease(lift, view === "open" ? 1 : 0, dt, 4);
      live = ease(live, view === "live" ? 1 : 0, dt, 4);
      lid.position.set(0, 0.61 + lift * 1.35, -lift * 0.75);
      lid.rotation.x = lift * 0.85;
      waves.forEach((w, i) => { const k = (t * 0.6 + (i % 3) / 3) % 1; w.scale.setScalar(0.3 + k * 1.5); w.material.opacity = live * (1 - k); w.visible = live > 0.02; });
      lamps.forEach((m, i) => m.color.set(view === "live" && Math.sin(t * (9 + i * 4)) > 0 ? "#ffc83d" : "#46d3ff"));
      all.rotation.y = stage.turn.x - 0.5 + (stage.still ? 0 : Math.sin(t * 0.3) * 0.12);
      const dist = 9.4 * Math.max(1, 1.35 / stage.aspect), el = 0.52 + stage.turn.y * 0.8;
      camera.position.set(0, 0.8 + Math.sin(el) * dist, Math.cos(el) * dist);
      camera.lookAt(0, 0.8, 0);
    },
  };
};
