import { getLenis, gsap, reducedMotion, ScrollTrigger } from "./motion";

export function initHeader() {
  const header = document.getElementById("site-header");
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!header || !(toggle instanceof HTMLButtonElement) || !menu) return;

  const label = toggle.querySelector(".sr-only");
  const links = Array.from(menu.querySelectorAll<HTMLElement>(".mobile-link"));
  const symbol = menu.querySelector(".mobile-symbol");
  let open = false;

  // Solid header once the page moves; tucks away while reading downwards.
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate(self) {
      const y = self.scroll();
      header.dataset.state = y > 24 ? "scrolled" : "top";
      header.dataset.hidden = String(!open && y > 520 && self.direction === 1);
    },
  });

  const closedClip = "polygon(0 0, 100% 0, 100% 0, 0 0)";
  const openClip = "polygon(0 0, 100% 0, 100% 100%, 0 100%)";

  const setOpen = (next: boolean) => {
    open = next;
    toggle.setAttribute("aria-expanded", String(next));
    if (label) label.textContent = next ? "Close menu" : "Open menu";

    if (next) {
      header.dataset.hidden = "false";
      menu.classList.replace("hidden", "flex");
      getLenis()?.stop();
      document.documentElement.style.overflow = "hidden";
      if (!reducedMotion.matches) {
        gsap.fromTo(
          menu,
          { clipPath: closedClip },
          { clipPath: openClip, duration: 0.7, ease: "expo.out" },
        );
        gsap.fromTo(
          links,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.8,
            ease: "expo.out",
            stagger: 0.05,
            delay: 0.12,
          },
        );
        gsap.fromTo(
          symbol,
          { autoAlpha: 0, x: 40 },
          { autoAlpha: 1, x: 0, duration: 1, ease: "expo.out", delay: 0.25 },
        );
      }
      links[0]?.focus({ preventScroll: true });
      return;
    }

    getLenis()?.start();
    document.documentElement.style.overflow = "";
    const hide = () => menu.classList.replace("flex", "hidden");
    if (reducedMotion.matches) hide();
    else
      gsap.to(menu, {
        clipPath: closedClip,
        duration: 0.45,
        ease: "power3.in",
        onComplete: hide,
      });
  };

  toggle.addEventListener("click", () => setOpen(!open));
  links.forEach((link) => link.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      toggle.focus();
    }
  });

  window
    .matchMedia("(min-width: 1024px)")
    .addEventListener("change", (event) => {
      if (event.matches && open) setOpen(false);
    });
}
