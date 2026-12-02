/**
 * The intro screen and the moment the page "starts".
 *
 * The inline script in Layout decides whether the intro plays (adds
 * `is-loading` to <html>). `introReady` resolves when entrances may begin:
 * right away when there is no intro, or as the intro screen lifts, so the
 * header, the hero copy and the 3D scene start right after it.
 *
 * Progress is real: fonts, the window load event and the 3D scene. The
 * counter never runs faster than MIN_SECONDS, so even a cached visit reads
 * as a deliberate beat rather than a flicker.
 */
import { gsap } from "gsap";

const MIN_SECONDS = 2.2;
const MAX_SECONDS = 6.5;

const root = document.documentElement;
let resolveIntro!: () => void;
export const introReady = new Promise<void>((resolve) => (resolveIntro = resolve));

/** Whether this page load plays the intro screen. */
export const introShown = root.classList.contains("is-loading");

/** Fired by the hero once its scene is built (or has given up). */
export const SCENE_READY = "dw:scene-ready";

function withTimeout(promise: Promise<unknown>, seconds: number) {
  return Promise.race([promise, new Promise((r) => setTimeout(r, seconds * 1000))]);
}

function tasks() {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const load =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((r) => window.addEventListener("load", r, { once: true }));
  const scene =
    document.querySelector("[data-fossil]") && root.dataset.sceneReady !== "true"
      ? new Promise((r) => window.addEventListener(SCENE_READY, r, { once: true }))
      : Promise.resolve();
  return [fonts, load, scene].map((task) => withTimeout(task, MAX_SECONDS - 0.5));
}

export function runIntro() {
  const loader = document.getElementById("loader");
  const path = loader?.querySelector<SVGPathElement>(".loader-path");
  const count = loader?.querySelector<HTMLElement>(".loader-count");
  const bar = loader?.querySelector<HTMLElement>(".loader-bar");
  const word = loader?.querySelector<HTMLElement>(".loader-word");
  const progress = loader?.querySelector<HTMLElement>(".loader-progress");

  if (!root.classList.contains("is-loading") || !loader || !path || !count || !bar || !word || !progress) {
    root.classList.remove("is-loading");
    resolveIntro();
    return;
  }

  const pending = tasks();
  let done = 0;
  pending.forEach((task) => task.then(() => (done += 1)));

  const start = performance.now();
  const state = { shown: 0 };
  let leaving = false;

  const tick = () => {
    const elapsed = (performance.now() - start) / 1000;
    const target = Math.min(done / pending.length, elapsed / MIN_SECONDS);
    state.shown += (target - state.shown) * 0.1;
    if (target >= 1 && state.shown > 0.995) state.shown = 1;

    path.style.strokeDashoffset = String(1 - state.shown);
    bar.style.transform = `scaleX(${state.shown})`;
    count.textContent = String(Math.round(state.shown * 100)).padStart(3, "0");

    if ((state.shown === 1 || elapsed > MAX_SECONDS) && !leaving) {
      leaving = true;
      gsap.ticker.remove(tick);
      leave();
    }
  };

  const leave = () => {
    gsap
      .timeline({ onComplete: () => root.classList.remove("is-loading") })
      // The traced outline becomes the solid symbol, and the name appears.
      .to(path, { fillOpacity: 1, strokeOpacity: 0, duration: 0.5, ease: "power2.out" })
      // The progress row slides out and the name slides in, without fading,
      // so the text keeps full contrast at every frame.
      .to(progress, { yPercent: -120, duration: 0.45, ease: "power3.in" }, "<")
      .fromTo(word, { yPercent: 120, visibility: "visible", opacity: 1 }, { yPercent: 0, duration: 0.7, ease: "expo.out" }, ">-0.1")
      // The screen lifts with a broken edge, like a slab coming off.
      .fromTo(
        loader,
        {
          clipPath:
            "polygon(0% 0%, 100% 0%, 100% 100%, 76% 100%, 54% 100%, 31% 100%, 0% 100%)",
        },
        {
          keyframes: [
            {
              clipPath:
                "polygon(0% 0%, 100% 0%, 100% 64%, 76% 78%, 54% 58%, 31% 72%, 0% 56%)",
              duration: 0.34,
              ease: "power2.in",
            },
            {
              clipPath:
                "polygon(0% 0%, 100% 0%, 100% 0%, 76% 0%, 54% 0%, 31% 0%, 0% 0%)",
              duration: 0.6,
              ease: "expo.out",
            },
          ],
        },
        "+=0.45",
      )
      // Entrances start as the screen begins to lift, so the header and the
      // hero arrive underneath it instead of after an empty beat.
      .add(() => resolveIntro(), "<0.2");
  };

  gsap.ticker.add(tick);
}
