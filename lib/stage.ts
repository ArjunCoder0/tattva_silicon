import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * One small 3D view: renderer, light, dragging, tapping, and labels that follow points in the scene.
 * The scenes themselves are in lib/scenes. Each exports a function that takes a Stage and returns a Model.
 */
export type Stage = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  key: THREE.DirectionalLight;
  /** True when the visitor asked for less motion: nothing moves on its own. */
  still: boolean;
  /** How far the visitor has turned the view, in radians. */
  turn: { x: number; y: number };
  /** Width divided by height of the view. */
  aspect: number;
  /** True where a film has its words beside the picture (screens from 1024 px); below that they are underneath. */
  wide: boolean;
  /** Pointer position over the view, -1..1. */
  pointer: { x: number; y: number };
  resetTurn(): void;
  /** Slides the whole picture sideways to leave room for words: -1 is left, 1 is right. Phones and tablets stay centred. */
  shift(x: number): void;
  /** Moves the page element marked data-at={id} to a point in the scene. */
  place(id: string, at: THREE.Vector3, visible: boolean): void;
  /** Tells the page that something in the scene was chosen. */
  pick(id: string): void;
};
export type Model<V> = {
  set(value: V): void;
  frame(time: number, dt: number): void;
  theme?(light: boolean): void;
  /** Meshes that can be tapped. Their userData.id is sent to the page. */
  targets?: THREE.Object3D[];
  hover?(id: string | null): void;
};
export type MakeModel<V> = (stage: Stage) => Model<V>;
export type StageHandle<V> = { set(v: V): void; theme(light: boolean): void; resize(): void; start(): void; stop(): void; dispose(): void };

/** Moves a towards b, at the same speed on any screen. */
export const ease = (a: number, b: number, dt: number, speed = 5) => a + (b - a) * (1 - Math.exp(-dt * speed));

const smooth = (f: number) => f * f * (3 - 2 * f);
/** How far v has come from a to b, 0..1, with a soft start and end. */
export const between = (v: number, a: number, b: number) => smooth(Math.min(Math.max((v - a) / (b - a), 0), 1));
/** Reads a list of poses like frames of a film: 1.5 is halfway from the second to the third. */
export function track<K extends string>(poses: Record<K, number>[], at: number): Record<K, number> {
  const i = Math.min(Math.max(Math.floor(at), 0), poses.length - 1), a = poses[i], b = poses[Math.min(i + 1, poses.length - 1)], f = smooth(Math.min(Math.max(at - i, 0), 1));
  return Object.fromEntries((Object.keys(a) as K[]).map((k) => [k, a[k] + (b[k] - a[k]) * f])) as Record<K, number>;
}

export function createStage<V>(el: HTMLCanvasElement, overlay: HTMLElement, make: MakeModel<V>, still: boolean, onPick: (id: string) => void): StageHandle<V> {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const key = new THREE.DirectionalLight("#fff4e2", 2.2);
  key.position.set(-4, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 24 });
  key.shadow.bias = -0.0006;
  key.shadow.radius = 5;
  scene.add(key);

  let w = 1, h = 1, raf = 0, last = 0, time = 2;
  const goal = { x: 0, y: 0 };
  const at = new THREE.Vector3();
  const marks = new Map<string, HTMLElement | null>();
  const stage: Stage = {
    scene, camera, renderer, key, still, aspect: 1, wide: false, turn: { x: 0, y: 0 }, pointer: { x: 0, y: 0 },
    resetTurn() { goal.x = goal.y = 0; },
    shift(x) {
      // Phones and tablets: a little lower, clear of the header
      const [dx, dy] = stage.wide ? [x * 0.225, 0.02] : [0, 0.05];
      camera.setViewOffset(w, h, -dx * w, -dy * h, w, h);
    },
    place(id, p, visible) {
      if (!marks.has(id)) marks.set(id, overlay.querySelector<HTMLElement>(`[data-at="${id}"]`));
      const m = marks.get(id);
      if (!m) return;
      at.copy(p).project(camera);
      const show = visible && Math.abs(at.x) < 1.05 && Math.abs(at.y) < 1.05;
      m.style.visibility = show ? "visible" : "hidden";
      m.style.opacity = show ? "1" : "0";
      m.style.transform = `translate(${((at.x + 1) / 2) * w}px, ${((1 - at.y) / 2) * h}px)`;
    },
    pick: onPick,
  };
  const model = make(stage);

  const draw = (dt: number) => {
    stage.turn.x = ease(stage.turn.x, goal.x, dt, 8);
    stage.turn.y = ease(stage.turn.y, goal.y, dt, 8);
    model.frame(time, dt);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
  };
  // With motion turned off, each change is drawn once in its final position.
  const settle = () => { if (!raf) { draw(9); draw(9); } };
  const tick = (now: number) => {
    // The first frame after a start can carry an older time stamp than `last`, so time must never run backwards
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.1);
    last = now;
    time += dt;
    raf = requestAnimationFrame(tick);
    draw(dt);
  };

  // Drag to turn, tap to choose. On touch screens an up or down swipe still scrolls the page.
  const ray = new THREE.Raycaster();
  const under = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    let o: THREE.Object3D | null = ray.intersectObjects(model.targets ?? [], true)[0]?.object ?? null;
    while (o && !o.userData.id) o = o.parent;
    return (o?.userData.id as string) ?? null;
  };
  let from: { x: number; y: number; gx: number; gy: number; far: boolean } | null = null;
  const down = (e: PointerEvent) => { from = { x: e.clientX, y: e.clientY, gx: goal.x, gy: goal.y, far: false }; };
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    stage.pointer.x = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5);
    stage.pointer.y = THREE.MathUtils.clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1.5, 1.5);
    if (from) {
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (Math.hypot(dx, dy) > 6) from.far = true;
      if (from.far) {
        goal.x = from.gx + dx * 0.008;
        if (e.pointerType === "mouse") goal.y = THREE.MathUtils.clamp(from.gy + dy * 0.005, -0.5, 0.6);
        el.style.cursor = "grabbing";
        settle();
      }
    } else if (e.target === el && e.pointerType === "mouse") {
      const id = under(e);
      el.style.cursor = id ? "pointer" : "grab";
      model.hover?.(id);
      settle();
    }
  };
  const up = (e: PointerEvent) => {
    if (from && !from.far && e.type === "pointerup") { const id = under(e); if (id) onPick(id); }
    from = null;
    el.style.cursor = "grab";
  };
  el.addEventListener("pointerdown", down);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);

  return {
    set(v) { model.set(v); settle(); },
    theme(light) {
      renderer.toneMappingExposure = light ? 1.12 : 1;
      scene.environmentIntensity = light ? 0.95 : 0.55;
      model.theme?.(light);
      settle();
    },
    resize() {
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      stage.aspect = w / h;
      stage.wide = w >= 1000;
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.5 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      settle();
    },
    start() { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        const x = o as THREE.Mesh;
        x.geometry?.dispose();
        for (const mat of [x.material].flat()) if (mat) { for (const val of Object.values(mat)) if (val instanceof THREE.Texture) val.dispose(); mat.dispose(); }
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
