/**
 * Hero scene: the triceratops symbol as a 3D fossil.
 *
 * The traced symbol is split twice: by its own cracks (the subpaths of the
 * logo) and by a seeded Voronoi diagram, so every shard is a real piece of
 * the logo. The split is precomputed by scripts/fossil-shards.mjs; here the
 * shards are only extruded.
 *
 * Intro: the fossil first exists only as a wireframe, the drawing. A
 * scanning plane sweeps from tail to horns and turns what it passes into
 * solid bone, like a specimen being digitised. Scrolling out of the hero
 * pulls the shards apart into an exploded view, with the edges drawn back
 * in so it reads as an engineering diagram.
 */
import * as THREE from "three";
import fossilShards from "@/data/fossil-shards.json";
import { gsap, introReady, ScrollTrigger } from "../motion";
import { canAnimateWebGL } from "./webgl";
import {
  createRenderer,
  fitDistance,
  observeSize,
  pointer,
  tickWhileVisible,
  trackPointer,
} from "./stage";

const SYMBOL_WIDTH = fossilShards.width;
const DEPTH = 0.46;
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

export function mountFossil(stage: HTMLElement) {
  const canvas = stage.querySelector("canvas");
  const fallback = stage.querySelector<HTMLElement>(".fossil-fallback");
  const hero = stage.closest("section");
  if (!canvas || !hero) return;

  const renderer = createRenderer(canvas);
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const still = !canAnimateWebGL();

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
  const minX = fossilShards.minX;
  const maxX = fossilShards.maxX;
  const toVectors = (ring: number[][]) => ring.map(([x, y]) => new THREE.Vector2(x, y));

  for (const { center, rings } of fossilShards.shards) {
    const [cx, cy] = center;
    const [outer, ...holes] = rings;
    const shape = new THREE.Shape(toVectors(outer));
    holes.forEach((hole) => shape.holes.push(new THREE.Path(toVectors(hole))));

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
