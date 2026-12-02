/**
 * The intro screen and the moment the page "starts".
 *
 * `introReady` resolves when entrance animations may play: right away when
 * there is no intro (later pages, reduced motion), or as the intro screen
 * lifts. Progress is real: fonts, the window load event and, on the home
 * page, the 3D scene. The counter never runs faster than MIN_SECONDS so a
 * cached visit still reads as a deliberate beat rather than a flicker.
 */
import { gsap } from "gsap";

const MIN_SECONDS = 1.2;
const MAX_SECONDS = 5.5;

const root = document.documentElement;
let resolveIntro!: () => void;
export const introReady = new Promise<void>((resolve) => (resolveIntro = resolve));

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

function finish() {
  root.classList.remove("is-loading");
  try {
    sessionStorage.setItem("dw-intro", "1");
  } catch {
    // Private mode: the intro may simply play again next time.
  }
}

export function runIntro() {
  const loader = document.getElementById("loader");
  const path = loader?.querySelector<SVGPathElement>(".loader-path");
  const count = loader?.querySelector<HTMLElement>(".loader-count");
  const bar = loader?.querySelector<HTMLElement>(".loader-bar");

  if (!root.classList.contains("is-loading") || !loader || !path || !count || !bar) {
    finish();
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
    state.shown += (target - state.shown) * 0.12;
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
      .timeline({ onComplete: finish })
      .to(path, { fillOpacity: 1, strokeOpacity: 0, duration: 0.45, ease: "power2.out" })
      .to([count, bar], { autoAlpha: 0, duration: 0.3 }, "<")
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
              duration: 0.32,
              ease: "power2.in",
            },
            {
              clipPath:
                "polygon(0% 0%, 100% 0%, 100% 0%, 76% 0%, 54% 0%, 31% 0%, 0% 0%)",
              duration: 0.55,
              ease: "expo.out",
            },
          ],
        },
        "+=0.1",
      )
      .add(() => resolveIntro(), "<0.15");
  };

  gsap.ticker.add(tick);
}
