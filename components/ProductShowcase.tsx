"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProductViewer from "./ProductViewer";
import {
  featuredProduct,
  products,
  buildCatalogWhatsAppUrl,
  type Product,
} from "./product-data";
import { productMedia } from "./product-media";
import { useCart } from "./cart-context";
import {
  catalogMotion,
  resetCardMotion,
  setCardPointer,
} from "./catalog-motion";
import styles from "./ProductShowcase.module.css";

function ViewerSlot({
  viewerKey,
  product,
  variant,
  viewIndex,
  pointerReactive = false,
}: {
  viewerKey: string;
  product: Product;
  variant: "showcase" | "card";
  viewIndex: number;
  pointerReactive?: boolean;
}) {
  const media =
    viewIndex === 2
      ? productMedia.feature
      : productMedia.cards[viewerKey] ?? productMedia.feature;

  return (
    <div className={styles.viewerSlot}>
      <ProductViewer
        variant={variant}
        tone={product.tone}
        name={product.name}
        weight={product.weight}
        media={media}
        viewIndex={viewIndex}
        pointerReactive={pointerReactive}
        fill
      />
    </div>
  );
}

function PriceRow({ product }: { product: Product }) {
  return (
    <div className={styles.priceRow}>
      <span className={styles.priceRef}>
        Ref. <strong>${product.price}</strong>
      </span>
      <span className={styles.priceWeight}>{product.weight}</span>
    </div>
  );
}

function AddToCart({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const { add, increment, decrement, quantityFor } = useCart();
  const quantity = quantityFor(product.index);

  if (quantity === 0) {
    return (
      <button
        type="button"
        className={`${styles.addBtn} ${className ?? ""}`}
        onClick={() => add(product)}
        aria-label={`Agregar ${product.name} al pedido`}
      >
        Agregar al pedido
        <span aria-hidden="true">+</span>
      </button>
    );
  }

  return (
    <div
      className={`${styles.quantity} ${className ?? ""}`}
      role="group"
      aria-label={`Cantidad de ${product.name}`}
    >
      <button
        type="button"
        onClick={() => decrement(product.index)}
        aria-label={`Quitar un paquete de ${product.name}`}
      >
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        onClick={() => increment(product.index)}
        aria-label={`Agregar un paquete de ${product.name}`}
      >
        +
      </button>
    </div>
  );
}

export default function ProductShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const tracker = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        catalogMotion.progress = reduceMotion ? 0 : self.progress;
      },
      onLeave: () => {
        catalogMotion.progress = reduceMotion ? 0 : 1;
      },
      onLeaveBack: () => {
        catalogMotion.progress = 0;
      },
    });

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const lines = gsap.utils.toArray<HTMLElement>(
          "[data-showcase-line] > span",
          section
        );

        gsap.from(lines, {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 74%",
            once: true,
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>(
          "[data-catalog-card]",
          section
        );

        cards.forEach((card, index) => {
          gsap.from(card, {
            y: 64,
            opacity: 0,
            duration: 0.95,
            delay: (index % 3) * 0.07,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
              once: true,
            },
          });
        });
      }, section);

      return () => ctx.revert();
    });

    return () => {
      tracker.kill();
      mm.revert();
      resetCardMotion();
    };
  }, []);

  const handlePointerMove =
    (index: number) => (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      setCardPointer(
        index,
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -(((event.clientY - rect.top) / rect.height) * 2 - 1),
        1
      );
    };

  const handlePointerLeave = (index: number) => () => {
    setCardPointer(index, 0, 0, 0);
  };

  return (
    <section
      ref={sectionRef}
      id="catalogo"
      data-nav-theme="light"
      className={styles.section}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <div className={styles.headingBlock}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Catálogo 2026
            </p>
            <h2 className={styles.title}>
              <span className={styles.titleMask} data-showcase-line>
                <span>Otras formas</span>
              </span>
              <span className={styles.titleMask} data-showcase-line>
                <span>
                  de <em>encender</em> la parrilla.
                </span>
              </span>
            </h2>
          </div>

          <div className={styles.aside}>
            <p className={styles.lead}>
              Cinco presentaciones, una misma obsesión: que cada chorizo llegue
              al fuego con carácter propio. Arma tu pedido y coordínalo directo
              por WhatsApp.
            </p>
            <span className={styles.asideNote}>
              <span aria-hidden="true">●</span>
              05 variedades · pedido sin mínimos
            </span>
          </div>
        </div>

        <div className={styles.grid}>
          <article
            data-catalog-card
            className={`${styles.card} ${styles.featureCard}`}
            onPointerMove={handlePointerMove(2)}
            onPointerLeave={handlePointerLeave(2)}
          >
            <div className={styles.featureViewer}>
              <span className={styles.cardIndex} aria-hidden="true">
                01
              </span>
              <span className={styles.badge}>La estrella</span>
              <div className={styles.featurePack}>
                <ViewerSlot
                  viewerKey="feature"
                  product={featuredProduct}
                  variant="showcase"
                  viewIndex={2}
                  pointerReactive
                />
              </div>
            </div>

            <div className={styles.featureInfo}>
              <span className={styles.kicker}>01 · La estrella</span>
              <h3 className={styles.featureTitle}>{featuredProduct.name}</h3>
              <p className={styles.featureText}>{featuredProduct.note}</p>
              <PriceRow product={featuredProduct} />

              <dl className={styles.specs}>
                <div>
                  <dt>Peso</dt>
                  <dd>{featuredProduct.weight}</dd>
                </div>
                <div>
                  <dt>Formato</dt>
                  <dd>Parrilla</dd>
                </div>
                <div>
                  <dt>Cocción</dt>
                  <dd>12–15 min</dd>
                </div>
              </dl>

              <ul className={styles.chips}>
                {featuredProduct.ingredients.map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>

              <AddToCart product={featuredProduct} className={styles.cardCta} />
            </div>
          </article>

          {products.map((product) => {
            const viewIndex = Number(product.index) + 1;

            return (
              <article
                key={product.index}
                data-catalog-card
                className={`${styles.card} ${styles.productCard}`}
                onPointerMove={handlePointerMove(viewIndex)}
                onPointerLeave={handlePointerLeave(viewIndex)}
              >
                <div className={styles.packStage}>
                  <span className={styles.cardIndex} aria-hidden="true">
                    {product.index}
                  </span>
                  <div className={styles.pack}>
                    <ViewerSlot
                      viewerKey={product.index}
                      product={product}
                      variant="card"
                      viewIndex={viewIndex}
                      pointerReactive
                    />
                  </div>
                </div>

                <div className={styles.productInfo}>
                  <div className={styles.productRow}>
                    <h3>{product.name}</h3>
                  </div>
                  <PriceRow product={product} />
                  <p>{product.note}</p>
                  <ul className={styles.chips}>
                    {product.ingredients.map((ingredient) => (
                      <li key={ingredient}>{ingredient}</li>
                    ))}
                  </ul>
                  <div className={styles.orderRow}>
                    <AddToCart product={product} className={styles.cardOrder} />
                  </div>
                </div>
              </article>
            );
          })}

          <article
            data-catalog-card
            className={`${styles.card} ${styles.ctaCard}`}
          >
            <span className={styles.cardIndex}>06</span>
            <div className={styles.ctaBody}>
              <span className={styles.kicker}>Pedido institucional</span>
              <h3>
                Lleva la
                <br />
                parrilla
                <br />
                completa.
              </h3>
              <p>
                Cajas surtidas para restaurantes, eventos y familias que saben
                que el fuego se comparte.
              </p>
            </div>
            <a
              href={buildCatalogWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaLink}
            >
              Pedir catálogo
              <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
