"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useCallback, useEffect, useRef, useState } from "react";
import { ModelFallback, ModelScene } from "./ModelViewer";
import OrbitalField from "./OrbitalField";
import {
  detectHeroQuality,
  FULL_HERO_MODEL_SRC,
  LITE_HERO_MODEL_SRC,
  type HeroQuality,
} from "./hero-quality";
import type { ProductModelMedia } from "./product-media";
import styles from "./HeroModelViewer.module.css";

// Low-end devices start on the cheaper tier; capable devices upgrade on mount.
const DEFAULT_QUALITY: HeroQuality = "lite";

function modelSrcFor(quality: HeroQuality) {
  return quality === "full" ? FULL_HERO_MODEL_SRC : LITE_HERO_MODEL_SRC;
}

function initialQuality(): HeroQuality {
  if (typeof window === "undefined") return DEFAULT_QUALITY;
  return detectHeroQuality();
}

function FrameLimiter({
  fps = 30,
  active,
}: {
  fps?: number;
  active: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = 0;
    const interval = 1000 / fps;
    const tick = (now: number) => {
      if (!last || now - last >= interval) {
        last = now;
        invalidate();
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active, fps, invalidate]);
  return null;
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
  // Resolve the tier before the first paint so low-end devices never mount
  // the heavy model and full devices never pay a lite->full swap.
  const stageRef = useRef<HTMLDivElement>(null);
  const [quality, setQuality] = useState<HeroQuality>(initialQuality);
  const [inView, setInView] = useState(true);
  const [modelReady, setModelReady] = useState(false);

  useEffect(() => {
    const next = detectHeroQuality();
    setQuality(next);
    if (next === "static") {
      setModelReady(true);
      return;
    }
    // Preload only the model of the tier that will be rendered.
    useGLTF.preload(modelSrcFor(next), true);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: quality === "full" ? "160px" : "80px" }
    );

    observer.observe(stage);
    return () => observer.disconnect();
  }, [quality]);

  const handleReady = useCallback(() => setModelReady(true), []);

  const handleError = useCallback(() => {
    setModelReady(true);
    onError?.();
  }, [onError]);

  const modelSrc = modelSrcFor(quality);
  const activeMedia: ProductModelMedia = {
    ...media,
    src: modelSrc,
  };

  const showCanvas = quality !== "static";
  const lite = quality !== "full";

  return (
    <div ref={stageRef} className={className}>
      {showCanvas ? (
        <div
          className={`${styles.canvasLayer} ${
            modelReady ? styles.canvasReady : ""
          }`}
          aria-hidden="true"
        >
          <Canvas
            dpr={lite ? [1, 1] : [1, 1.25]}
            frameloop={inView ? (lite ? "demand" : "always") : "never"}
            performance={{ min: 0.5 }}
            camera={{
              fov: media.fieldOfView ?? 42,
              position: [0, 0.25, 7.6],
              near: 0.1,
              far: 100,
            }}
            gl={{
              antialias: !lite,
              alpha: true,
              powerPreference: lite ? "low-power" : "high-performance",
              stencil: false,
              depth: true,
            }}
            style={{
              background: "transparent",
              pointerEvents: "none",
              touchAction: "pan-y",
            }}
          >
            <FrameLimiter fps={30} active={lite && inView} />
            <ModelFallback onError={handleError}>
              <ModelScene
                media={activeMedia}
                autoRotate={Boolean(media.autoRotate) && !lite}
                pointerReactive={pointerReactive && !lite}
                scrollReactive
                quality={quality}
                onReady={handleReady}
              />
              {/* Flying particles only run on the full tier; mobile and
                  low-resource devices skip them to cut per-frame cost. */}
              {quality === "full" && <OrbitalField />}
            </ModelFallback>
          </Canvas>
        </div>
      ) : (
        <div className={styles.staticFrame} aria-hidden="true">
          {/* Static fallback for reduced-motion / very low-end devices. */}
          <img
            src="/images/chorizo-pack.webp"
            alt=""
            className={styles.staticImage}
            width={326}
            height={398}
            loading="eager"
            decoding="async"
            draggable={false}
          />
        </div>
      )}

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
