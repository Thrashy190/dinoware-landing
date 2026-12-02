/**
 * Technologies scene: an atom whose electrons are the stack.
 *
 * Each category is one orbit. Icons are sprites, so they always face the
 * camera and stay readable. The active category's orbit opens toward the
 * viewer, slows down and shows its labels, and the camera dollies so that
 * orbit fills the stage: inner shell first, then outward. Icons keep the
 * same size on screen at every zoom level.
 */
import * as THREE from "three";
import { getTechCategories } from "@/data/technologies";
import { gsap } from "../motion";
import { canAnimateWebGL } from "./webgl";
import {
  createRenderer,
  observeSize,
  pointer,
  tickWhileVisible,
  trackPointer,
} from "./stage";

const COLORS = {
  tile: "#12232a",
  tileBorder: "rgba(34, 196, 178, 0.6)",
  glyph: "#e3ecea",
  label: "#e3ecea",
  labelShadow: "rgba(9, 19, 22, 0.95)",
  orbit: "#22c4b2",
  nucleus: "#dfe9e7",
  nucleusEdge: "#02ad9e",
};

const ORBITS = [
  { radius: 1.75, tilt: 1.18, roll: 0, speed: 0.22 },
  { radius: 2.6, tilt: 1.22, roll: Math.PI / 4, speed: -0.14 },
  { radius: 3.35, tilt: 1.16, roll: Math.PI / 2, speed: 0.12 },
  { radius: 4.1, tilt: 1.2, roll: (3 * Math.PI) / 4, speed: -0.09 },
];
const OPEN_TILT = 0.32;
/** Share of the stage's half-size the active orbit may use; the rest absorbs
 * perspective (the open orbit's near side grows) and the pointer tilt. */
const FIT = 0.84;
/** Inactive icons, relative to the active ones. */
const INACTIVE_SCALE = 0.58;
/** Space between an icon and its label, in screen px. */
const LABEL_GAP = 8;
const LABEL_FONT = '600 44px "Archivo Variable", ui-sans-serif, sans-serif';

function iconTexture(path: string, size: number) {
  const px = 192;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext("2d")!;
  const cut = 30;

  ctx.beginPath();
  ctx.moveTo(cut, 2);
  ctx.lineTo(px - 2, 2);
  ctx.lineTo(px - 2, px - cut);
  ctx.lineTo(px - cut, px - 2);
  ctx.lineTo(2, px - 2);
  ctx.lineTo(2, cut);
  ctx.closePath();
  ctx.fillStyle = COLORS.tile;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.tileBorder;
  ctx.stroke();

  const glyph = px * 0.52;
  ctx.save();
  ctx.translate((px - glyph) / 2, (px - glyph) / 2);
  ctx.scale(glyph / size, glyph / size);
  ctx.fillStyle = COLORS.glyph;
  ctx.fill(new Path2D(path));
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** A name label, drawn once the web font is ready. Returns width / height. */
function drawLabel(canvas: HTMLCanvasElement, text: string) {
  const height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.font = LABEL_FONT;
  const width = Math.ceil(ctx.measureText(text).width) + 24;
  canvas.width = width;
  canvas.height = height;

  ctx.font = LABEL_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = COLORS.labelShadow;
  ctx.shadowBlur = 12;
  ctx.fillStyle = COLORS.label;
  ctx.fillText(text, width / 2, height / 2 + 2);
  return width / height;
}

interface Item {
  icon: THREE.Sprite;
  label: THREE.Sprite;
  aspect: number;
}

interface Orbit {
  pivot: THREE.Group;
  plane: THREE.Group;
  line: THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  items: Item[];
  angle: number;
  speed: number;
  radius: number;
  /** Icon size on screen when active; crowded orbits get smaller icons. */
  iconPx: number;
  focus: { value: number };
}

/** Screen sizes derived from the stage, so a phone and a desktop both read. */
function layoutFor(width: number, height: number) {
  const short = Math.min(width, height);
  const iconPx = THREE.MathUtils.clamp(short * 0.084, 40, 74);
  const labels = short >= 560;
  const labelPx = labels ? THREE.MathUtils.clamp(short * 0.027, 17, 23) : 0;
  return { width, height, iconPx, labelPx, labels };
}

export interface AtomController {
  setActive(index: number): void;
}

export function mountAtom(stage: HTMLElement): AtomController | null {
  // Names and icons are the same in both languages; only labels differ, and
  // the scene doesn't draw category labels.
  const categories = getTechCategories("es");
  const canvas = stage.querySelector("canvas");
  if (!canvas) return null;

  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const still = !canAnimateWebGL();

  scene.add(new THREE.HemisphereLight("#cfe9e5", "#091316", 1.2));
  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(-3, 4, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(COLORS.orbit, 3);
  rim.position.set(4, -2, -4);
  scene.add(rim);

  const atom = new THREE.Group();
  scene.add(atom);

  // Nucleus: a faceted icosahedron, angular like the symbol's fractures.
  const nucleusGeometry = new THREE.IcosahedronGeometry(0.62, 0);
  const nucleus = new THREE.Mesh(
    nucleusGeometry,
    new THREE.MeshStandardMaterial({
      color: COLORS.nucleus,
      roughness: 0.7,
      metalness: 0.05,
      flatShading: true,
    }),
  );
  nucleus.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(nucleusGeometry),
      new THREE.LineBasicMaterial({
        color: COLORS.nucleusEdge,
        transparent: true,
        opacity: 0.9,
      }),
    ),
  );
  atom.add(nucleus);

  const labelCanvases: { canvas: HTMLCanvasElement; text: string; item: Item }[] = [];

  const orbits: Orbit[] = categories.map((category, i) => {
    const config = ORBITS[i % ORBITS.length];
    const pivot = new THREE.Group();
    pivot.rotation.z = config.roll;
    const plane = new THREE.Group();
    plane.rotation.x = config.tilt;
    pivot.add(plane);
    atom.add(pivot);

    const curve = new THREE.EllipseCurve(0, 0, config.radius, config.radius);
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(200)),
      new THREE.LineBasicMaterial({
        color: COLORS.orbit,
        transparent: true,
        opacity: 0.35,
      }),
    );
    plane.add(line);

    const items = category.items.map((tech) => {
      const icon = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: iconTexture(tech.path, tech.size),
          transparent: true,
        }),
      );
      plane.add(icon);

      const labelCanvas = document.createElement("canvas");
      const labelTexture = new THREE.CanvasTexture(labelCanvas);
      labelTexture.colorSpace = THREE.SRGBColorSpace;
      const label = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: labelTexture,
          transparent: true,
          depthWrite: false,
          opacity: 0,
        }),
      );
      label.visible = false;
      plane.add(label);

      const item: Item = { icon, label, aspect: 1 };
      labelCanvases.push({ canvas: labelCanvas, text: tech.name, item });
      return item;
    });

    return {
      pivot,
      plane,
      line,
      items,
      angle: i * 0.7,
      speed: config.speed,
      radius: config.radius,
      iconPx: 0,
      focus: { value: 0 },
    };
  });

  let layout = layoutFor(1, 1);
  let sized = false;
  let active = -1;
  const zoom = { distance: 12 };

  /** Radius in screen px that the active orbit takes, whichever it is. */
  function orbitPx() {
    const half = Math.min(layout.width, layout.height) / 2;
    const reach = layout.iconPx / 2 + (layout.labels ? layout.labelPx + LABEL_GAP : 0);
    return (half - reach) * FIT;
  }

  /** Camera distance at which orbit `index` fills the stage. */
  function distanceFor(index: number) {
    const radius = ORBITS[Math.max(0, index) % ORBITS.length].radius;
    const pxPerUnit = orbitPx() / radius;
    return layout.height / (2 * pxPerUnit * tanHalf);
  }

  // Each orbit's icons shrink until neighbours (icon plus label) don't touch.
  // Labels hang under their icon in screen space whatever the orbit's tilt:
  // the sprite's anchor sits above its top edge by half an icon plus a gap.
  function sizeOrbits() {
    const circumference = 2 * Math.PI * orbitPx();
    orbits.forEach((orbit) => {
      const spacing = circumference / orbit.items.length;
      orbit.iconPx = Math.min(layout.iconPx, spacing * 0.56);
      if (!layout.labels) return;
      const offset = 1 + (orbit.iconPx / 2 + LABEL_GAP) / layout.labelPx;
      orbit.items.forEach(({ label }) => label.center.set(0.5, offset));
    });
  }

  function placeItems(orbit: Orbit) {
    const count = orbit.items.length;
    orbit.items.forEach(({ icon, label }, i) => {
      const a = orbit.angle + (i / count) * Math.PI * 2;
      icon.position.set(Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0);
      label.position.copy(icon.position);
    });
  }

  function applyFocus(orbit: Orbit, i: number, pxPerUnit: number) {
    const f = orbit.focus.value;
    const iconWorld = orbit.iconPx / pxPerUnit;
    const labelWorld = layout.labelPx / pxPerUnit;
    const labelAlpha = layout.labels ? Math.max(0, (f - 0.35) / 0.65) : 0;

    orbit.plane.rotation.x = THREE.MathUtils.lerp(ORBITS[i].tilt, OPEN_TILT, f);
    orbit.line.material.opacity = 0.1 + 0.55 * f;
    orbit.items.forEach(({ icon, label, aspect }) => {
      icon.material.opacity = 0.2 + 0.8 * f;
      icon.scale.setScalar(iconWorld * (INACTIVE_SCALE + (1 - INACTIVE_SCALE) * f));
      label.visible = labelAlpha > 0.01;
      label.material.opacity = labelAlpha;
      label.scale.set(labelWorld * aspect, labelWorld, 1);
    });
  }

  function update() {
    camera.position.set(0, 0, zoom.distance);
    const pxPerUnit = layout.height / (2 * zoom.distance * tanHalf);
    orbits.forEach((orbit, i) => {
      placeItems(orbit);
      applyFocus(orbit, i, pxPerUnit);
    });
    renderer.render(scene, camera);
  }

  document.fonts
    .load(LABEL_FONT)
    .catch(() => undefined)
    .then(() => {
      labelCanvases.forEach(({ canvas: labelCanvas, text, item }) => {
        item.aspect = drawLabel(labelCanvas, text);
        const map = item.label.material.map;
        if (map) map.needsUpdate = true;
      });
      update();
    });

  observeSize(stage, (width, height) => {
    layout = layoutFor(width, height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    sizeOrbits();
    gsap.killTweensOf(zoom);
    zoom.distance = distanceFor(active);
    sized = true;
    update();
  });

  const controller: AtomController = {
    setActive(index) {
      if (index === active) return;
      active = index;
      orbits.forEach((orbit, i) => {
        const value = i === index ? 1 : 0;
        if (still) orbit.focus.value = value;
        else
          gsap.to(orbit.focus, {
            value,
            duration: 1.1,
            ease: "expo.out",
            overwrite: true,
          });
      });
      if (!sized) return;
      if (still) {
        zoom.distance = distanceFor(index);
        update();
      } else {
        gsap.to(zoom, {
          distance: distanceFor(index),
          duration: 1.4,
          ease: "expo.inOut",
          overwrite: true,
        });
      }
    },
  };

  if (still) return controller;

  trackPointer();
  let tiltX = 0;
  let tiltY = 0;

  tickWhileVisible(stage, (time, delta) => {
    orbits.forEach((orbit) => {
      orbit.angle += orbit.speed * delta * (1 - 0.7 * orbit.focus.value);
    });
    nucleus.rotation.x = time * 0.25;
    nucleus.rotation.y = time * 0.35;
    tiltY += (pointer.x * 0.16 - tiltY) * 0.05;
    tiltX += (pointer.y * 0.1 - tiltX) * 0.05;
    atom.rotation.set(tiltX, tiltY, 0);
    update();
  });

  return controller;
}
