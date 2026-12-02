/**
 * Hero scene: the triceratops symbol as a 3D fossil.
 *
 * The traced symbol is split twice: by its own cracks (the subpaths of the
 * logo) and by a seeded Voronoi diagram, so every shard is a real piece of
 * the logo. Shards fly in and assemble on load; scrolling out of the hero
 * pulls them apart into an exploded view.
 */
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import polygonClipping, {
  type MultiPolygon,
  type Pair,
  type Ring,
} from "polygon-clipping";
import { SYMBOL_PATH, SYMBOL_VIEWBOX } from "@/brand/marks";
import { gsap, reducedMotion, ScrollTrigger } from "../motion";
import {
  createRenderer,
  fitDistance,
  observeSize,
  pointer,
  tickWhileVisible,
  trackPointer,
} from "./stage";

const SYMBOL_WIDTH = 6;
const DEPTH = 0.46;
const SEED_COUNT = 34;
const BASE_ROTATION = { x: 0.1, y: -0.42 };

const COLORS = {
  face: "#dfe9e7",
  side: "#02ad9e",
  sideEmissive: "#06746b",
  keyLight: "#ffffff",
  rimLight: "#22c4b2",
  sky: "#cfe9e5",
  ground: "#091316",
};

interface Shard {
  mesh: THREE.Mesh;
  home: THREE.Vector3;
  /** Offset and spin while scattered before assembly. */
  scatter: { position: THREE.Vector3; rotation: THREE.Euler };
  /** Offset and spin at full explosion. */
  burst: { position: THREE.Vector3; rotation: THREE.Euler };
  /** 0 = scattered, 1 = assembled. Tweened by GSAP. */
  assembled: number;
}

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function closeRing(points: Pair[]): Ring {
  const [first] = points;
  const last = points[points.length - 1];
  return first[0] === last[0] && first[1] === last[1]
    ? points
    : [...points, first];
}

function inRing([x, y]: Pair, ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

function inShape(point: Pair, shape: MultiPolygon) {
  return shape.some(
    ([outer, ...holes]) =>
      inRing(point, outer) && !holes.some((h) => inRing(point, h)),
  );
}

function ringArea(ring: Ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  }
  return Math.abs(area / 2);
}

function centroid(ring: Ring): Pair {
  let x = 0;
  let y = 0;
  const n = ring.length - 1;
  for (let i = 0; i < n; i++) {
    x += ring[i][0];
    y += ring[i][1];
  }
  return [x / n, y / n];
}

/** Keeps the side of the line through `mid` (normal `n`) that holds the seed. */
function clipHalfPlane(poly: Pair[], n: Pair, mid: Pair): Pair[] {
  const out: Pair[] = [];
  const side = (p: Pair) => (p[0] - mid[0]) * n[0] + (p[1] - mid[1]) * n[1];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa <= 0) out.push(a);
    if (sa <= 0 !== sb <= 0) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function voronoiCell(
  seed: Pair,
  seeds: Pair[],
  box: [number, number, number, number],
): Ring {
  const [x0, y0, x1, y1] = box;
  let cell: Pair[] = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  for (const other of seeds) {
    if (other === seed) continue;
    const normal: Pair = [other[0] - seed[0], other[1] - seed[1]];
    const mid: Pair = [(seed[0] + other[0]) / 2, (seed[1] + other[1]) / 2];
    cell = clipHalfPlane(cell, normal, mid);
    if (cell.length < 3) break;
  }
  return closeRing(cell);
}

/** The symbol as polygons in world units, centered on the origin, y up. */
function symbolPolygons(): MultiPolygon {
  const [, , width, height] = SYMBOL_VIEWBOX.split(" ").map(Number);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SYMBOL_VIEWBOX}"><path fill-rule="evenodd" d="${SYMBOL_PATH}"/></svg>`;
  const { paths } = new SVGLoader().parse(svg);
  const scale = SYMBOL_WIDTH / width;
  const toPair = (v: THREE.Vector2): Pair => [
    (v.x - width / 2) * scale,
    -(v.y - height / 2) * scale,
  ];

  const polygons: MultiPolygon = [];
  for (const path of paths) {
    for (const shape of path.toShapes()) {
      const { shape: outer, holes } = shape.extractPoints(8);
      polygons.push([
        closeRing(outer.map(toPair)),
        ...holes.map((h) => closeRing(h.map(toPair))),
      ]);
    }
  }
  return polygons;
}

function shatter(shape: MultiPolygon, random: () => number) {
  const xs = shape.flatMap(([outer]) => outer.map((p) => p[0]));
  const ys = shape.flatMap(([outer]) => outer.map((p) => p[1]));
  const box: [number, number, number, number] = [
    Math.min(...xs) - 0.1,
    Math.min(...ys) - 0.1,
    Math.max(...xs) + 0.1,
    Math.max(...ys) + 0.1,
  ];
  const area = shape.reduce(
    (sum, [outer, ...holes]) =>
      sum + ringArea(outer) - holes.reduce((s, h) => s + ringArea(h), 0),
    0,
  );
  const minDistance = Math.sqrt(area / SEED_COUNT) * 0.78;

  // Poisson-like sampling inside the silhouette keeps shards evenly sized.
  const seeds: Pair[] = [];
  for (
    let attempt = 0;
    attempt < 6000 && seeds.length < SEED_COUNT;
    attempt++
  ) {
    const candidate: Pair = [
      box[0] + random() * (box[2] - box[0]),
      box[1] + random() * (box[3] - box[1]),
    ];
    if (!inShape(candidate, shape)) continue;
    if (
      seeds.every(
        (s) =>
          Math.hypot(s[0] - candidate[0], s[1] - candidate[1]) > minDistance,
      )
    ) {
      seeds.push(candidate);
    }
  }

  return seeds.flatMap((seed) =>
    polygonClipping.intersection(shape, [voronoiCell(seed, seeds, box)]),
  );
}

export function mountFossil(stage: HTMLElement) {
  const canvas = stage.querySelector("canvas");
  const fallback = stage.querySelector<HTMLElement>(".fossil-fallback");
  const hero = stage.closest("section");
  if (!canvas || !hero) return;

  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const still = reducedMotion.matches;

  scene.add(new THREE.HemisphereLight(COLORS.sky, COLORS.ground, 1.1));
  const key = new THREE.DirectionalLight(COLORS.keyLight, 2.4);
  key.position.set(-4, 6, 9);
  scene.add(key);
  const rim = new THREE.DirectionalLight(COLORS.rimLight, 2.2);
  rim.position.set(7, -1, -5);
  scene.add(rim);

  const faceMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.face,
    roughness: 0.82,
    metalness: 0.04,
    flatShading: true,
  });
  const sideMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.side,
    emissive: COLORS.sideEmissive,
    emissiveIntensity: 0.18,
    roughness: 0.45,
    metalness: 0.15,
    flatShading: true,
  });

  const fossil = new THREE.Group();
  fossil.rotation.set(BASE_ROTATION.x, BASE_ROTATION.y, 0);
  scene.add(fossil);

  const random = mulberry32(1254);
  const shards: Shard[] = [];

  for (const [outer, ...holes] of shatter(symbolPolygons(), random)) {
    if (outer.length < 4) continue;
    const [cx, cy] = centroid(outer);
    const local = (ring: Ring) =>
      ring.slice(0, -1).map(([x, y]) => new THREE.Vector2(x - cx, y - cy));

    const shape = new THREE.Shape(local(outer));
    holes.forEach((hole) => shape.holes.push(new THREE.Path(local(hole))));

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: false,
      curveSegments: 1,
    });
    geometry.translate(0, 0, -DEPTH / 2);
    const mesh = new THREE.Mesh(geometry, [faceMaterial, sideMaterial]);
    mesh.position.set(cx, cy, 0);
    fossil.add(mesh);

    const outward = new THREE.Vector2(cx, cy + 0.4).normalize();
    const spread = 3 + random() * 4;
    shards.push({
      mesh,
      home: new THREE.Vector3(cx, cy, 0),
      scatter: {
        position: new THREE.Vector3(
          outward.x * spread,
          outward.y * spread + 1.5,
          -6 + random() * 9,
        ),
        rotation: new THREE.Euler(
          (random() - 0.5) * 4,
          (random() - 0.5) * 4,
          (random() - 0.5) * 3,
        ),
      },
      burst: {
        position: new THREE.Vector3(
          outward.x * (0.4 + random() * 1.1),
          outward.y * (0.3 + random() * 0.9),
          -0.6 + random() * 3.2,
        ),
        rotation: new THREE.Euler(
          (random() - 0.5) * 1.2,
          (random() - 0.5) * 1.4,
          (random() - 0.5) * 0.8,
        ),
      },
      assembled: still ? 1 : 0,
    });
  }

  const state = { burst: 0, tiltX: 0, tiltY: 0 };
  const tmp = new THREE.Vector3();

  function layout() {
    for (const shard of shards) {
      const away = 1 - shard.assembled;
      tmp
        .copy(shard.home)
        .addScaledVector(shard.scatter.position, away)
        .addScaledVector(shard.burst.position, state.burst);
      shard.mesh.position.copy(tmp);
      shard.mesh.rotation.set(
        shard.scatter.rotation.x * away + shard.burst.rotation.x * state.burst,
        shard.scatter.rotation.y * away + shard.burst.rotation.y * state.burst,
        shard.scatter.rotation.z * away + shard.burst.rotation.z * state.burst,
      );
      shard.mesh.scale.setScalar(0.35 + 0.65 * shard.assembled);
    }
  }

  function render() {
    renderer.render(scene, camera);
  }

  observeSize(stage, (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0, fitDistance(camera, SYMBOL_WIDTH * 1.34, 4.9));
    camera.updateProjectionMatrix();
    if (still) {
      layout();
      render();
    }
  });

  layout();
  render();
  gsap.to(fallback, { autoAlpha: 0, duration: still ? 0 : 0.35 });

  if (still) return;

  trackPointer();

  // Assemble from tail to horns, like a specimen being mounted.
  const sorted = [...shards].sort((a, b) => a.home.x - b.home.x);
  gsap.to(sorted, {
    assembled: 1,
    duration: 2.1,
    ease: "expo.out",
    delay: 0.2,
    stagger: { each: 0.028, from: "start" },
  });

  ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "bottom top",
    scrub: 0.6,
    onUpdate: (self) => {
      state.burst = gsap.parseEase("power2.in")(self.progress);
    },
  });

  tickWhileVisible(stage, (time) => {
    state.tiltY += (pointer.x * 0.26 - state.tiltY) * 0.05;
    state.tiltX += (pointer.y * 0.12 - state.tiltX) * 0.05;
    fossil.rotation.y = BASE_ROTATION.y + state.tiltY + state.burst * 0.55;
    fossil.rotation.x = BASE_ROTATION.x + state.tiltX;
    fossil.position.y = Math.sin(time * 0.7) * 0.06;
    layout();
    render();
  });
}
