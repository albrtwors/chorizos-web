export type ProductPlaceholderMedia = {
  type: "placeholder";
};

export type ProductImageMedia = {
  type: "image";
  src: string;
  alt?: string;
  fit?: "contain" | "cover";
  position?: string;
};

export type ProductModelMedia = {
  type: "model";
  src: string;
  alt?: string;
  autoRotate?: boolean;
  displayScale?: number;
  rotationY?: number;
  rotationSpeed?: number;
  fieldOfView?: number;
  cameraOrbit?: string;
  minCameraOrbit?: string;
  maxCameraOrbit?: string;
  cameraTarget?: string;
  exposure?: number;
  shadowIntensity?: number;
  environmentImage?: string;
};

export type ProductMedia =
  | ProductPlaceholderMedia
  | ProductImageMedia
  | ProductModelMedia;

export const placeholderMedia: ProductPlaceholderMedia = {
  type: "placeholder",
};

// Web build of the current hero model: welded + meshoptimizer-simplified at
// 0.1% error, then Draco-compressed (~600 KB instead of ~20 MB). Transforms and
// materials are unchanged, so the framing matches the original asset while the
// hero no longer waits on a 20 MB download and renders ~4× fewer vertices.
export const HERO_MODEL_SRC = "/models/Sausagesglb-web.glb";

// Temporary static pack render captured from the 3D model. Catalog cards use
// this image instead of five additional WebGL views, which keeps scrolling
// smooth on mobile (and avoids the shared-canvas tracking glitches).
export const CATALOG_IMAGE_SRC = "/images/chorizo-pack.webp";

export const exampleImageMedia: ProductImageMedia = {
  type: "image",
  src: CATALOG_IMAGE_SRC,
  alt: "Chorizo de pollo Tres Gustavos",
  fit: "contain",
  position: "center",
};

export const heroModelMedia: ProductModelMedia = {
  type: "model",
  src: HERO_MODEL_SRC,
  alt: "Chorizo de pollo Tres Gustavos",
  autoRotate: true,
  cameraOrbit: "0deg 75deg 100%",
  minCameraOrbit: "auto auto 70%",
  maxCameraOrbit: "auto auto 140%",
  cameraTarget: "auto auto auto",
  exposure: 1,
  shadowIntensity: 0.6,
  environmentImage: "neutral",
  displayScale: 2.75,
  fieldOfView: 42,
  rotationSpeed: 0.2,
};

function catalogPack(alt: string): ProductImageMedia {
  return { ...exampleImageMedia, alt };
}

export const productMedia: {
  hero: ProductMedia;
  feature: ProductMedia;
  cards: Record<string, ProductMedia>;
} = {
  hero: heroModelMedia,
  feature: catalogPack("Chorizo de Pollo Tres Gustavos"),
  cards: {
    "02": catalogPack("Pollo & Pimentón Tres Gustavos"),
    "03": catalogPack("Ahumado Artesanal Tres Gustavos"),
    "04": catalogPack("Picante de la Casa Tres Gustavos"),
    "05": catalogPack("Trío Parrillero Tres Gustavos"),
  },
};
