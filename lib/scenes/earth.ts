import * as THREE from "three";
import { asset } from "@/lib/asset";
import { locations } from "@/lib/content";
import earth from "@/lib/earth.json";
import { abroad } from "@/lib/offices";
import { between, ease, track, type MakeModel } from "@/lib/stage";

/**
 * The Earth on the Contact page, played by the scroll. `at`: 0 beside the form, 1 India, then one step for each city
 * in `abroad`, and last the whole world. `pick` flies to one city. `energy` (0..1) rises as the form is filled in.
 */
export type EarthView = { at: number; pick: string | null; energy: number };
const R = 2;
const rad = THREE.MathUtils.degToRad;
/** A point on the globe. Longitude 0 faces the camera. */
const on = (lon: number, lat: number, r = R) => new THREE.Vector3(Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon))).multiplyScalar(r);
const CYAN = "#4fd8ff", GOLD = "#ffc83d";

export const makeEarth: MakeModel<EarthView> = (stage) => {
  const { scene, camera, still } = stage;
  const globe = new THREE.Group();
  scene.add(globe);
  scene.remove(stage.key);
  const flow = { value: 0 };

  // Night side of the Earth with real city lights (NASA), and a bright rim like thin air
  const lights = new THREE.TextureLoader().load(asset("/images/earth-lights.jpg"), () => still && stage.resetTurn());
  lights.colorSpace = THREE.SRGBColorSpace;
  lights.anisotropy = 8;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(R, 96, 64).rotateY(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: { map: { value: lights } },
      vertexShader: "varying vec2 u; varying vec3 n, v; void main(){ u=uv; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }",
      fragmentShader: `uniform sampler2D map; varying vec2 u; varying vec3 n, v;
        void main(){
          vec3 t = texture2D(map, u).rgb;
          float city = smoothstep(.02, .22, t.r - t.b * .55);
          float d = max(dot(normalize(vec3(-.45,.55,.7)), n), 0.);
          vec3 c = vec3(.001,.008,.032) + t * vec3(.5,.9,1.3) * (.2 + d);
          c += vec3(1.,.72,.36) * city * 1.5;
          float rim = pow(1. - max(dot(n, v), 0.), 2.6);
          c += vec3(.03,.34,.9) * rim;
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  globe.add(ball);
  const air = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.16, 64, 48),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec3 n, v; void main(){ n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }",
      fragmentShader: "varying vec3 n, v; void main(){ float a=pow(clamp(-dot(n,v)*1.55,0.,1.),3.2); gl_FragColor=vec4(.12,.55,1.,a*.85); }",
    }),
  );
  scene.add(air);

  // Land as dots
  const spots: THREE.Vector3[] = [];
  for (const [lat, n, ...runs] of earth.rows as number[][])
    for (let i = 0; i < runs.length; i += 2) for (let k = 0; k < runs[i + 1]; k++) spots.push(on(((runs[i] + k) / n) * 360 - 180, lat, R * 1.003));
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0125, 8), new THREE.MeshBasicMaterial({ color: "#3fb9f2", transparent: true, opacity: 0.8 }), spots.length);
  const o = new THREE.Object3D();
  spots.forEach((p, i) => { o.position.copy(p); o.lookAt(p.clone().multiplyScalar(2)); o.updateMatrix(); dots.setMatrixAt(i, o.matrix); });
  globe.add(dots);

  // India: a lit shape with a glowing edge
  const ring = earth.india as [number, number][];
  const edge = new THREE.CatmullRomCurve3(ring.slice(0, -1).map(([x, y]) => on(x, y, R * 1.012)), true, "centripetal");
  const glow = (r: number, opacity: number, color: string) => new THREE.Mesh(new THREE.TubeGeometry(edge, 900, r, 5, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  const halo = glow(0.022, 0.3, "#1fb6ff");
  const mid = glow(0.012, 0.45, CYAN);
  globe.add(glow(0.0045, 1, "#c8f6ff"), mid, halo);
  const flat = THREE.ShapeUtils.triangulateShape(ring.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y)), []);
  const fill = new THREE.BufferGeometry().setFromPoints(ring.slice(0, -1).map(([x, y]) => on(x, y, R * 1.02)));
  fill.setIndex(flat.flat());
  globe.add(new THREE.Mesh(fill, new THREE.MeshBasicMaterial({ color: "#12b5ff", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));

  // A light mesh of connections around the globe
  const net = Array.from({ length: 190 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 190, a = i * 2.39996 + Math.sin(i * 7.3) * 0.25;
    return new THREE.Vector3(Math.sqrt(1 - y * y) * Math.cos(a), y, Math.sqrt(1 - y * y) * Math.sin(a)).multiplyScalar(R * 1.03);
  });
  const links = net.flatMap((p, i) => net.slice(i + 1).filter((q) => p.distanceTo(q) < 0.62).flatMap((q) => [p, q]));
  globe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(links), new THREE.LineBasicMaterial({ color: "#2b9be0", transparent: true, opacity: 0.17 })));
  const knots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: "#a9ebff" }), net.length);
  net.forEach((p, i) => knots.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p)));
  globe.add(knots);

  // Offices: a pin, a beam and a spreading ring, with an arc of light from headquarters
  const hq = locations.find((l) => l.hq)!;
  const places = locations.map((l) => {
    const p = on(l.lon, l.lat, R * 1.015), out = p.clone().normalize(), color = l.hq ? GOLD : CYAN, size = l.country === "India" ? 0.55 : 1;
    const g = new THREE.Group();
    g.position.copy(p);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), out);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024 * (l.hq ? 1.3 : 1), 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.011, 0.34, 10, 1, true).translate(0, 0.17, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
    const wave = new THREE.Mesh(new THREE.RingGeometry(0.052, 0.06, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    g.scale.setScalar(size);
    g.add(pin, beam, wave);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    g.add(hit);
    g.userData.id = l.city;
    globe.add(g);
    return { ...l, g, out, wave, tip: p.clone().addScaledVector(out, 0.03) };
  });
  const grows: { step: number; far: boolean; u: { value: number } }[] = [];
  const start = on(hq.lon, hq.lat, R * 1.015);
  for (const l of places) {
    if (l.hq) continue;
    const end = l.g.position, angle = start.angleTo(end), middle = start.clone().add(end).normalize();
    // Lift the middle of long arcs well clear of the globe
    const high = R * (1.015 + angle * 0.42);
    const a = start.clone().lerp(middle.clone().multiplyScalar(high), 0.62), b = end.clone().lerp(middle.clone().multiplyScalar(high), 0.62);
    const far = l.country !== "India", u = { value: 0 };
    grows.push({ step: 2 + abroad.findIndex((x) => x.city === l.city), far, u });
    globe.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CubicBezierCurve3(start, a, b, end), 90, far ? 0.0085 : 0.0032, 6),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: flow, n: { value: far ? 2 : 1 }, grow: u },
        vertexShader: "varying float x; void main(){ x=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "uniform float t,n,grow; varying float x; void main(){ if(x>grow||grow<.01) discard; float head=smoothstep(.12,0.,grow-x)*step(grow,.995); float f=fract(x*n-t*.35); float p=smoothstep(.55,1.,f); p=max(p,head); gl_FragColor=vec4(mix(vec3(.2,.75,1.),vec3(1.),p),.5+.5*p); }",
      }),
    ));
  }

  // Light rings the globe floats over
  const base = new THREE.Group();
  base.position.y = -R * 1.14;
  const rings = [[1.0, 1.02, 0.9], [1.14, 1.145, 0.6], [1.3, 1.36, 0.28], [1.5, 1.507, 0.7], [1.72, 1.8, 0.16], [1.95, 1.956, 0.5]].map(([a, b, opacity], i) => {
    const g = new THREE.Group();
    const parts = i % 2 ? [[0, 6.283]] : [[0, 1.7], [2.1, 1.4], [4.1, 1.6]];
    for (const [s, l] of parts) g.add(new THREE.Mesh(new THREE.RingGeometry(R * a * 0.8, R * b * 0.8, 96, 1, s, l).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: i % 3 ? "#1f9bff" : CYAN, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
    base.add(g);
    return g;
  });
  scene.add(base);

  // One pose for each step. Longitude keeps growing eastward, so the Earth never spins back
  const poses = [
    { lon: 66, lat: 15, dist: 9.4, side: 1, zoom: 0 },
    { lon: 80.5, lat: 21, dist: 5.4, side: 1, zoom: 1 },
    ...abroad.map((l, i) => ({ lon: ((l.lon + 310) % 360) + 50, lat: l.lat - 3, dist: 6.6, side: i % 2 ? 1 : -1, zoom: 0 })),
    { lon: 428, lat: 16, dist: 9.4, side: 1, zoom: 0 },
  ];
  const last = poses.length - 1;
  let goal: EarthView = { at: 0, pick: null, energy: 0 }, at = -1, power = 0;
  const now = { lon: 20, lat: 12, dist: 12, zoom: 0, side: 1 };
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  const indiaAt = on(80, 24, R * 1.03);
  return {
    targets: places.map((l) => l.g).concat(ball as unknown as THREE.Group),
    set(v) {
      if (v.pick !== goal.pick || Math.round(v.at) !== Math.round(goal.at)) stage.resetTurn();
      goal = v;
    },
    frame(time, dt) {
      at = at < 0 ? goal.at : ease(at, goal.at, dt, 7);
      power = ease(power, goal.energy, dt, 3);
      const aim = track(poses, at), i = Math.min(Math.floor(at), last - 1), f = at - i;
      // Long flights pull back so that the whole curve of light is in view
      aim.dist += Math.sin(Math.min(f, 1) * Math.PI) * Math.min(Math.abs(poses[i + 1].lon - poses[i].lon) / 60, 1.6) * 1.5;
      const rest = Math.max(1 - at, at - last + 1, 0);
      if (!still) aim.lon += Math.sin(time * 0.16) * 12 * rest;
      const l = places.find((x) => x.city === goal.pick);
      if (l) {
        const india = l.country === "India";
        Object.assign(aim, { lon: l.lon + Math.round((now.lon - l.lon) / 360) * 360, lat: l.lat, dist: india ? 4.7 : 6.2, zoom: india ? 1 : 0 });
      }
      // On a tall phone screen the camera steps back so that the whole globe fits
      const wide = stage.wide;
      // Phones: the card reaches higher over India, so India moves up
      if (!wide) { aim.lat -= aim.zoom * 5; aim.dist += aim.zoom * 0.5; }
      const fit = Math.max(1, (wide ? 1.35 : 0.98) / stage.aspect), quick = l ? 2.4 : 9;
      now.lon = ease(now.lon, aim.lon, dt, quick);
      now.lat = ease(now.lat, aim.lat, dt, quick);
      now.dist = ease(now.dist, aim.dist * (1 + (fit - 1) * (aim.dist > 7.5 ? 1 : 0.6)), dt, Math.min(quick, 5));
      now.zoom = ease(now.zoom, aim.zoom, dt, quick);
      now.side = ease(now.side, aim.side, dt, 6);
      stage.shift(now.side);
      const firm = 1 - now.zoom * 0.7;
      globe.rotation.set(rad(now.lat - 6) + stage.turn.y * firm, -rad(now.lon) + stage.turn.x * firm, 0);
      const el = rad(6);
      camera.position.set(0, Math.sin(el) * now.dist, Math.cos(el) * now.dist);
      camera.lookAt(0, -0.12 * (1 - now.zoom), 0);
      globe.updateMatrixWorld();
      flow.value = still ? 1 : flow.value + dt * (1 + power * 2.2);
      // Lines of light fold back into India, then one leaves for each city as the film gets there
      for (const g of grows) g.u.value = g.far ? Math.max(1 - between(at, 0, 0.6), between(at, g.step - 0.85, g.step - 0.1)) : between(at, 0.45, 1);
      halo.material.opacity = Math.min(1, (0.26 + Math.sin(time * (1.6 + power * 2)) * 0.1 + power * 0.6) * firm);
      mid.material.opacity = Math.min(1, 0.45 - now.zoom * 0.25 + power * 0.5);
      rings.forEach((g, k) => (g.rotation.y = time * (k % 2 ? -0.1 : 0.16) * (1 + k * 0.1)));
      dots.material.opacity = 0.85 - now.zoom * 0.5;
      places.forEach((x, k) => {
        const s = ((time * 0.45 + k * 0.21) % 1);
        x.wave.scale.setScalar(0.6 + s * (2.6 + power * 2));
        x.wave.material.opacity = (1 - s) * 0.9;
        p.copy(x.tip).applyMatrix4(globe.matrixWorld);
        n.copy(camera.position).sub(p).normalize();
        const facing = p.clone().normalize().dot(n) > 0.12;
        stage.place(x.city, p, facing && (x.country !== "India" ? now.zoom < 0.5 : now.zoom > 0.6));
      });
      p.copy(indiaAt).applyMatrix4(globe.matrixWorld);
      stage.place("India", p, p.clone().normalize().dot(n.copy(camera.position).sub(p).normalize()) > 0.12 && now.zoom < 0.5 && (at < 1 || at > last - 0.4));
    },
  };
};
