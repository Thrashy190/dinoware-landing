import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { introReady, runIntro } from "./intro";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText, introReady };

export const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Inertial scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
function initSmoothScroll() {
  if (reducedMotion.matches) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToElement(el: HTMLElement) {
  if (lenis) {
    lenis.scrollTo(el, { duration: 1.4 });
  } else {
    el.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
  }
}

/** Same-page hash links scroll through Lenis and move focus to the target. */
function initAnchors() {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = (event.target as Element | null)?.closest?.("a[href*='#']");
    if (!(link instanceof HTMLAnchorElement)) return;

    const url = new URL(link.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(
      decodeURIComponent(url.hash.slice(1)),
    );
    if (!target) return;

    event.preventDefault();
    scrollToElement(target);
    history.pushState(null, "", url.hash);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  // Arriving from another page with a hash: pinned sections change the
  // layout after the browser's native jump, so land on the target again.
  if (location.hash) {
    window.addEventListener("load", () => {
      const target = document.getElementById(
        decodeURIComponent(location.hash.slice(1)),
      );
      if (!target) return;
      ScrollTrigger.refresh();
      const top = target.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(top, { immediate: true });
      else window.scrollTo(0, top);
    });
  }
}

/**
 * Entrances:
 * - [data-split]: headline lines rise out of a mask, so the reading order
 *   of a heading is the order it appears in.
 * - [data-reveal]: supporting content fades up in batches as it enters.
 * - [data-reveal-delay]: optional delay in seconds for the first viewport.
 */
function initReveals() {
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const split = (el: HTMLElement) => {
      const delay = Number(el.dataset.revealDelay ?? 0);
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        // Headings get an aria-label with the whole text; paragraphs can't
        // carry one, and their split lines read fine in order as they are.
        aria: /^H[1-6]$/.test(el.tagName) ? "auto" : "none",
        onSplit(self) {
          el.classList.add("is-split");
          gsap.set(el, { visibility: "visible" });
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.15,
            delay,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
    };

    // Splitting measures every line, so each heading is split only as it
    // nears the viewport instead of all at once when the page starts.
    const near = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          near.unobserve(entry.target);
          split(entry.target as HTMLElement);
        }),
      { rootMargin: "0px 0px 35% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => near.observe(el));

    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          delay: (_index: number, target: HTMLElement) =>
            Number(target.dataset.revealDelay ?? 0),
        });
      },
    });

    return () => near.disconnect();
  });
}

export function initMotion() {
  initSmoothScroll();
  initAnchors();
  document.documentElement.classList.add("motion-ready");

  // Entrances wait for the intro screen, which also holds the scroll.
  if (document.documentElement.classList.contains("is-loading")) lenis?.stop();
  runIntro();
  introReady.then(() => {
    lenis?.start();
    initReveals();
  });

  // Fonts change line breaks and section heights; re-measure once loaded.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
