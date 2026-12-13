"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import HeroModelViewer from "./HeroModelViewer";
import type { ProductMedia, ProductModelMedia } from "./product-media";
import styles from "./ProductViewer.module.css";

type Tone = "cream" | "gold" | "ember" | "noir";
type Variant = "hero" | "card" | "showcase";

type ProductViewerProps = {
  variant?: Variant;
  tone?: Tone;
  className?: string;
  name?: string;
  weight?: string;
  kicker?: string;
  subline?: string;
  media?: ProductMedia;
  pointerReactive?: boolean;
  fill?: boolean;
};

export default function ProductViewer({
  variant = "card",
  tone = "cream",
  className,
  name = "Embutidos Tres Gustavos",
  weight = "500 g",
  kicker = "Línea premium",
  subline = "Parrilla · Artesanal",
  media,
  pointerReactive = false,
  fill = false,
}: ProductViewerProps) {
  const [mediaFailed, setMediaFailed] = useState(false);

  useEffect(() => {
    setMediaFailed(false);
  }, [media]);

  const showPlaceholder = !media || media.type === "placeholder" || mediaFailed;
  const placeholderStyle = {
    "--rx": "-7deg",
    "--ry": "-18deg",
  } as CSSProperties;
  const imageStyle = {
    "--rx": "-2deg",
    "--ry": "-6deg",
    "--rz": "-1.5deg",
  } as CSSProperties;

  const renderPlaceholder = (): ReactNode => (
    <div className={styles.package} style={placeholderStyle}>
      <div className={styles.back} aria-hidden="true" />

      <div className={styles.face}>
        <span className={styles.crimpTop} aria-hidden="true" />

        <div className={styles.topRow}>
          <span className={styles.monogram}>TG</span>
          <span className={styles.brandName}>TRES GUSTAVOS</span>
        </div>

        <div className={styles.copy}>
          <span className={styles.kicker}>{kicker}</span>
          <strong className={styles.name}>{name}</strong>
          <span className={styles.rule} aria-hidden="true" />
          <span className={styles.subline}>{subline}</span>
        </div>

        <div className={styles.badge} aria-hidden="true">
          <span className={styles.badgeBig}>100%</span>
          <span className={styles.badgeSmall}>REAL</span>
        </div>

        <div className={styles.bottomRow}>
          <span className={styles.origin}>HECHO EN MARACAY</span>
          <span className={styles.weight}>{weight}</span>
        </div>

        <span className={styles.crimpBottom} aria-hidden="true" />
        <span className={styles.gloss} aria-hidden="true" />
        <span className={styles.shade} aria-hidden="true" />
      </div>
    </div>
  );

  const renderMedia = () => {
    if (showPlaceholder) {
      return renderPlaceholder();
    }

    if (media.type === "image") {
      return (
        <div
          className={styles.imageFrame}
          style={
            {
              ...imageStyle,
              "--media-fit": media.fit ?? "contain",
              "--media-position": media.position ?? "center",
            } as CSSProperties
          }
        >
          <img
            src={media.src}
            alt={media.alt ?? name}
            className={styles.image}
            width={326}
            height={398}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setMediaFailed(true)}
          />
        </div>
      );
    }

    if (variant === "hero") {
      return (
        <HeroModelViewer
          media={media as ProductModelMedia}
          className={styles.mediaLayer}
          pointerReactive={pointerReactive}
          onError={() => setMediaFailed(true)}
        />
      );
    }

    // Catalog cards are intentionally image-only for now. If a model is
    // supplied by mistake, fall back to the branded static pack instead of
    // mounting another WebGL view.
    return renderPlaceholder();
  };

  return (
    <div
      className={`${styles.scene} ${styles[variant]} ${styles[tone]} ${
        fill ? styles.fill : ""
      } ${className ?? ""}`}
      aria-hidden="true"
    >
      <span className={styles.halo} aria-hidden="true" />
      {renderMedia()}
    </div>
  );
}
