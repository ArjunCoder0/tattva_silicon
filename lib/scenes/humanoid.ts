import * as THREE from "three";
import { ease, type MakeModel } from "@/lib/stage";
import { V, box, glowMat, makeChip, mat, mesh, paint, pill, rod } from "./parts";

/** The Humanoid Robotics Platform. Its value is the pose. The head follows the visitor's pointer. */
export type Pose = "stand" | "wave" | "carry" | "parts";
type Angles = { lift: number; out: number; turn: number; elbow: number };
const poses: Record<Pose, { left: Angles; right: Angles }> = {
  stand: { left: { lift: 0.05, out: 0.14, turn: 0, elbow: 0.3 }, right: { lift: 0.05, out: 0.14, turn: 0, elbow: 0.3 } },
  wave: { left: { lift: 0.05, out: 0.16, turn: 0, elbow: 0.45 }, right: { lift: 0.15, out: 1.62, turn: 0, elbow: 1.5 } },
  carry: { left: { lift: 0.62, out: 0.1, turn: 0.32, elbow: 1.12 }, right: { lift: 0.62, out: 0.1, turn: 0.32, elbow: 1.12 } },
  parts: { left: { lift: 0.05, out: 0.5, turn: 0, elbow: 0.35 }, right: { lift: 0.05, out: 0.5, turn: 0, elbow: 0.35 } },
};

/** For a film: the pose, how far the shell is open, whether the chip in the chest shows, and how awake it is (0..1). */
export type RobotPose = { pose: Pose; apart: number; chip: boolean; awake: number };

export const makeHumanoid: MakeModel<Pose | RobotPose> = (stage) => {
  const { scene, camera } = stage;
  const bot = new THREE.Group();
  scene.add(bot);
  const white = paint.white(), dark = paint.dark(), steel = paint.steel(), blue = glowMat("#45cdff"), gold = paint.gold();
  const glass = mat("#05080f", 0.08, 0.3, { clearcoat: 1, clearcoatRoughness: 0.04 });
  const ball = (r: number) => new THREE.SphereGeometry(r, 40, 28);
  /** Panels that move apart in the "parts" view: mesh, resting place, direction. */
  const loose: [THREE.Object3D, THREE.Vector3, THREE.Vector3][] = [];
  const panel = (o: THREE.Object3D, to: THREE.Vector3) => { loose.push([o, o.position.clone(), to]); return o; };

  // Pelvis and waist
  mesh(ball(0.3).scale(1.05, 0.72, 0.8), white, V(0, 2.02, 0), bot);
  mesh(rod(0.17, 0.5, 0.2), dark, V(0, 2.36, 0), bot);
  for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(0.195, 0.022, 10, 48).rotateX(Math.PI / 2), steel, V(0, 2.24 + i * 0.075, 0), bot);
  // Torso
  const chest = new THREE.Group(); chest.position.y = 2.9; bot.add(chest);
  mesh(box(0.72, 0.72, 0.36, 0.16), dark, V(0, 0, 0), chest);
  const shell = new THREE.LatheGeometry([[0.001, -0.46], [0.2, -0.45], [0.29, -0.36], [0.36, -0.1], [0.42, 0.14], [0.41, 0.3], [0.3, 0.41], [0.13, 0.46], [0.001, 0.46]].map(([x, y]) => new THREE.Vector2(x, y)), 64);
  const half = (s: number) => { const g = new THREE.LatheGeometry((shell.parameters as unknown as { points: THREE.Vector2[] }).points, 48, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI); g.computeVertexNormals(); return g.scale(1.18, 1, 0.8); };
  const front = new THREE.Group(), back = new THREE.Group(), skin = paint.white(); skin.side = THREE.DoubleSide;
  mesh(half(1), skin, V(), front); mesh(half(-1), skin, V(), back);
  mesh(new THREE.TorusGeometry(0.105, 0.014, 12, 48), blue, V(0, 0.13, 0.345), front);
  mesh(rod(0.088, 0.03).rotateX(Math.PI / 2), glass, V(0, 0.13, 0.336), front);
  mesh(box(0.3, 0.016, 0.02, 0.008), blue, V(0, -0.16, 0.29), front).rotation.x = 0.28;
  chest.add(front, back);
  panel(front, V(0, 0.1, 0.62)); panel(back, V(0, 0.1, -0.55));
  const brain = makeChip(false).group; brain.scale.setScalar(0.085); brain.rotation.x = Math.PI / 2; brain.position.set(0, 0.1, 0.185); chest.add(brain);
  // Neck and head
  mesh(rod(0.1, 0.22, 0.09), dark, V(0, 0.53, 0), chest);
  const head = new THREE.Group(); head.position.y = 0.66; chest.add(head);
  mesh(ball(0.235).scale(0.9, 1.14, 1), white, V(0, 0.2, 0), head);
  mesh(new THREE.SphereGeometry(0.236, 48, 32, Math.PI * 0.16, Math.PI * 0.68, Math.PI * 0.3, Math.PI * 0.4).scale(0.92, 1.12, 1.05), glass, V(0, 0.2, 0.004), head);
  const eyes = [-1, 1].map((s) => mesh(ball(0.026).scale(1, 1, 0.3), blue, V(s * 0.082, 0.235, 0.2405), head));
  for (const s of [-1, 1]) { mesh(rod(0.075, 0.05).rotateZ(Math.PI / 2), dark, V(s * 0.21, 0.2, 0), head); mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 32).rotateY(Math.PI / 2), blue, V(s * 0.237, 0.2, 0), head); }

  const joint = (parent: THREE.Object3D, r: number) => { mesh(ball(r), dark, V(), parent); for (const s of [-1, 1]) mesh(rod(r * 0.62, 0.03).rotateZ(Math.PI / 2), steel, V(s * r * 0.92, 0, 0), parent); };
  const fingers: THREE.Group[] = [];
  const arm = (s: number) => {
    const shoulder = new THREE.Group(); shoulder.position.set(s * 0.56, 0.25, 0); shoulder.rotation.order = "ZXY"; chest.add(shoulder);
    mesh(ball(0.165), dark, V(), shoulder);
    panel(mesh(new THREE.SphereGeometry(0.2, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), white, V(0, 0.01, 0), shoulder), V(s * 0.12, 0.26, 0));
    mesh(rod(0.075, 0.5), dark, V(0, -0.32, 0), shoulder);
    panel(mesh(pill(0.108, 0.22).scale(1, 1, 1.08), white, V(0, -0.36, 0), shoulder), V(s * 0.24, 0, 0));
    const elbow = new THREE.Group(); elbow.position.y = -0.62; shoulder.add(elbow);
    joint(elbow, 0.098);
    mesh(rod(0.055, 0.5), dark, V(0, -0.27, 0), elbow);
    panel(mesh(rod(0.066, 0.36, 0.098), white, V(0, -0.3, 0), elbow), V(s * 0.24, 0, 0));
    mesh(new THREE.TorusGeometry(0.078, 0.01, 8, 40).rotateX(Math.PI / 2), blue, V(0, -0.42, 0), elbow);
    const hand = new THREE.Group(); hand.position.y = -0.55; elbow.add(hand);
    mesh(ball(0.055), steel, V(), hand);
    mesh(box(0.06, 0.15, 0.15, 0.03), white, V(0, -0.1, 0), hand);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group(); f.position.set(0, -0.175, (i - 1.5) * 0.038); hand.add(f);
      mesh(pill(0.0155, 0.045), dark, V(0, -0.03, 0), f);
      const tip = new THREE.Group(); tip.position.y = -0.065; f.add(tip); mesh(pill(0.0145, 0.04), dark, V(0, -0.025, 0), tip);
      f.userData.tip = tip; f.userData.side = s; fingers.push(f);
    }
    const thumb = mesh(pill(0.017, 0.06), dark, V(-s * 0.02, -0.1, 0.1), hand); thumb.rotation.x = -0.6;
    return { shoulder, elbow, hand, s, now: { ...poses.stand.left } };
  };
  const arms = { left: arm(1), right: arm(-1) };

  // Legs
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.21, 1.9, 0); bot.add(leg);
    joint(leg, 0.15);
    mesh(rod(0.09, 0.7), dark, V(0, -0.4, 0), leg);
    panel(mesh(rod(0.118, 0.56, 0.16).scale(1, 1, 1.1), white, V(0, -0.4, 0.005), leg), V(s * 0.24, 0, 0));
    joint((() => { const k = new THREE.Group(); k.position.y = -0.8; leg.add(k); return k; })(), 0.115);
    panel(mesh(ball(0.1).scale(0.9, 1.1, 0.6), white, V(0, -0.8, 0.085), leg), V(0, 0, 0.26));
    mesh(rod(0.07, 0.72), dark, V(0, -1.2, 0), leg);
    panel(mesh(rod(0.082, 0.6, 0.125).scale(1, 1, 1.12), white, V(0, -1.2, 0), leg), V(s * 0.24, 0, 0));
    mesh(new THREE.TorusGeometry(0.095, 0.01, 8, 40).rotateX(Math.PI / 2), blue, V(0, -1.47, 0), leg);
    mesh(ball(0.085), dark, V(0, -1.62, 0), leg);
    mesh(box(0.22, 0.14, 0.52, 0.07), white, V(0, -1.75, 0.09), leg);
    mesh(box(0.225, 0.05, 0.53, 0.02), dark, V(0, -1.82, 0.09), leg);
  }
  // What it carries: a chip on a tray
  const load = new THREE.Group(); bot.add(load);
  mesh(box(0.86, 0.05, 0.5, 0.02), mat("#0d2a5e", 0.35, 0.5), V(), load);
  mesh(box(0.88, 0.02, 0.52, 0.01), gold, V(0, -0.03, 0), load);
  const cargo = makeChip(false).group; cargo.scale.setScalar(0.105); cargo.position.y = 0.022; load.add(cargo);

  // Floor
  const floor = mesh(new THREE.CircleGeometry(3, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.4 }), V(0, 0.05, 0), scene);
  floor.castShadow = false;
  const rings = [[1.0, 1.015, 0.9], [1.16, 1.22, 0.25], [1.42, 1.428, 0.6]].map(([a, b, o], i) => { const m = mesh(new THREE.RingGeometry(a, b, 90, 1, 0, i === 1 ? 4.2 : 6.284).rotateX(-Math.PI / 2), glowMat("#2f9bff", o), V(0, 0.055, 0), scene); m.castShadow = false; return m; });
  const rim = new THREE.PointLight("#2f7bff", 50, 20); rim.position.set(4, 4, -4); scene.add(rim);
  stage.key.position.set(-3, 7, 6);

  let pose: Pose = "stand", film: RobotPose | null = null, apart = 0, held = 0;
  const look = { x: 0, y: 0 };
  return {
    set(v) {
      film = typeof v === "object" ? v : null;
      const next = typeof v === "object" ? v.pose : v;
      if (next !== pose) stage.resetTurn();
      pose = next;
    },
    theme(light) { rim.intensity = light ? 14 : 50; (floor.material as THREE.ShadowMaterial).opacity = light ? 0.18 : 0.4; },
    frame(t, dt) {
      const goal = poses[pose], sway = stage.still ? 0 : Math.sin(t * 1.3);
      apart = film ? film.apart : ease(apart, pose === "parts" ? 1 : 0, dt, 3.4);
      brain.visible = film?.chip ?? true;
      const awake = film?.awake ?? 1;
      blue.color.set("#45cdff").multiplyScalar(0.06 + awake * 0.94);
      held = ease(held, pose === "carry" ? 1 : 0, dt, 4);
      for (const k of ["left", "right"] as const) {
        const a = arms[k], n = a.now, g = goal[k];
        for (const j of Object.keys(n) as (keyof Angles)[]) n[j] = ease(n[j], g[j], dt, 4);
        const hi = pose === "wave" && k === "right" ? Math.sin(t * 5.5) * 0.3 : 0;
        a.shoulder.rotation.set(-n.lift + sway * 0.012, -a.s * n.turn, a.s * n.out);
        // Beside the body the elbow bends forward; while waving it bends up
        const up = k === "right" ? THREE.MathUtils.clamp((n.out - 0.6) / 0.9, 0, 1) : 0;
        a.elbow.rotation.set(-n.elbow * (1 - up), 0, a.s * up * (n.elbow + hi));
        a.hand.rotation.set(held * 0.18, 0, 0);
      }
      const curl = 0.28 + held * 0.5 - (pose === "wave" ? 0.22 : 0);
      for (const f of fingers) { f.rotation.z = -f.userData.side * curl; f.userData.tip.rotation.z = -f.userData.side * curl; }
      for (const [o, from, to] of loose) o.position.copy(from).addScaledVector(to, apart);
      chest.position.y = 2.9 + sway * 0.012;
      load.visible = held > 0.03;
      load.scale.setScalar(held);
      load.position.set(0, 2.62 + sway * 0.012, 0.86);
      look.x = ease(look.x, stage.pointer.x * 0.55, dt, 4);
      look.y = ease(look.y, stage.pointer.y * 0.22, dt, 4);
      head.rotation.set(-look.y * awake + held * 0.22 + (1 - awake) * 0.42, (look.x + 0.25 - stage.turn.x * 0.4) * awake, 0);
      const blink = !stage.still && t % 4.3 < 0.12 ? 0.1 : 1;
      eyes.forEach((e) => (e.scale.y = blink));
      rings[1].rotation.y = t * 0.3;
      bot.rotation.y = stage.turn.x - 0.36;
      const dist = 8.7 * Math.max(1, 0.72 / stage.aspect), el = 0.06 + Math.max(stage.turn.y, -0.05);
      camera.position.set(0, 2 + Math.sin(el) * dist, Math.cos(el) * dist);
      camera.lookAt(0, 1.93, 0);
    },
  };
};
