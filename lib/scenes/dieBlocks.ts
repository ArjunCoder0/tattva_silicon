import * as THREE from "three";
import { dieArea } from "@/lib/dieArea";
import { ease, type MakeModel } from "@/lib/stage";
import { V, dieMat, dieTexture, glowMat, makeBoard, makeChip, mat, mesh } from "./parts";

const D = 3.1;

/** `open`: how far the lid is away. `apart`: how far the layers float from each other. `lit`: the four blocks glow. All 0..1. */
export type ChipPose = { pick: string | null; open: number; apart: number; lit: number; board: number };

/** An open chip. Its value is the slug of the chosen block, or null, or a full pose when a film drives it. */
export const makeDieBlocks: MakeModel<string | null | ChipPose> = (stage) => {
  const { scene, camera } = stage;
  const all = new THREE.Group();
  scene.add(all);
  const board = makeBoard(8.4, 2.35), chip = makeChip(false);
  all.add(board.group, chip.group);
  const map = dieTexture(2048), side = mat("#5f7192", 0.3, 0.8), y0 = 0.33;
  // The bare die takes the whole centre of the package, so each block is easy to tap
  chip.lid.scale.setScalar(1.06);
  const face = dieMat(map, 0.3);
  const slab = mesh(new THREE.BoxGeometry(D, 0.1, D), [side, side, face, side, side, side], V(0, y0, 0), all);
  for (const c of [...chip.group.children]) if (c instanceof THREE.InstancedMesh && c.count === 28) c.visible = false;

  const blocks = Object.entries(dieArea).map(([id, [l, t, w, h]]) => {
    const g = new THREE.Group(), W = (w / 100) * D, H = (h / 100) * D;
    g.position.set(((l + w / 2) / 100 - 0.5) * D, y0 + 0.05, ((t + h / 2) / 100 - 0.5) * D);
    g.userData.id = id;
    const top = new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), uv = top.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (l + uv.getX(i) * w) / 100, 1 - (t + (1 - uv.getY(i)) * h) / 100);
    const m = dieMat(map, 0.35);
    mesh(new THREE.BoxGeometry(W, 0.1, H), side, V(0, -0.047, 0), g);
    mesh(top, m, V(0, 0.005, 0), g);
    const lines = new THREE.Group();
    for (const [x, z, a, b] of [[0, -H / 2, W, 0.022], [0, H / 2, W, 0.022], [-W / 2, 0, 0.022, H], [W / 2, 0, 0.022, H]]) mesh(new THREE.BoxGeometry(a + 0.022, 0.022, b + (b > 0.03 ? 0.022 : 0)), glowMat("#5fdcff"), V(x, 0.012, z), lines).castShadow = false;
    g.add(lines);
    // A column of light under the lifted block
    const beam = mesh(new THREE.BoxGeometry(W * 0.96, 1, H * 0.96).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: "#2f8bff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), V(0, -0.1, 0), g);
    beam.castShadow = beam.receiveShadow = false;
    all.add(g);
    return { id, g, m, beam, line: lines.children.map((c) => (c as THREE.Mesh).material as THREE.MeshBasicMaterial), up: 0, tip: V() };
  });
  const blue = new THREE.PointLight("#2f7bff", 40, 22); blue.position.set(5, 3, -6);
  const warm = new THREE.PointLight("#ffc83d", 14, 16); warm.position.set(-6, 2.4, 5);
  scene.add(blue, warm);

  let goal: string | null = null, pose: ChipPose | null = null, over: string | null = null, open = 0;
  const cam = { az: 0.6, dist: 12, x: 0 }, cyan = new THREE.Color("#5fdcff"), gold = new THREE.Color("#ffc83d");
  return {
    targets: blocks.map((b) => b.g),
    set(v) {
      pose = v && typeof v === "object" ? v : null;
      const pick = pose ? pose.pick : (v as string | null);
      if (pick && pick !== goal) stage.resetTurn();
      goal = pick;
    },
    hover(id) { over = id; },
    theme(light) { blue.intensity = light ? 12 : 40; },
    frame(t, dt) {
      // The lid lifts away first and uncovers the die
      open = pose ? pose.open : Math.min(1, open + dt * 0.55);
      const k = pose ? open : open * open * (3 - 2 * open), apart = pose?.apart ?? 0, lit = pose?.lit ?? 1;
      // It is a child of the package, which rises with it
      chip.lid.position.y = 0.43 + k * 3.4 + apart * 1.35 * (1 - k);
      chip.lid.rotation.y = k * 0.5;
      chip.lid.visible = open < 0.99;
      chip.lid.scale.setScalar(1.06 * (1 - Math.max(0, k - 0.75) * 3.6));
      chip.group.position.y = apart * 0.75;
      slab.position.y = y0 + apart * 1.45;
      board.group.scale.setScalar(Math.max(pose?.board ?? 1, 0.001));
      board.group.visible = (pose?.board ?? 1) > 0.01;
      board.run(t);
      face.color.setScalar(ease(face.color.r, goal ? 0.34 : 1, dt, 5));
      face.emissiveIntensity = ease(face.emissiveIntensity, goal ? 0.05 : 0.3, dt, 5);
      const wide = stage.aspect > 0.9;
      const b0 = blocks.find((b) => b.id === goal);
      cam.az = ease(cam.az, b0 ? 0.42 - b0.g.position.x * 0.22 : 0.62 + (stage.still ? 0 : Math.sin(t * 0.2) * 0.18), dt, 2.6);
      cam.dist = ease(cam.dist, (goal ? 9.3 : 10.2) * (wide ? 1 : 0.95 / Math.max(stage.aspect, 0.6)), dt, 2.6);
      const az = cam.az - stage.turn.x, el = 0.66 + stage.turn.y;
      camera.position.set(Math.sin(az) * Math.cos(el) * cam.dist, 0.3 + Math.sin(el) * cam.dist, Math.cos(az) * Math.cos(el) * cam.dist);
      camera.lookAt(0, 0.3, 0);
      for (const b of blocks) {
        const on = b.id === goal;
        b.up = ease(b.up, on ? 0.75 : over === b.id ? 0.14 : 0.02 + (pose ? lit * 0.12 : 0), dt, 5);
        b.g.position.y = y0 + 0.05 + b.up + apart * 1.45;
        b.beam.scale.y = Math.max(b.up - 0.02, 0.001);
        b.beam.material.opacity = on ? 0.45 : 0;
        b.m.color.setScalar(ease(b.m.color.r, !goal || on ? 1 : 0.45, dt, 5));
        b.m.emissiveIntensity = ease(b.m.emissiveIntensity, on ? 0.75 : goal ? 0.1 : pose ? 0.2 + lit * 0.4 : 0.4, dt, 5);
        for (const l of b.line) { l.color.copy(on || over === b.id ? gold : cyan).multiplyScalar(0.25 + lit * 0.75); }
        b.tip.copy(b.g.position).setY(b.g.position.y + 0.05);
        stage.place(b.id, b.tip, pose ? lit > 0.6 : open > 0.7);
      }
    },
  };
};
