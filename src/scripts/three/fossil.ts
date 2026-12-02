/**
 * Hero scene: the triceratops symbol as a 3D fossil.
 *
 * The traced symbol is split twice: by its own cracks (the subpaths of the
 * logo) and by a seeded Voronoi diagram, so every shard is a real piece of
 * the logo.
 *
 * Intro: the fossil first exists only as a wireframe, the drawing. A
 * scanning plane sweeps from tail to horns and turns what it passes into
 * solid bone, like a specimen being digitised. Scrolling out of the hero
 * pulls the shards apart into an exploded view, with the edges drawn back
 * in so it reads as an engineering diagram.
 */
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import polygonClipping, {
  type MultiPolygon,
  type Pair,
  type Ring,
} from "polygon-clipping";
import { SYMBOL_PATH, SYMBOL_VIEWBOX } from "@/brand/marks";
import { gsap, introReady, reducedMotion, ScrollTrigger } from "../motion";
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
  wire: "#5cdccb",
  scan: "#22c4b2",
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
  /** Offset and spin at full explosion. */
  burst: { position: THREE.Vector3; rotation: THREE.Euler };
}

/** A soft vertical band, bright in the middle, for the scanning sheet. */
function scanTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "rgba(34, 196, 178, 0)");
  gradient.addColorStop(0.18, "rgba(34, 196, 178, 0.55)");
  gradient.addColorStop(0.82, "rgba(34, 196, 178, 0.55)");
  gradient.addColorStop(1, "rgba(34, 196, 178, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 8, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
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
  renderer.localClippingEnabled = true;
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

  // Clipping planes live in the fossil's own space and are copied to world
  // space every frame, so the scan follows the model as it turns.
  const solidLocal = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const wireLocal = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const solidPlane = new THREE.Plane();
  const wirePlane = new THREE.Plane();

  const faceMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.face,
    roughness: 0.82,
    metalness: 0.04,
    flatShading: true,
    clippingPlanes: still ? [] : [solidPlane],
  });
  const sideMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.side,
    emissive: COLORS.sideEmissive,
    emissiveIntensity: 0.18,
    roughness: 0.45,
    metalness: 0.15,
    flatShading: true,
    clippingPlanes: still ? [] : [solidPlane],
  });
  const wireMaterial = new THREE.LineBasicMaterial({
    color: COLORS.wire,
    transparent: true,
    opacity: still ? 0 : 0.9,
    depthWrite: false,
    clippingPlanes: still ? [] : [wirePlane],
  });

  const fossil = new THREE.Group();
  fossil.rotation.set(BASE_ROTATION.x, BASE_ROTATION.y, 0);
  scene.add(fossil);

  const random = mulberry32(1254);
  const shards: Shard[] = [];
  let minX = Infinity;
  let maxX = -Infinity;

  for (const [outer, ...holes] of shatter(symbolPolygons(), random)) {
    if (outer.length < 4) continue;
    const [cx, cy] = centroid(outer);
    outer.forEach(([x]) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
    });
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
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), wireMaterial));
    fossil.add(mesh);

    const outward = new THREE.Vector2(cx, cy + 0.4).normalize();
    shards.push({
      mesh,
      home: new THREE.Vector3(cx, cy, 0),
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
    });
  }

  // The scanning sheet: a translucent plane across the model's depth plus
  // a bright line where it cuts the front face.
  const scanner = new THREE.Group();
  const sheetMaterial = new THREE.MeshBasicMaterial({
    map: scanTexture(),
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.6), sheetMaterial);
  sheet.rotation.y = Math.PI / 2;
  const edgeMaterial = new THREE.MeshBasicMaterial({
    color: COLORS.scan,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 4.1, 0.025), edgeMaterial);
  edge.position.z = DEPTH / 2 + 0.02;
  scanner.add(sheet, edge);
  fossil.add(scanner);

  const state = { burst: 0, tiltX: 0, tiltY: 0, scan: still ? 1 : 0, wire: 0, glow: 0, turn: 0 };
  const scanStart = minX - 0.35;
  const scanEnd = maxX + 0.35;
  const tmp = new THREE.Vector3();

  function layout() {
    for (const shard of shards) {
      tmp.copy(shard.home).addScaledVector(shard.burst.position, state.burst);
      shard.mesh.position.copy(tmp);
      shard.mesh.rotation.set(
        shard.burst.rotation.x * state.burst,
        shard.burst.rotation.y * state.burst,
        shard.burst.rotation.z * state.burst,
      );
    }

    const x = THREE.MathUtils.lerp(scanStart, scanEnd, state.scan);
    scanner.position.x = x;
    sheetMaterial.opacity = 0.5 * state.glow;
    edgeMaterial.opacity = state.glow;

    // Edges: the drawing before the scan, and again as the model comes apart.
    wireMaterial.opacity = Math.max(0.9 * state.wire, 0.55 * state.burst);

    fossil.updateMatrixWorld();
    solidLocal.constant = x;
    wireLocal.constant = -x + 0.12;
    solidPlane.copy(solidLocal).applyMatrix4(fossil.matrixWorld);
    wirePlane.copy(wireLocal).applyMatrix4(fossil.matrixWorld);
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
  gsap.set(fallback, { autoAlpha: 0 });

  if (still) return;

  trackPointer();

  introReady.then(() => {
    gsap
      .timeline({
        delay: 0.15,
        onComplete: () => {
          // Done scanning: stop clipping and let the edges belong to scroll.
          faceMaterial.clippingPlanes = [];
          sideMaterial.clippingPlanes = [];
          wireMaterial.clippingPlanes = [];
          faceMaterial.needsUpdate = sideMaterial.needsUpdate = wireMaterial.needsUpdate = true;
        },
      })
      // The drawing appears first, then the scan sweeps tail to horns.
      .to(state, { wire: 1, duration: 0.8, ease: "power2.out" })
      .to(state, { turn: 1, duration: 3.8, ease: "expo.out" }, 0)
      .to(state, { glow: 1, duration: 0.3, ease: "power1.out" }, 0.55)
      .to(state, { scan: 1, duration: 2.6, ease: "power2.inOut" }, 0.55)
      .to(state, { glow: 0, duration: 0.4, ease: "power1.in" }, 2.85)
      .to(state, { wire: 0, duration: 0.8, ease: "power2.out" }, 2.95);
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
    // The model swings in a little while it is being scanned.
    const swing = (1 - state.turn) * -0.5;
    fossil.rotation.y = BASE_ROTATION.y + swing + state.tiltY + state.burst * 0.55;
    fossil.rotation.x = BASE_ROTATION.x + state.tiltX;
    fossil.position.y = Math.sin(time * 0.7) * 0.06;
    layout();
    render();
  });
}
