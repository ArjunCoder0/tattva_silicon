import * as THREE from "three";
import { waferTexture } from "@/lib/chipScene";
import { ease, type MakeModel } from "@/lib/stage";
import { V, glowMat, mat, mesh } from "./parts";

/** A wafer in four parts, one for each entry of `partnerTypes`. Its value is the index of the lifted part, or null. */
export const makePartnerWafer: MakeModel<number | null> = (stage) => {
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
  let goal: number | null = null, over: string | null = null, face = 0.2;
  return {
    targets: parts.map((p) => p.g),
    set(v) { goal = v; if (v !== null) stage.resetTurn(); },
    hover(id) { over = id; },
    theme(light) { blue.intensity = light ? 20 : 60; warm.intensity = light ? 10 : 26; },
    frame(t, dt) {
      if (goal === null) { if (!stage.still) face += dt * 0.09; }
      else {
        // Bring the chosen part round to the front
        const want = -(goal * Q + Q / 2) + 0.35, turns = Math.round((face - want) / (Math.PI * 2));
        face = ease(face, want + turns * Math.PI * 2, dt, 3);
      }
      all.rotation.y = face + stage.turn.x;
      all.updateMatrixWorld();
      parts.forEach((p, i) => {
        const on = goal === i;
        p.up = ease(p.up, on ? 1 : over === String(i) ? 0.16 : 0, dt, 5);
        p.g.position.copy(p.out).multiplyScalar(0.05 + p.up * 0.32).setY(p.up * 0.85);
        p.rim.visible = p.up > 0.05;
        p.shade = ease(p.shade, goal === null || on ? 1 : 0.4, dt, 5);
        p.face.color.set("#c9d6f4").multiplyScalar(p.shade);
        p.face.emissiveIntensity = ease(p.face.emissiveIntensity, on ? 0.34 : goal === null ? 0.12 : 0.04, dt, 5);
        tip.copy(p.out).multiplyScalar(R * 0.62).add(p.g.position).applyMatrix4(all.matrixWorld);
        stage.place(String(i), tip, true);
      });
      rings[1].rotation.y = t * 0.25;
      const dist = 12.4 * Math.max(1, 1.16 / stage.aspect), el = 0.72 + stage.turn.y * 0.6;
      camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist);
      camera.lookAt(0, 0.1, 0);
    },
  };
};
