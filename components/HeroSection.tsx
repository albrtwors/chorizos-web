"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProductViewer from "./ProductViewer";
import { productMedia } from "./product-media";
import {
  heroMotion,
  resetHeroMotion,
  resetHeroPointer,
  setHeroPointer,
} from "./hero-motion";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordTopRef = useRef<HTMLSpanElement>(null);
  const wordBottomRef = useRef<HTMLSpanElement>(null);
  const wordTopInnerRef = useRef<HTMLSpanElement>(null);
  const wordBottomInnerRef = useRef<HTMLSpanElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const productIntroRef = useRef<HTMLDivElement>(null);
  const productParallaxRef = useRef<HTMLDivElement>(null);
  const productFrameRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const rectRef = { current: null as DOMRect | null };
    const refreshRect = () => {
      rectRef.current = section.getBoundingClientRect();
    };
    refreshRect();
    window.addEventListener("resize", refreshRect);
    section.addEventListener("scroll", refreshRect, { passive: true });

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const rect = rectRef.current;
      if (!rect || !rect.width || !rect.height) return;

      setHeroPointer(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1
      );
    };

    const handlePointerLeave = () => resetHeroPointer();

    section.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    section.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      window.removeEventListener("resize", refreshRect);
      section.removeEventListener("scroll", refreshRect);
      resetHeroPointer();
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion && productFrameRef.current) {
      gsap.set(productFrameRef.current, { scale: 1, x: 0, y: 0, rotate: 0 });
    }

    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    if (!section) return;

    const scrollTracker = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => {
        heroMotion.scrollProgress = self.progress;
      },
      onLeave: () => {
        heroMotion.scrollProgress = 1;
      },
      onLeaveBack: () => {
        heroMotion.scrollProgress = 0;
      },
    });

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const footerItems = footerRef.current
          ? Array.from(footerRef.current.children)
          : [];

        const frame = productFrameRef.current;
        if (frame) {
          gsap.set(frame, { scale: 1, x: 0, y: 0, rotate: 0 });
        }
        if (productIntroRef.current) {
          gsap.set(productIntroRef.current, { rotate: 0 });
        }
        if (productParallaxRef.current) {
          gsap.set(productParallaxRef.current, { rotate: 0 });
        }

        const intro = gsap.timeline({
          defaults: { ease: "power4.out" },
          delay: 0.15,
        });

        intro
          .from(
            [wordTopInnerRef.current, wordBottomInnerRef.current],
            {
              yPercent: 118,
              duration: 1.5,
              stagger: 0.12,
            },
            0
          )
          .from(
            productIntroRef.current,
            {
              y: 70,
              rotate: 0,
              opacity: 0,
              duration: 1.6,
            },
            0.32
          )
          .from(
            footerItems,
            {
              y: 26,
              opacity: 0,
              duration: 1,
              stagger: 0.1,
            },
            0.68
          );

        const scrollSettings = {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        };

        gsap.to(wordTopRef.current, {
          xPercent: -14,
          ease: "none",
          scrollTrigger: scrollSettings,
        });

        gsap.to(wordBottomRef.current, {
          xPercent: 12,
          ease: "none",
          scrollTrigger: scrollSettings,
        });

        gsap.to(watermarkRef.current, {
          yPercent: -16,
          xPercent: 5,
          ease: "none",
          scrollTrigger: scrollSettings,
        });

        gsap.to(productParallaxRef.current, {
          yPercent: 18,
          rotate: 0,
          ease: "none",
          scrollTrigger: scrollSettings,
        });

        gsap.to(productIntroRef.current, {
          rotate: 0,
          yPercent: -8,
          ease: "none",
          scrollTrigger: {
            ...scrollSettings,
            end: "bottom 20%",
          },
        });
      });

      return () => ctx.revert();
    });

    return () => {
      scrollTracker.kill();
      mm.revert();
      resetHeroMotion();
    };
  }, []);

  return (
    <section ref={sectionRef} id="inicio" className={styles.hero}>
      <div className={styles.glowGold} aria-hidden="true" />
      <div className={styles.glowEmber} aria-hidden="true" />
      <div className={styles.productAura} aria-hidden="true" />

      <div ref={watermarkRef} className={styles.watermark} aria-hidden="true">
        <div className={styles.watermarkTrack}>
          {[0, 1].map((copy) => (
            <div key={copy} className={styles.watermarkGroup}>
              <span>CHORIZO DE POLLO</span>
              <span>CHORIZO DE POLLO</span>
              <span>CHORIZO DE POLLO</span>
            </div>
          ))}
        </div>
      </div>

      <h1
        className={styles.words}
        aria-label="Tres Gustavos, chorizo de pollo de parrilla"
      >
        <span ref={wordTopRef} className={styles.wordTop} aria-hidden="true">
          <span className={styles.wordClip}>
            <span ref={wordTopInnerRef} className={styles.wordInner}>
              TRES
            </span>
          </span>
        </span>
        <span
          ref={wordBottomRef}
          className={styles.wordBottom}
          aria-hidden="true"
        >
          <span className={styles.wordClip}>
            <span ref={wordBottomInnerRef} className={styles.wordInner}>
              GUSTAVOS
            </span>
          </span>
        </span>
      </h1>

      <div className={styles.productStage}>
        <div ref={productIntroRef} className={styles.productIntro}>
          <div className={styles.productFloat}>
            <div ref={productParallaxRef} className={styles.productParallax}>
              <div ref={productFrameRef} className={styles.productFrame}>
                <div className={styles.productSlot}>
                  <ProductViewer
                    variant="hero"
                    tone="cream"
                    media={productMedia.hero}
                    pointerReactive
                    fill
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div ref={footerRef} className={styles.footer}>
        <p className={styles.slogan}>
          Descubre el sabor único que nace entre brasas, especias y paciencia.
        </p>

        <div className={styles.scrollCue} aria-hidden="true">
          <span className={styles.scrollLine} />
          <span>SCROLL</span>
          <span className={styles.scrollArrow}>↓</span>
        </div>

        <div className={styles.distribution}>
          <span>Distribución oficial</span>
          <strong>Sannas Pollos — Maracay</strong>
        </div>
      </div>
    </section>
  );
}