import * as THREE from "three";
import { gsap } from "../motion";

export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

/** Normalized pointer position in [-1, 1], shared by every scene. */
export const pointer = { x: 0, y: 0 };
let trackingPointer = false;

export function trackPointer() {
  if (trackingPointer) return;
  trackingPointer = true;
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
}

/** Runs `tick` on GSAP's ticker only while `el` is on screen. */
export function tickWhileVisible(
  el: Element,
  tick: (time: number, delta: number) => void,
) {
  let running = false;
  const callback = (time: number, deltaMs: number) =>
    tick(time, Math.min(deltaMs, 50) / 1000);

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) {
      gsap.ticker.add(callback);
      running = true;
    } else if (!entry.isIntersecting && running) {
      gsap.ticker.remove(callback);
      running = false;
    }
  }).observe(el);
}

export function observeSize(
  el: Element,
  onResize: (w: number, h: number) => void,
) {
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width > 0 && height > 0) onResize(width, height);
  }).observe(el);
}

/** Distance at which a box of `w` x `h` world units fits the camera frustum. */
export function fitDistance(
  camera: THREE.PerspectiveCamera,
  w: number,
  h: number,
) {
  const vertical = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  return Math.max(h / vertical, w / (vertical * camera.aspect));
}
