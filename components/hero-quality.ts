/**
 * Hero rendering tier. Low-resource devices skip the expensive parts of the
 * WebGL scene (high DPR, MSAA, transmission material, environment map and the
 * full particle field) instead of trying to render everything at 60fps.
 */
export type HeroQuality = "full" | "lite" | "static";

export const FULL_HERO_MODEL_SRC = "/models/Sausagesglb-web.glb";
export const LITE_HERO_MODEL_SRC = "/models/Sausagesglb-draco.glb";

export function detectHeroQuality(): HeroQuality {
  if (typeof window === "undefined") return "full";

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.matchMedia("(max-width: 767px)").matches;

  if (reduced || cores <= 2 || memory <= 1) return "static";
  if (coarse || small || cores <= 4 || memory <= 4) return "lite";
  return "full";
}
