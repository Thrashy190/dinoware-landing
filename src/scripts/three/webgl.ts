/** Kept free of Three.js imports so pages can check support before loading it. */

type Tier = "none" | "software" | "hardware";
let tier: Tier | undefined;

/**
 * What kind of WebGL this browser has. "software" means the GPU is emulated
 * on the CPU (SwiftShader, llvmpipe…): blocklisted drivers, some virtual
 * machines, and the headless browsers behind Lighthouse and PageSpeed. There
 * every animated frame costs tens of milliseconds of main thread, so scenes
 * draw a single still frame instead of running a render loop.
 */
export function webglTier(): Tier {
  if (tier) return tier;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return (tier = "none");
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    tier = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer) ? "software" : "hardware";
  } catch {
    tier = "none";
  }
  return tier;
}

export function supportsWebGL(): boolean {
  return webglTier() !== "none";
}

/** Scenes animate only with a real GPU and without reduced motion. */
export function canAnimateWebGL(): boolean {
  return webglTier() === "hardware" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
