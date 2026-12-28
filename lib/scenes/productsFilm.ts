import * as THREE from "three";
import { between, ease, track, type MakeModel, type Stage } from "@/lib/stage";
import { makeDieBlocks } from "./dieBlocks";
import { makeHumanoid } from "./humanoid";
import { V, box, canvasTexture, glowMat, mesh, paint } from "./parts";
import { screenH, screenW, screens } from "./screens";

/** `at`: 0 closed chip, 1 its layers, 2 its blocks, 3 the robot, 4 the software. `pick` is a lifted block. */
export type ProductsView = { at: number; pick: string | null };

/** The Products page as one film: a chip opens, goes into a robot, and the robot leads to the software. */
export const makeProductsFilm: MakeModel<ProductsView> = (stage) => {
  const { scene, camera } = stage;
  const chipAt = new THREE.Group(), botAt = new THREE.Group(), wall = new THREE.Group(), wallAt = V(7.4, 2.1, 0);
  scene.add(chipAt, botAt, wall);
  const tip = V();
  // Both scenes are the ones used elsewhere on the site. Here each lives in a group, and this film owns the camera.
  const inside = (group: THREE.Group): Stage => ({
    ...stage, scene: group as unknown as THREE.Scene, camera: new THREE.PerspectiveCamera(),
    place(id, p, visible) { stage.place(id, tip.copy(p).applyMatrix4(group.matrixWorld), visible); },
  });
  const chip = makeDieBlocks(inside(chipAt)), bot = makeHumanoid(inside(botAt));

  // The software wall: one large screen with the others around it
  const frame = paint.dark(), rim = glowMat("#2f9bff", 0.85);
  const spots: [number, number, number, number][] = [[-0.85, 0.5, 0, 1.75], [1.65, 1.01, 0.1, 0.86], [1.65, -0.01, 0.1, 0.86], ...[-1.86, -0.62, 0.62, 1.86].map((x): [number, number, number, number] => [x, -1.0, 0.2, 0.66])];
  const panes = screens.map((draw, i) => {
    const g = new THREE.Group(), [x, y, z, s] = spots[i], w = 1.8, h = (w * screenH) / screenW;
    mesh(box(w + 0.07, h + 0.07, 0.05, 0.04), frame, V(0, 0, -0.03), g);
    mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTexture(screenW, screenH, draw), toneMapped: false }), V(0, 0, 0.002), g).castShadow = false;
    const line = mesh(new THREE.PlaneGeometry(w + 0.07, 0.02), rim, V(0, -h / 2 - 0.045, 0.004), g); line.castShadow = false;
    g.rotation.y = -Math.sign(x) * (Math.abs(x) > 1.6 ? 0.12 : 0);
    wall.add(g);
    return { g, x, y, z, s, turn: g.rotation.y };
  });
  wall.position.copy(wallAt);

  const keys = [
    { x: 0, y: 2.0, z: 0, az: 0.62, el: 0.62, dist: 11.4, side: 1 },
    { x: 0, y: 2.75, z: 0, az: -0.5, el: 0.3, dist: 11.6, side: -1 },
    { x: 0, y: 1.95, z: 0, az: 0.5, el: 0.86, dist: 10.4, side: 1 },
    { x: 0, y: 2.0, z: 0, az: 0, el: 0.05, dist: 9.2, side: -1 },
    { x: wallAt.x, y: wallAt.y - 0.02, z: 0, az: 0, el: 0.02, dist: 7.8, side: 1 },
  ];
  let goal: ProductsView = { at: 0, pick: null }, at = -1, pick = 0;
  const chest = V(), rest = V(0, 1.65, 0);
  return {
    targets: chip.targets,
    hover: chip.hover,
    set(v) { goal = v; },
    theme(light) { chip.theme?.(light); bot.theme?.(light); },
    frame(t, dt) {
      at = at < 0 ? goal.at : ease(at, goal.at, dt, 7);
      const chosen = Math.abs(at - 2) < 0.45 ? goal.pick : null;
      pick = ease(pick, chosen ? 1 : 0, dt, 4);

      // The chip: layers apart, then flat and open, then closed again for its journey into the robot
      const fly = between(at, 2.42, 2.76), close = between(at, 2.12, 2.42);
      const apart = between(at, 0.1, 1) * (1 - between(at, 1.1, 1.9)), open = between(at, 1.25, 1.95) * (1 - close);
      chip.set({ pick: chosen, open, apart, lit: between(at, 1.55, 2) * (1 - close), board: 1 - between(at, 2.1, 2.4) });
      const a = stage.turn.x - 0.36;
      chest.set(Math.sin(a) * 0.185, 3, Math.cos(a) * 0.185);
      chipAt.visible = at < 2.77;
      chipAt.position.lerpVectors(rest, chest, fly);
      chipAt.position.z += Math.sin(fly * Math.PI) * 1.4;
      chipAt.rotation.set((fly * Math.PI) / 2, 0, 0);
      chipAt.scale.setScalar(1 - fly * 0.915);
      if (chipAt.visible) { chipAt.updateMatrixWorld(true); chip.frame(t, dt); }
      else for (const b of chip.targets ?? []) stage.place(b.userData.id, chest, false);

      // The robot rises with its chest open, takes the chip, closes and wakes up
      const rise = between(at, 2.15, 2.55), leave = between(at, 3.6, 3.95);
      botAt.visible = rise > 0.01 && leave < 0.99;
      botAt.position.set(0, (1 - rise) * -6, 0);
      if (botAt.visible) {
        bot.set({ pose: at > 2.88 && at < 3.3 ? "wave" : "stand", apart: 1 - between(at, 2.74, 2.9), chip: at >= 2.76, awake: between(at, 2.82, 2.96) });
        bot.frame(t, dt);
        stage.key.position.set(-3, 7, 6);
      } else stage.key.position.set(-4, 9, 5);

      // Screens unfold as the camera arrives
      wall.visible = at > 3.15;
      panes.forEach((p, i) => {
        const k = between(at, 3.2 + i * 0.05, 3.6 + i * 0.06), idle = stage.still ? 0 : Math.sin(t * 0.7 + i * 1.9) * 0.025;
        p.g.position.set(p.x * k, p.y * k + idle, p.z * k - (1 - k) * 2.4);
        p.g.scale.setScalar(Math.max(p.s * (0.25 + 0.75 * k), 0.001));
        p.g.rotation.y = p.turn * k + (1 - k) * 1.1;
      });
      wall.rotation.y = stage.turn.x * 0.5;

      const c = track(keys, at), wide = stage.wide;
      // Turning the robot or the wall moves the object itself; around the chip the camera moves
      const free = 1 - between(at, 2.3, 2.7), sway = stage.still ? 0 : Math.sin(t * 0.25) * 0.12 * free;
      const dist = c.dist * Math.max(1, (wide ? 1.55 + between(at, 3.3, 3.9) * 0.6 : at > 3.4 ? 1.12 : 0.9) / stage.aspect) * (1 - pick * 0.08);
      const az = c.az + sway - stage.turn.x * free, el = Math.max(c.el + stage.turn.y * (0.3 + free * 0.7), 0.01);
      stage.shift(c.side);
      camera.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
      camera.lookAt(c.x, c.y, c.z);
    },
  };
};
