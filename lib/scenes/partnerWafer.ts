import * as THREE from "three";
import { waferTexture } from "@/lib/chipScene";
import { between, ease, track, type MakeModel } from "@/lib/stage";
import { V, glowMat, mat, mesh } from "./parts";

/** A wafer in four parts, one for each entry of `partnerTypes`. 0 is the whole wafer, 1 to 4 lift one part each, 5 joins them. */
export const makePartnerWafer: MakeModel<number> = (stage) => {
  const { scene, camera } = stage, R = 3, Q = Math.PI / 2, T = 0.09;
  const all = new THREE.Group(); scene.add(all);
  const map = waferTexture(), edge = mat("#7288b0", 0.25, 0.9);
  const parts = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group(), a = i * Q; g.userData.id = String(i); all.add(g);
    const face = new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.12, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.1, iridescence: 0.3, iridescenceIOR: 1.8 });
    mesh(new THREE.CylinderGeometry(R, R, T, 48, 1, false, a, Q), [edge, face, edge], V(), g);
    // The two cut edges
    for (const b of [a, a + Q]) { const p = mesh(new THREE.PlaneGeometry(R, T), edge, V((Math.sin(b) * R) / 2, 0, (Math.cos(b) * R) / 2), g); p.rotation.y = b - Q; (p.material as THREE.Material).side = THREE.DoubleSide; }
    const line = new THREE.Shape(); line.absarc(0, 0, R - 0.01, 0, Q, false); line.lineTo(0, 0);
    const pts = line.getPoints(40).map((p) => V(Math.sin(a + Math.atan2(p.y, p.x)) * p.length(), T / 2 + 0.006, Math.cos(a + Math.atan2(p.y, p.x)) * p.length()));
    const rim = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0), 220, 0.016, 6, true), glowMat("#ffc83d"), V(), g); rim.castShadow = false;
    return { g, face, rim, out: V(Math.sin(a + Q / 2), 0, Math.cos(a + Q / 2)), up: 0, shade: 1 };
  });
  const glow = mesh(new THREE.CircleGeometry(R * 0.98, 64).rotateX(-Q), new THREE.MeshBasicMaterial({ color: "#1b6dff", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }), V(0, -0.3, 0), all); glow.castShadow = false;
  const rings = [[1.06, 1.066, 0.9], [1.13, 1.18, 0.22], [1.28, 1.284, 0.5]].map(([a, b, o], i) => { const m = mesh(new THREE.RingGeometry(R * a, R * b, 120, 1, 0, i === 1 ? 4.4 : 6.284).rotateX(-Q), glowMat("#45b8ff", o), V(0, -0.3, 0), scene); m.castShadow = false; return m; });
  const blue = new THREE.PointLight("#2f7bff", 60, 24); blue.position.set(5, 4, -5);
  const warm = new THREE.PointLight("#ffc83d", 26, 18); warm.position.set(-5, 3, 4);
  scene.add(blue, warm);
  const tip = V();
  // The wafer turns the same way all along: a quarter for each step
  const keys = [0, 1, 2, 3, 4, 5].map((k) => ({
    turn: -(Math.min(k, 4) - 1) * Q - Q / 2 + 0.35 + (k === 0 ? -0.5 : k === 5 ? -1.9 : 0),
    el: k === 5 ? 1.12 : k ? 0.68 : 0.8, dist: k === 5 ? 12.2 : k ? 12 : 12.4, side: k % 2 ? -1 : 1,
  }));
  let goal = 0, at = -1, over: string | null = null;
  return {
    targets: parts.map((p) => p.g),
    set(v) { if (Math.round(v) !== Math.round(goal)) stage.resetTurn(); goal = v; },
    hover(id) { over = id; },
    theme(light) { blue.intensity = light ? 20 : 60; warm.intensity = light ? 10 : 26; },
    frame(t, dt) {
      at = at < 0 ? goal : ease(at, goal, dt, 7);
      const c = track(keys, at), ends = Math.max(1 - at, at - 4, 0), join = between(at, 4.3, 4.9);
      all.rotation.y = c.turn + stage.turn.x + (stage.still ? 0 : Math.sin(t * 0.22) * 0.16 * ends);
      all.updateMatrixWorld();
      parts.forEach((p, i) => {
        const mine = between(1 - Math.abs(at - i - 1), 0.25, 0.95), hint = over === String(i) ? 0.14 : 0, on = mine > 0.5;
        p.up = ease(p.up, Math.max(mine, hint), dt, 12);
        p.g.position.copy(p.out).multiplyScalar(0.05 * (1 - join) + p.up * 0.32).setY(p.up * 0.85);
        p.rim.visible = p.up > 0.05 || join > 0.5;
        p.shade = ease(p.shade, 1 - Math.min(1, 1 - ends) * (1 - mine) * 0.6, dt, 12);
        p.face.color.set("#c9d6f4").multiplyScalar(p.shade);
        p.face.emissiveIntensity = ease(p.face.emissiveIntensity, 0.09 + mine * 0.4 + ends * 0.16 + join * 0.14, dt, 8);
        tip.copy(p.out).multiplyScalar(R * 0.62).add(p.g.position).applyMatrix4(all.matrixWorld);
        stage.place(String(i), tip, ends > 0.4 || on);
      });
      rings[1].rotation.y = t * 0.25;
      rings.forEach((r, i) => r.scale.setScalar(1 + join * 0.05 * (i + 1)));
      const wide = stage.wide, dist = c.dist * Math.max(1, (wide ? 1.75 : 1.02) / stage.aspect), el = c.el + stage.turn.y * 0.6;
      stage.shift(c.side);
      camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist);
      camera.lookAt(0, 0.1, 0);
    },
  };
};
