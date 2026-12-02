/**
 * Custom cursor (markup and states in src/components/Cursor.astro).
 *
 * It only runs with a fine pointer that can hover and without reduced
 * motion; everyone else keeps the native cursor. The state comes from what
 * is under the pointer, in this order:
 *   1. form fields hide it, so the native text caret shows;
 *   2. `data-cursor="state"` (and optional `data-cursor-label`) on an
 *      element or its ancestors;
 *   3. any link, button, summary or label gets the "link" state;
 *   4. `data-cursor-zone="state"` areas matched by position, for things
 *      covered by other layers (the 3D fossil sits under the hero copy).
 * Buttons are also magnetic: they lean toward the pointer.
 */
import { gsap, reducedMotion } from "./motion";

type State = "hidden" | "default" | "link" | "view" | "linkedin" | "scan" | "toggle" | "text";

const TEXT_FIELDS =
  "input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=hidden]), textarea, select, [contenteditable]";
const INTERACTIVE = "a, button, summary, label, [role=tab]";

interface Resolved {
  state: State;
  label: string;
  host: Element | null;
}

export function initCursor() {
  const root = document.getElementById("cursor");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!root || !fine.matches || reducedMotion.matches) return;

  const ring = root.querySelector<HTMLElement>(".cursor-ring")!;
  const dot = root.querySelector<HTMLElement>(".cursor-dot")!;
  const label = root.querySelector<HTMLElement>(".cursor-label")!;
  const coords = root.querySelector<HTMLElement>(".cursor-coords")!;
  const zones = Array.from(document.querySelectorAll<HTMLElement>("[data-cursor-zone]"));

  document.documentElement.classList.add("has-cursor");

  const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });

  let x = -100;
  let y = -100;
  let seen = false;
  let current: Resolved = { state: "hidden", label: "", host: null };
  let frame = 0;

  const resolve = (el: Element | null): Resolved => {
    if (!el) return { state: "default", label: "", host: null };
    if (el.closest(TEXT_FIELDS)) return { state: "text", label: "", host: null };

    const host = el.closest<HTMLElement>("[data-cursor]");
    if (host) {
      return {
        state: (host.dataset.cursor as State) ?? "link",
        label: host.dataset.cursorLabel ?? "",
        host,
      };
    }
    if (el.closest(INTERACTIVE)) return { state: "link", label: "", host: null };

    for (const zone of zones) {
      const r = zone.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return { state: zone.dataset.cursorZone as State, label: "", host: zone };
      }
    }
    return { state: "default", label: "", host: null };
  };

  const apply = (next: Resolved) => {
    if (next.state !== current.state || next.label !== current.label) {
      root.dataset.state = next.state;
      label.textContent = next.label;
    }
    current = next;

    if (next.state === "toggle") {
      const details = next.host?.closest("details");
      root.dataset.open = String(Boolean(details?.open));
    }
    if (next.state === "scan" && next.host) {
      // Coordinates across the stage, -1 to 1, y up: the fossil's own frame.
      const r = next.host.getBoundingClientRect();
      const nx = ((x - r.left) / r.width) * 2 - 1;
      const ny = -(((y - r.top) / r.height) * 2 - 1);
      const fmt = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(2)}`;
      coords.textContent = `X ${fmt(nx)}  Y ${fmt(ny)}`;
    }
  };

  // Re-reads what is under the pointer; also used after scroll and clicks,
  // when the page moves under a still pointer.
  const update = () => {
    frame = 0;
    if (!seen) return;
    apply(resolve(document.elementFromPoint(x, y)));
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      x = event.clientX;
      y = event.clientY;
      if (!seen) {
        seen = true;
        gsap.set([dot, ring], { x, y });
      }
      dotX(x);
      dotY(y);
      ringX(x);
      ringY(y);
      schedule();
    },
    { passive: true },
  );

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("pointerdown", () => (root.dataset.pressed = "true"));
  window.addEventListener("pointerup", () => {
    root.dataset.pressed = "false";
    // A click may open a question or change the page under the pointer.
    requestAnimationFrame(schedule);
  });

  document.documentElement.addEventListener("pointerleave", () => {
    root.dataset.state = "hidden";
    current = { state: "hidden", label: "", host: null };
  });
  document.documentElement.addEventListener("pointerenter", schedule);

  // Magnetic buttons: they lean toward the pointer and spring back.
  document.querySelectorAll<HTMLElement>(".btn, [data-magnetic]").forEach((el) => {
    const toX = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const toY = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    el.addEventListener("pointermove", (event) => {
      const r = el.getBoundingClientRect();
      toX((event.clientX - (r.left + r.width / 2)) * 0.22);
      toY((event.clientY - (r.top + r.height / 2)) * 0.3);
    });
    el.addEventListener("pointerleave", () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" });
    });
  });
}
