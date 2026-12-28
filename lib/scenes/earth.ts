import * as THREE from "three";
import { asset } from "@/lib/asset";
import { locations } from "@/lib/content";
import earth from "@/lib/earth.json";
import { ease, type MakeModel } from "@/lib/stage";

/** The Earth on the Contact page. Its value is a city from `locations`, "India", or null for the whole world. */
const R = 2;
const rad = THREE.MathUtils.degToRad;
/** A point on the globe. Longitude 0 faces the camera. */
const on = (lon: number, lat: number, r = R) => new THREE.Vector3(Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon))).multiplyScalar(r);
const CYAN = "#4fd8ff", GOLD = "#ffc83d";

export const makeEarth: MakeModel<string | null> = (stage) => {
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
  const start = on(hq.lon, hq.lat, R * 1.015);
  for (const l of places) {
    if (l.hq) continue;
    const end = l.g.position, angle = start.angleTo(end), middle = start.clone().add(end).normalize();
    // Lift the middle of long arcs well clear of the globe
    const high = R * (1.015 + angle * 0.42);
    const a = start.clone().lerp(middle.clone().multiplyScalar(high), 0.62), b = end.clone().lerp(middle.clone().multiplyScalar(high), 0.62);
    const far = l.country !== "India";
    globe.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CubicBezierCurve3(start, a, b, end), 90, far ? 0.0085 : 0.0032, 6),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: flow, n: { value: far ? 2 : 1 } },
        vertexShader: "varying float x; void main(){ x=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "uniform float t,n; varying float x; void main(){ float f=fract(x*n-t*.35); float p=smoothstep(.55,1.,f); gl_FragColor=vec4(mix(vec3(.2,.75,1.),vec3(1.),p),.5+.5*p); }",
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

  let goal: string | null = null, spin = 0;
  const now = { lon: 40, lat: 12, dist: 11, zoom: 0 };
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  const indiaAt = on(80, 24, R * 1.03);
  return {
    targets: places.map((l) => l.g).concat(ball as unknown as THREE.Group),
    set(v) {
      if (v !== goal) stage.resetTurn();
      goal = v;
    },
    frame(time, dt) {
      const l = places.find((x) => x.city === goal);
      const near = goal === "India" || l?.country === "India";
      // On a tall phone screen the camera steps back so that the whole globe fits
      const fit = Math.max(1, 1.02 / stage.aspect);
      if (!goal && !still) spin += dt * 4;
      const aim = l ? { lon: l.lon, lat: l.lat, dist: near ? 4.5 : 6 } : goal === "India" ? { lon: 80.5, lat: 21.5, dist: 4.9 } : { lon: 68 + spin, lat: 16, dist: 9.1 };
      if (goal && spin) { now.lon -= Math.round((now.lon - aim.lon) / 360) * 360; spin = 0; }
      const far = near ? 1 : 0;
      now.lon = ease(now.lon, aim.lon, dt, 2.4);
      now.lat = ease(now.lat, aim.lat, dt, 2.4);
      now.dist = ease(now.dist, aim.dist * (goal ? 1 + (fit - 1) * 0.55 : fit), dt, 2);
      now.zoom = ease(now.zoom, far, dt, 2.4);
      globe.rotation.set(rad(now.lat - 6) + stage.turn.y * (1 - now.zoom * 0.7), -rad(now.lon) + stage.turn.x * (1 - now.zoom * 0.7), 0);
      const el = rad(6);
      camera.position.set(0, Math.sin(el) * now.dist, Math.cos(el) * now.dist);
      camera.lookAt(0, -0.12 * (1 - now.zoom), 0);
      globe.updateMatrixWorld();
      flow.value = time;
      halo.material.opacity = (0.26 + Math.sin(time * 1.6) * 0.1) * (1 - now.zoom * 0.7);
      mid.material.opacity = 0.45 - now.zoom * 0.25;
      rings.forEach((g, i) => (g.rotation.y = time * (i % 2 ? -0.1 : 0.16) * (1 + i * 0.1)));
      dots.material.opacity = 0.85 - now.zoom * 0.5;
      places.forEach((x, i) => {
        const s = ((time * 0.45 + i * 0.21) % 1);
        x.wave.scale.setScalar(0.6 + s * 2.6);
        x.wave.material.opacity = (1 - s) * 0.9;
        p.copy(x.tip).applyMatrix4(globe.matrixWorld);
        n.copy(camera.position).sub(p).normalize();
        const facing = p.clone().normalize().dot(n) > 0.12;
        stage.place(x.city, p, facing && (x.country !== "India" ? now.zoom < 0.5 : now.zoom > 0.6));
      });
      p.copy(indiaAt).applyMatrix4(globe.matrixWorld);
      stage.place("India", p, p.clone().normalize().dot(n.copy(camera.position).sub(p).normalize()) > 0.12 && now.zoom < 0.5);
    },
  };
};
