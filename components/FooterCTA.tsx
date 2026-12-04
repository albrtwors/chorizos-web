"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCart } from "./cart-context";
import styles from "./FooterCTA.module.css";
import { buildGeneralWhatsAppUrl } from "./product-data";

const VIDEO_SRC = {
  desktop: "/videos/fire_background-720.mp4",
  mobile: "/videos/fire_background-540.mp4",
} as const;
const EMAIL = "hola@tresgustavos.com";

const contact = {
  whatsapp: buildGeneralWhatsAppUrl(),
  phone: "+58 424 000 0000",
  instagram: "https://instagram.com/tresgustavos",
  email: EMAIL,
};

const quickLinks = [
  { label: "Inicio 3D", href: "#inicio" },
  { label: "Los 4 Pilares", href: "#atributos" },
  { label: "Catálogo", href: "#catalogo" },
];

export default function FooterCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const emberWashRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoLayerRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const { count, openCart } = useCart();
  const [ctaVisible, setCtaVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [videoSrc, setVideoSrc] = useState<string>();
  const [videoReady, setVideoReady] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  // The fire video is heavy, so it only starts downloading when the closing
  // section is about to enter the viewport.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          const small =
            window.matchMedia("(pointer: coarse)").matches ||
            window.innerWidth < 768;
          setVideoSrc(
            small ? VIDEO_SRC.mobile : VIDEO_SRC.desktop
          );
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    const stage = stageRef.current;
    const emberWash = emberWashRef.current;
    const video = videoRef.current;
    const videoLayer = videoLayerRef.current;
    const veil = veilRef.current;
    const content = contentRef.current;
    const eyebrow = eyebrowRef.current;
    const lead = leadRef.current;
    const actions = actionsRef.current;

    if (
      !section ||
      !stage ||
      !emberWash ||
      !video ||
      !videoLayer ||
      !veil ||
      !content ||
      !eyebrow ||
      !lead ||
      !actions
    ) {
      return;
    }

    const reduceMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    const lines = gsap.utils.toArray<HTMLElement>(
      "[data-cta-line]",
      content
    );

    let rafId = 0;
    let disposed = false;
    let inView = false;
    let fallbackMode = coarsePointerQuery.matches;
    let targetProgress = 0;
    let scrollEnergy = 0;
    let lastTime = performance.now();
    let lastSeekTime = 0;
    let fallbackTimer = 0;

    const setFloatHidden = (hidden: boolean) => {
      document.documentElement.dataset.closingCta = hidden ? "true" : "false";
    };

    const setActionsVisible = (visible: boolean) => {
      setCtaVisible((current) => (current === visible ? current : visible));
    };

    const metadataReady = () =>
      Number.isFinite(video.duration) &&
      video.duration > 0 &&
      video.readyState >= 1;

    const startFallback = () => {
      fallbackMode = true;
      video.loop = true;
      video.autoplay = true;
    };

    // Touch devices decode video scrubbing poorly, so they get the smooth
    // continuous loop with scroll-reactive playbackRate from the start.
    if (fallbackMode) {
      video.loop = true;
    }

    const armFallbackTimer = () => {
      if (fallbackTimer) return;
      fallbackTimer = window.setTimeout(() => {
        fallbackTimer = 0;
        if (!metadataReady()) {
          startFallback();
        }
      }, 8000);
    };

    const handleVideoError = () => {
      setVideoReady(false);
      startFallback();
    };

    video.addEventListener("error", handleVideoError);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (!inView) {
          video.pause();
          if (fallbackTimer) {
            window.clearTimeout(fallbackTimer);
            fallbackTimer = 0;
          }
        } else if (!metadataReady()) {
          armFallbackTimer();
        }
      },
      { threshold: 0.01 }
    );

    visibilityObserver.observe(section);

    // Smoothly follows the scroll target around the 13s clip instead of
    // hard-seeking on every scroll event (which stutters on some browsers).
    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      scrollEnergy *= 0.94;

      if (
        inView &&
        !reduceMotionQuery.matches &&
        video.readyState >= 2 &&
        metadataReady()
      ) {
        if (fallbackMode) {
          if (!video.loop) {
            video.loop = true;
          }
          if (video.paused) {
            video.play().catch(() => {});
          }
          const desiredRate = 0.75 + scrollEnergy * 1.55;
          video.playbackRate +=
            (desiredRate - video.playbackRate) * Math.min(1, dt * 6);
        } else {
          if (!video.paused) {
            video.pause();
          }

          const mapped = gsap.utils.clamp(
            0,
            1,
            (targetProgress - 0.12) / (0.9 - 0.12)
          );
          const targetTime = mapped * Math.max(video.duration - 0.05, 0);
          const diff = targetTime - video.currentTime;
          const nextTime =
            video.currentTime + diff * Math.min(1, dt * 6);

          // Throttle seeks: decoding 1080p frames on every rAF is what causes
          // lag. Seek only when the drift is visible and the decoder is idle.
          const seekInterval = 1000 / 30;
          if (
            Math.abs(diff) > 0.045 &&
            (!video.seeking || Math.abs(diff) > 0.35) &&
            now - lastSeekTime > seekInterval
          ) {
            try {
              const fastSeek = (
                video as HTMLVideoElement & {
                  fastSeek?: (time: number) => void;
                }
              ).fastSeek;
              if (typeof fastSeek === "function") {
                fastSeek.call(video, nextTime);
              } else {
                video.currentTime = nextTime;
              }
              lastSeekTime = now;
            } catch {
              fallbackMode = true;
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => {
            targetProgress = self.progress;
            scrollEnergy = Math.min(Math.abs(self.getVelocity()) / 2600, 1);
            setFloatHidden(
              self.progress >= 0.52 && self.progress < 0.995
            );
            setActionsVisible(self.progress >= 0.71);
            stage.dataset.navTheme =
              self.progress >= 0.14 ? "dark" : "light";
          },
          onLeave: () => {
            targetProgress = 1;
            setFloatHidden(false);
            setActionsVisible(true);
            stage.dataset.navTheme = "dark";
          },
          onLeaveBack: () => {
            targetProgress = 0;
            setFloatHidden(false);
            setActionsVisible(false);
            stage.dataset.navTheme = "light";
          },
        },
      });

      // Long, paused chromatic hand-off from the catalog cream.
      tl.fromTo(
        stage,
        { backgroundColor: "#f7f3eb" },
        { backgroundColor: "#140e0b", duration: 0.14 },
        0
      )
        .to(stage, { backgroundColor: "#0b0807", duration: 0.14 }, 0.13)
        .fromTo(
          emberWash,
          { opacity: 0 },
          { opacity: 0.62, duration: 0.12 },
          0.05
        )
        .to(emberWash, { opacity: 0.12, duration: 0.16 }, 0.2)
        // Fire footage comes forward at the pace of the scroll, then recedes.
        .fromTo(
          videoLayer,
          { opacity: 0 },
          { opacity: 0.95, duration: 0.2 },
          0.16
        )
        .to(videoLayer, { opacity: 0.22, duration: 0.34 }, 0.52)
        .fromTo(video, { scale: 1 }, { scale: 1.08, duration: 0.8 }, 0.12)
        // Warm dark layer guarantees legibility for the reveal.
        .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.32 }, 0.55)
        .fromTo(
          eyebrow,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.12 },
          0.54
        )
        .fromTo(
          lines,
          { yPercent: 115 },
          { yPercent: 0, duration: 0.16, stagger: 0.06 },
          0.57
        )
        .fromTo(
          lead,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.14 },
          0.67
        )
        .fromTo(
          actions,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.14 },
          0.73
        )
        // Extend the timeline to a full 1.0 so scroll progress maps 1:1 to
        // phase positions (the longest child only reaches 0.92).
        .to(stage, { backgroundColor: "#0b0807", duration: 0.08 }, 0.92);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        setFloatHidden(false);
        setActionsVisible(false);
        delete stage.dataset.navTheme;
      };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(stage, { backgroundColor: "#0b0807" });
      gsap.set(emberWash, { opacity: 0 });
      gsap.set(videoLayer, { opacity: 0.28 });
      gsap.set(video, { scale: 1 });
      gsap.set(veil, { opacity: 1 });
      gsap.set(eyebrow, { opacity: 1, y: 0 });
      gsap.set(lines, { yPercent: 0 });
      gsap.set(lead, { opacity: 1, y: 0 });
      gsap.set(actions, { opacity: 1, y: 0 });
      stage.dataset.navTheme = "dark";
      setActionsVisible(true);
      video.pause();

      return () => {
        setActionsVisible(false);
        delete stage.dataset.navTheme;
      };
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (fallbackTimer) {
        window.clearTimeout(fallbackTimer);
      }
      visibilityObserver.disconnect();
      video.removeEventListener("error", handleVideoError);
      mm.revert();
      setFloatHidden(false);
    };
  }, []);

  const scrollToSelector = (selector: string) => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;

    if (window.__lenis) {
      window.__lenis.scrollTo(target, { duration: 1.6 });
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    target.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  const handleOrder = () => {
    if (count > 0) {
      openCart();
      return;
    }
    scrollToSelector("#catalogo");
  };

  const handleEmail = async (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();

    try {
      await navigator.clipboard.writeText(contact.email);
      showToast(`Correo copiado: ${contact.email}`);
    } catch {
      window.location.href = `mailto:${contact.email}`;
      showToast("Abriendo tu correo…");
    }
  };

  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.8 });
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <>
      <section
        ref={sectionRef}
        id="contacto"
        className={styles.closing}
        aria-labelledby="cierre-title"
      >
        <div ref={stageRef} className={styles.stage} data-nav-theme="light">
          <div ref={emberWashRef} className={styles.emberWash} aria-hidden="true" />

          <div
            ref={videoLayerRef}
            className={styles.videoLayer}
            aria-hidden="true"
          >
            <video
              ref={videoRef}
              className={`${styles.video} ${
                videoReady ? styles.videoReady : ""
              }`}
              src={videoSrc}
              muted
              playsInline
              preload={videoSrc ? "auto" : "none"}
              onLoadedData={() => setVideoReady(true)}
              onError={() => setVideoReady(false)}
              tabIndex={-1}
            />
            <div className={styles.vignette} />
          </div>

          <div ref={veilRef} className={styles.veil} aria-hidden="true" />

          <div ref={contentRef} className={styles.content}>
            <div ref={eyebrowRef} className={styles.eyebrowRow}>
              <p className={styles.eyebrow}>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                Pedidos &amp; distribución
              </p>
              <p className={styles.tagline}>Línea premium · Parrilla</p>
            </div>

            <h2 id="cierre-title" className={styles.title}>
              <span className={styles.lineMask}>
                <span className={styles.line} data-cta-line>
                  El fuego es
                </span>
              </span>
              <span className={styles.lineMask}>
                <span
                  className={`${styles.line} ${styles.titleGold}`}
                  data-cta-line
                >
                  el mejor
                </span>
              </span>
              <span className={styles.lineMask}>
                <span className={styles.line} data-cta-line>
                  sazón.
                </span>
              </span>
            </h2>

            <p ref={leadRef} className={styles.lead}>
              Enciende la parrilla con el chorizo de pollo que está redefiniendo
              la sobremesa en Maracay. Pide directo a nuestra distribución
              oficial y recibe el sabor en su punto.
            </p>

            <div
              ref={actionsRef}
              className={styles.actions}
              inert={!ctaVisible}
              aria-hidden={!ctaVisible}
            >
              <button
                type="button"
                className={styles.primary}
                onClick={handleOrder}
              >
                Hacer mi pedido
                <span aria-hidden="true">→</span>
              </button>
              <a
                className={styles.secondary}
                href={`mailto:${contact.email}`}
                onClick={handleEmail}
              >
                Escribir por correo
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer id="footer" className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerBrand}>
              <a className={styles.footerLogo} href="#inicio">
                <span className={styles.footerMark} aria-hidden="true">
                  TG
                </span>
                <span>Tres Gustavos</span>
              </a>
              <p className={styles.manifesto}>
                Chorizo de pollo de parrilla hecho en Maracay, Aragua. Fuego,
                especias y tiempo: el sazón que nos define.
              </p>
            </div>

            <nav className={styles.footerNav} aria-label="Enlaces del sitio">
              <span className={styles.footerHeading}>Explorar</span>
              {quickLinks.map((link) => (
                <a key={link.href} className={styles.footerLink} href={link.href}>
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                className={styles.footerLink}
                onClick={openCart}
              >
                Tu pedido
                {count > 0 ? ` · ${count}` : ""}
              </button>
            </nav>

            <div className={styles.footerContact}>
              <span className={styles.footerHeading}>Contacto directo</span>
              <a
                href={contact.whatsapp}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp comercial
                <span>{contact.phone}</span>
              </a>
              <p>
                Sannas Pollos
                <span>Maracay, Aragua</span>
              </p>
              <p>
                Horario
                <span>Lun — Sáb · 8:00 — 18:00</span>
              </p>
              <a
                href={contact.instagram}
                target="_blank"
                rel="noreferrer"
              >
                Instagram
                <span>@tresgustavos</span>
              </a>
              <a href={`mailto:${contact.email}`}>
                Correo
                <span>{contact.email}</span>
              </a>
            </div>
          </div>

          <div className={styles.footerWordmark} aria-hidden="true">
            TRES GUSTAVOS
          </div>

          <div className={styles.footerBottom}>
            <span>© 2026 Tres Gustavos. Todos los derechos reservados.</span>
            <span className={styles.credit}>
              Hecho a fuego lento en Maracay, Venezuela.
            </span>
            <button type="button" className={styles.topBtn} onClick={scrollToTop}>
              Volver arriba
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </footer>

      <div
        className={`${styles.toast} ${toast ? styles.toastVisible : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </>
  );
}
