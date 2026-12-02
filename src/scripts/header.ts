import { introShown } from "./intro";
import { getLenis, gsap, introReady, reducedMotion, ScrollTrigger } from "./motion";

/** Hover opens after a short intent delay and closes with some slack. */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 220;

function initServicesPanel(header: HTMLElement) {
  const toggle = header.querySelector<HTMLButtonElement>("[data-panel-toggle]");
  const panel = header.querySelector<HTMLElement>("#services-panel");
  if (!toggle || !panel) return { isOpen: () => false };

  const links = Array.from(panel.querySelectorAll<HTMLAnchorElement>("[data-preview]"));
  const images = Array.from(panel.querySelectorAll<HTMLElement>("[data-preview-img]"));
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  let open = false;
  let timer = 0;

  let loaded = false;
  const loadPreviews = () => {
    if (loaded) return;
    loaded = true;
    images.forEach((img) => {
      if (img.dataset.srcset) img.setAttribute("srcset", img.dataset.srcset);
      if (img.dataset.src) img.setAttribute("src", img.dataset.src);
    });
  };

  const setOpen = (next: boolean) => {
    window.clearTimeout(timer);
    if (next === open) return;
    if (next) loadPreviews();
    open = next;
    panel.dataset.open = String(next);
    toggle.setAttribute("aria-expanded", String(next));
    if (next) header.dataset.hidden = "false";
  };

  const preview = (id: string) =>
    images.forEach((img) => img.classList.toggle("is-active", img.dataset.previewImg === id));

  toggle.addEventListener("click", () => setOpen(!open));
  toggle.addEventListener("pointerenter", loadPreviews, { once: true });
  toggle.addEventListener("focus", loadPreviews, { once: true });

  const hoverZone = [toggle, panel];
  hoverZone.forEach((el) => {
    el.addEventListener("pointerenter", () => {
      if (!canHover.matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOpen(true), OPEN_DELAY);
    });
    el.addEventListener("pointerleave", () => {
      if (!canHover.matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
    });
  });

  links.forEach((link) => {
    const id = link.dataset.preview ?? "";
    link.addEventListener("pointerenter", () => preview(id));
    link.addEventListener("focus", () => preview(id));
  });

  panel.querySelectorAll("[data-panel-close], a").forEach((el) =>
    el.addEventListener("click", () => setOpen(false)),
  );

  // Leaving the panel with Tab closes it.
  header.addEventListener("focusout", (event) => {
    const next = event.relatedTarget as Node | null;
    if (open && next && !panel.contains(next) && next !== toggle) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (open && !header.contains(event.target as Node)) setOpen(false);
  });

  return { isOpen: () => open };
}

/** Highlights the nav item whose home section is on screen. */
function initScrollSpy(header: HTMLElement) {
  header.querySelectorAll<HTMLElement>("[data-spy]").forEach((item) => {
    const section = document.getElementById(item.dataset.spy ?? "");
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: "top 45%",
      end: "bottom 45%",
      onToggle: (self) => (item.dataset.active = String(self.isActive)),
    });
  });
}

function initMobileMenu(header: HTMLElement) {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!(toggle instanceof HTMLButtonElement) || !menu) return { isOpen: () => false };

  const label = toggle.querySelector(".sr-only");
  const items = Array.from(menu.querySelectorAll<HTMLElement>(".mobile-link"));
  const foot = menu.querySelector(".mobile-foot");
  let open = false;

  const closedClip = "polygon(0 0, 100% 0, 100% 0, 0 0)";
  const openClip = "polygon(0 0, 100% 0, 100% 100%, 0 100%)";

  const setOpen = (next: boolean) => {
    open = next;
    toggle.setAttribute("aria-expanded", String(next));
    if (label) label.textContent = (next ? toggle.dataset.labelClose : toggle.dataset.labelOpen) ?? "";

    if (next) {
      header.dataset.hidden = "false";
      menu.classList.replace("hidden", "flex");
      getLenis()?.stop();
      document.documentElement.style.overflow = "hidden";
      if (!reducedMotion.matches) {
        gsap.fromTo(menu, { clipPath: closedClip }, { clipPath: openClip, duration: 0.7, ease: "expo.out" });
        gsap.fromTo(
          items,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: 0.12 },
        );
        gsap.fromTo(foot, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", delay: 0.35 });
      }
      items[0]?.focus({ preventScroll: true });
      return;
    }

    getLenis()?.start();
    document.documentElement.style.overflow = "";
    const hide = () => menu.classList.replace("flex", "hidden");
    if (reducedMotion.matches) hide();
    else gsap.to(menu, { clipPath: closedClip, duration: 0.45, ease: "power3.in", onComplete: hide });
  };

  toggle.addEventListener("click", () => setOpen(!open));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
    if (event.matches && open) setOpen(false);
  });

  return { isOpen: () => open };
}

export function initHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  // After the intro screen, the header is the first thing to arrive.
  if (introShown && !reducedMotion.matches) {
    gsap.set(header, { yPercent: -120 });
    introReady.then(() =>
      gsap.to(header, { yPercent: 0, duration: 1, ease: "expo.out", clearProps: "transform" }),
    );
  }

  const panel = initServicesPanel(header);
  const mobile = initMobileMenu(header);
  initScrollSpy(header);

  // Floating bar once the page moves; tucks away while reading downwards.
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate(self) {
      const y = self.scroll();
      header.dataset.state = y > 24 ? "scrolled" : "top";
      const busy = panel.isOpen() || mobile.isOpen();
      header.dataset.hidden = String(!busy && y > 520 && self.direction === 1);
    },
  });
}
