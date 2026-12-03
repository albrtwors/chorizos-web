"use client";

import { Canvas } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useCallback, useEffect, useRef, useState } from "react";
import { ModelFallback, ModelScene } from "./ModelViewer";
import OrbitalField from "./OrbitalField";
import { HERO_MODEL_SRC, type ProductModelMedia } from "./product-media";
import styles from "./HeroModelViewer.module.css";

// Kick off the download/parse as soon as this chunk is evaluated, before the
// canvas mounts. The loader below covers the remaining network/decode time.
if (typeof window !== "undefined") {
  useGLTF.preload(HERO_MODEL_SRC, true);
}

type HeroModelViewerProps = {
  media: ProductModelMedia;
  className?: string;
  pointerReactive?: boolean;
  onError?: () => void;
};

export default function HeroModelViewer({
  media,
  className,
  pointerReactive = false,
  onError,
}: HeroModelViewerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [modelReady, setModelReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px" }
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback(() => setModelReady(true), []);

  const handleError = useCallback(() => {
    setModelReady(true);
    onError?.();
  }, [onError]);

  return (
    <div ref={stageRef} className={className}>
      <div
        className={`${styles.canvasLayer} ${
          modelReady ? styles.canvasReady : ""
        }`}
        aria-hidden="true"
      >
        <Canvas
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "never"}
          camera={{
            fov: media.fieldOfView ?? 42,
            position: [0, 0.25, 7.6],
            near: 0.1,
            far: 100,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          style={{
            background: "transparent",
            pointerEvents: "none",
            touchAction: "pan-y",
          }}
        >
          <ModelFallback onError={handleError}>
            <ModelScene
              media={media}
              autoRotate={Boolean(media.autoRotate)}
              pointerReactive={pointerReactive}
              scrollReactive
              onReady={handleReady}
            />
            <OrbitalField />
          </ModelFallback>
        </Canvas>
      </div>

      <div
        className={`${styles.loader} ${
          modelReady ? styles.loaderHidden : ""
        }`}
        aria-hidden="true"
      >
        <span className={styles.loaderHalo} />
        <span className={styles.loaderRing} />
        <span className={styles.loaderEmber} />
      </div>
    </div>
  );
}
