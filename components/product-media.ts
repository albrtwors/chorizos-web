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

export const exampleImageMedia: ProductImageMedia = {
  type: "image",
  src: "/images/tu-imagen.webp",
  alt: "Chorizo de pollo Tres Gustavos",
  fit: "contain",
  position: "center",
};

// Catalog packaging stays front-facing (~15°) and only moves on scroll/hover,
// so every card shows the chorizos inside the vacuum pack.
const CARD_FACING_ANGLE = 0.26;

export const exampleModelMedia: ProductModelMedia = {
  type: "model",
  src: HERO_MODEL_SRC,
  alt: "Chorizo de pollo Tres Gustavos",
  autoRotate: false,
  cameraOrbit: "0deg 75deg 105%",
  minCameraOrbit: "auto auto 70%",
  maxCameraOrbit: "auto auto 140%",
  cameraTarget: "auto auto auto",
  exposure: 1,
  shadowIntensity: 0.6,
  environmentImage: "neutral",
  displayScale: 3.6,
  rotationSpeed: 0.16,
};

export const heroModelMedia: ProductModelMedia = {
  ...exampleModelMedia,
  autoRotate: true,
  cameraOrbit: "0deg 75deg 100%",
  fieldOfView: 42,
  displayScale: 2.75,
  rotationSpeed: 0.2,
};

export const productMedia: {
  hero: ProductMedia;
  feature: ProductMedia;
  cards: Record<string, ProductMedia>;
} = {
  hero: heroModelMedia,
  feature: {
    ...exampleModelMedia,
    displayScale: 3,
    fieldOfView: 42,
    rotationY: CARD_FACING_ANGLE,
    rotationSpeed: 0.14,
  },
  cards: {
    "02": {
      ...exampleModelMedia,
      displayScale: 3,
      fieldOfView: 42,
      rotationY: CARD_FACING_ANGLE - 0.03,
      rotationSpeed: 0.12,
    },
    "03": {
      ...exampleModelMedia,
      displayScale: 3,
      fieldOfView: 42,
      rotationY: CARD_FACING_ANGLE + 0.05,
      rotationSpeed: 0.12,
    },
    "04": {
      ...exampleModelMedia,
      displayScale: 3,
      fieldOfView: 42,
      rotationY: CARD_FACING_ANGLE - 0.04,
      rotationSpeed: 0.12,
    },
    "05": {
      ...exampleModelMedia,
      displayScale: 3,
      fieldOfView: 42,
      rotationY: CARD_FACING_ANGLE + 0.07,
      rotationSpeed: 0.12,
    },
  },
};
