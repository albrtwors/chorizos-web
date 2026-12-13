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

// Web build of the original hero model. Kept here for compatibility; the hero
// resolves its own asset through hero-quality.ts.
export const HERO_MODEL_SRC = "/models/Sausagesglb-web.glb";

// Fallback pack render for the static (no-WebGL) hero tier.
export const CATALOG_IMAGE_SRC = "/images/chorizo-pack.webp";

const PRODUCT_IMAGE_BASE = "/images/products";

function catalogImage(slug: string, alt: string): ProductImageMedia {
  return {
    type: "image",
    src: `${PRODUCT_IMAGE_BASE}/${slug}.webp`,
    alt,
    fit: "cover",
    position: "center",
  };
}

export const heroModelMedia: ProductModelMedia = {
  type: "model",
  src: HERO_MODEL_SRC,
  alt: "Embutidos Tres Gustavos",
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

export const productMedia: {
  hero: ProductMedia;
  feature: ProductMedia;
  cards: Record<string, ProductMedia>;
} = {
  hero: heroModelMedia,
  feature: catalogImage(
    "cho-pollo-ahumado",
    "Cho-Pollo Ahumado Tres Gustavos"
  ),
  cards: {
    "02": catalogImage("cho-pollo-ajo", "Cho-Pollo al Ajo Tres Gustavos"),
    "03": catalogImage(
      "cho-pollo-jalapeno",
      "Cho-Pollo Jalapeño Tres Gustavos"
    ),
    "04": catalogImage(
      "cho-pollo-queso",
      "Cho-Pollo con Queso Tres Gustavos"
    ),
    "05": catalogImage(
      "tocineta-ahumada-mini",
      "Tocineta Ahumada Mini Tres Gustavos"
    ),
    "06": catalogImage(
      "recorte-cerdo-ahumado",
      "Recorte de Cerdo Ahumado Tres Gustavos"
    ),
  },
};
