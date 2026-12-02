/**
 * Precomputes the shards of the 3D fossil in the hero.
 *
 * The symbol is split twice: by its own cracks (the subpaths of the logo)
 * and by a seeded Voronoi diagram, so every shard is a real piece of the
 * logo. The result never changes for a given logo, so it is computed here
 * once instead of in every visitor's browser (it took about half a second
 * on a mid-range phone).
 *
 * Run after changing the symbol in src/brand/marks.ts:
 *   npm run shards
 */
import { readFileSync, writeFileSync } from "node:fs";
import polygonClipping from "polygon-clipping";

const SYMBOL_WIDTH = 6;
const SEED_COUNT = 34;
const SEED = 1254;
/** Points per cubic curve when flattening the outline. */
const CURVE_STEPS = 8;

const marks = readFileSync(new URL("../src/brand/marks.ts", import.meta.url), "utf8");
const path = marks.match(/SYMBOL_PATH\s*=\s*"([^"]+)"/)[1];
const [, , width, height] = marks.match(/SYMBOL_VIEWBOX\s*=\s*"([^"]+)"/)[1].split(" ").map(Number);
const scale = SYMBOL_WIDTH / width;

// ---------------------------------------------------------------- outline

/** Absolute M, L and C commands only, which is all the traced logo uses. */
function parsePath(d) {
  const tokens = d.match(/[MLC]|-?\d*\.?\d+(?:e-?\d+)?/gi);
  const rings = [];
  let ring = null;
  let cmd = null;
  let cursor = [0, 0];
  let i = 0;
  const num = () => Number(tokens[i++]);

  while (i < tokens.length) {
    if (/[MLC]/i.test(tokens[i])) cmd = tokens[i++].toUpperCase();
    if (cmd === "M") {
      cursor = [num(), num()];
      ring = [cursor];
      rings.push(ring);
      cmd = "L"; // extra pairs after M are lines
    } else if (cmd === "L") {
      cursor = [num(), num()];
      ring.push(cursor);
    } else if (cmd === "C") {
      const [x0, y0] = cursor;
      const [x1, y1, x2, y2, x3, y3] = [num(), num(), num(), num(), num(), num()];
      for (let s = 1; s <= CURVE_STEPS; s++) {
        const t = s / CURVE_STEPS;
        const u = 1 - t;
        ring.push([
          u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        ]);
      }
      cursor = [x3, y3];
    }
  }
  return rings;
}

function closeRing(points) {
  const [first] = points;
  const last = points[points.length - 1];
  return first[0] === last[0] && first[1] === last[1] ? points : [...points, first];
}

function inRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  }
  return Math.abs(area / 2);
}

/** The symbol as polygons in world units, centered on the origin, y up. */
function symbolPolygons() {
  const rings = parsePath(path).map((ring) =>
    closeRing(ring.map(([x, y]) => [(x - width / 2) * scale, -(y - height / 2) * scale])),
  );
  // Even-odd fill: a ring inside an odd number of others is a hole.
  const depth = rings.map((ring) => rings.filter((other) => other !== ring && inRing(ring[0], other)).length);
  const polygons = rings
    .map((ring, i) => ({ ring, i }))
    .filter(({ i }) => depth[i] % 2 === 0)
    .map(({ ring, i }) => ({ outer: ring, holes: [], i }));
  rings.forEach((ring, i) => {
    if (depth[i] % 2 === 0) return;
    const parent = polygons
      .filter((p) => inRing(ring[0], p.outer))
      .sort((a, b) => ringArea(a.outer) - ringArea(b.outer))[0];
    parent?.holes.push(ring);
  });
  return polygons.map(({ outer, holes }) => [outer, ...holes]);
}

// ---------------------------------------------------------------- shatter

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inShape(point, shape) {
  return shape.some(([outer, ...holes]) => inRing(point, outer) && !holes.some((h) => inRing(point, h)));
}

function centroid(ring) {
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
function clipHalfPlane(poly, n, mid) {
  const out = [];
  const side = (p) => (p[0] - mid[0]) * n[0] + (p[1] - mid[1]) * n[1];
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

function voronoiCell(seed, seeds, box) {
  const [x0, y0, x1, y1] = box;
  let cell = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  for (const other of seeds) {
    if (other === seed) continue;
    const normal = [other[0] - seed[0], other[1] - seed[1]];
    const mid = [(seed[0] + other[0]) / 2, (seed[1] + other[1]) / 2];
    cell = clipHalfPlane(cell, normal, mid);
    if (cell.length < 3) break;
  }
  return closeRing(cell);
}

function shatter(shape, random) {
  const xs = shape.flatMap(([outer]) => outer.map((p) => p[0]));
  const ys = shape.flatMap(([outer]) => outer.map((p) => p[1]));
  const box = [Math.min(...xs) - 0.1, Math.min(...ys) - 0.1, Math.max(...xs) + 0.1, Math.max(...ys) + 0.1];
  const area = shape.reduce(
    (sum, [outer, ...holes]) => sum + ringArea(outer) - holes.reduce((s, h) => s + ringArea(h), 0),
    0,
  );
  const minDistance = Math.sqrt(area / SEED_COUNT) * 0.78;

  // Poisson-like sampling inside the silhouette keeps shards evenly sized.
  const seeds = [];
  for (let attempt = 0; attempt < 6000 && seeds.length < SEED_COUNT; attempt++) {
    const candidate = [box[0] + random() * (box[2] - box[0]), box[1] + random() * (box[3] - box[1])];
    if (!inShape(candidate, shape)) continue;
    if (seeds.every((s) => Math.hypot(s[0] - candidate[0], s[1] - candidate[1]) > minDistance)) {
      seeds.push(candidate);
    }
  }
  return seeds.flatMap((seed) => polygonClipping.intersection(shape, [voronoiCell(seed, seeds, box)]));
}

// ---------------------------------------------------------------- output

const round = (v) => Math.round(v * 10000) / 10000;
let minX = Infinity;
let maxX = -Infinity;

const shards = shatter(symbolPolygons(), mulberry32(SEED))
  .filter(([outer]) => outer.length >= 4)
  .map(([outer, ...holes]) => {
    const [cx, cy] = centroid(outer);
    outer.forEach(([x]) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
    });
    // Rings relative to the shard's centre, without the closing point.
    const local = (ring) => ring.slice(0, -1).map(([x, y]) => [round(x - cx), round(y - cy)]);
    return { center: [round(cx), round(cy)], rings: [local(outer), ...holes.map(local)] };
  });

const data = { width: SYMBOL_WIDTH, minX: round(minX), maxX: round(maxX), shards };
const target = new URL("../src/data/fossil-shards.json", import.meta.url);
writeFileSync(target, JSON.stringify(data) + "\n");
console.log(`${shards.length} shards written to src/data/fossil-shards.json`);
