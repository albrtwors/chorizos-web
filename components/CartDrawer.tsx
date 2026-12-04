"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { useCart } from "./cart-context";
import {
  buildCartWhatsAppUrl,
  formatGrams,
  formatUsd,
  type DeliveryMode,
} from "./cart-order";
import styles from "./CartDrawer.module.css";

function BagIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.2 8.4h11.6l1 11.1a1.6 1.6 0 0 1-1.6 1.7H6.8a1.6 1.6 0 0 1-1.6-1.7l1-11.1Z" />
      <path d="M9 8.4V6.7a3 3 0 1 1 6 0v1.7" />
    </svg>
  );
}

export function CartFloatingButton() {
  const { count, total, isOpen, openCart, hydrated } = useCart();

  if (!hydrated || count === 0 || isOpen) return null;

  return (
    <button
      type="button"
      className={styles.floating}
      onClick={openCart}
      aria-label={`Abrir pedido: ${count} ${
        count === 1 ? "paquete" : "paquetes"
      }, referencia ${formatUsd(total)} dólares`}
    >
      <span className={styles.floatingIcon}>
        <BagIcon />
        <span className={styles.floatingCount}>{count}</span>
      </span>
      <span className={styles.floatingCopy}>
        <span className={styles.floatingLabel}>Tu pedido</span>
        <strong>Ref. ${formatUsd(total)}</strong>
      </span>
      <span className={styles.floatingArrow} aria-hidden="true">
        ›
      </span>
    </button>
  );
}

export default function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    count,
    total,
    grams,
    increment,
    decrement,
    remove,
    clear,
  } = useCart();

  const [name, setName] = useState("");
  const [mode, setMode] = useState<DeliveryMode>("delivery");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);

  const needsAddress = mode === "delivery";
  const missingName = name.trim().length === 0;
  const missingAddress = needsAddress && address.trim().length === 0;
  const invalid = items.length === 0 || missingName || missingAddress;

  const whatsappUrl = useMemo(
    () =>
      buildCartWhatsAppUrl(items, {
        name,
        mode,
        address,
        note,
      }),
    [items, name, mode, address, note]
  );

  useEffect(() => {
    if (!isOpen) return;

    const lenis = window.__lenis;
    lenis?.stop();
    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";

    closeRef.current?.focus({ preventScroll: true });
    // The drawer becomes visible in the same commit; retrying on the next frame
    // keeps the focus call reliable across browsers.
    const focusFrame = window.requestAnimationFrame(() => {
      closeRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => node.getClientRects().length > 0);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", onKeyDown);
      lenis?.start();
      document.body.style.overflow = previousOverflow;
      if (previousFocus && previousFocus !== document.body) {
        previousFocus.focus({ preventScroll: true });
      } else {
        // Programmatic opens have no meaningful trigger to restore; keep focus
        // from being trapped on the now-hidden drawer.
        closeRef.current?.blur();
      }
    };
  }, [isOpen, closeCart]);

  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      setTouched(false);
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  const handleCheckoutClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (invalid) {
      event.preventDefault();
      setTouched(true);
      if (missingName) {
        nameRef.current?.focus();
      } else {
        addressRef.current?.focus();
      }
      return;
    }
    closeCart();
  };

  const scrollToCatalog = () => {
    closeCart();
    const target = document.getElementById("catalogo");
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <div
        className={`${styles.scrim} ${isOpen ? styles.scrimOpen : ""}`}
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside
        ref={drawerRef}
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Resumen de tu pedido"
        data-lenis-prevent
      >
        <header className={styles.header}>
          <div>
            <span className={styles.kicker}>Pedido directo</span>
            <h2>
              Tu parrilla
              <span>
                {count} {count === 1 ? "paquete" : "paquetes"}
              </span>
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            onClick={closeCart}
            aria-label="Cerrar pedido"
          >
            ✕
          </button>
        </header>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <BagIcon />
            </span>
            <h3>Tu pedido está vacío</h3>
            <p>
              Elige tus favoritos del catálogo y coordinamos todo por WhatsApp.
            </p>
            <button
              type="button"
              className={styles.emptyAction}
              onClick={scrollToCatalog}
            >
              Ver catálogo
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <>
            <div className={styles.scrollArea}>
              <ul className={styles.items}>
                {items.map((line) => (
                  <li key={line.id} className={styles.item}>
                    <div className={styles.itemMain}>
                      <span className={styles.itemIndex}>{line.id}</span>
                      <div className={styles.itemCopy}>
                        <strong>{line.name}</strong>
                        <span>
                          {line.weight} · Ref. ${formatUsd(line.price)} c/u
                        </span>
                      </div>
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => remove(line.id)}
                        aria-label={`Eliminar ${line.name}`}
                      >
                        ✕
                      </button>
                    </div>
                    <div className={styles.itemFooter}>
                      <div
                        className={styles.stepper}
                        role="group"
                        aria-label={`Cantidad de ${line.name}`}
                      >
                        <button
                          type="button"
                          onClick={() => decrement(line.id)}
                          aria-label={`Quitar un paquete de ${line.name}`}
                        >
                          −
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => increment(line.id)}
                          aria-label={`Agregar un paquete de ${line.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={styles.summary}>
                <div>
                  <span>Peso total</span>
                  <strong>{formatGrams(grams)}</strong>
                </div>
                <div>
                  <span>Subtotal</span>
                  <strong>Ref. ${formatUsd(total)}</strong>
                </div>
              </div>

              <button
                type="button"
                className={styles.clear}
                onClick={() => {
                  clear();
                  closeRef.current?.focus();
                }}
              >
                Vaciar pedido
              </button>

              <form
                className={styles.form}
                onSubmit={(event) => event.preventDefault()}
              >
                <span className={styles.formKicker}>Datos de entrega</span>

                <label className={styles.field}>
                  <span>Nombre del cliente</span>
                  <input
                    ref={nameRef}
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.currentTarget.value)}
                    placeholder="¿A nombre de quién va el pedido?"
                    autoComplete="name"
                    aria-invalid={touched && missingName}
                  />
                </label>

                <div className={styles.modes} role="group" aria-label="Entrega">
                  <button
                    type="button"
                    className={mode === "delivery" ? styles.modeActive : ""}
                    onClick={() => setMode("delivery")}
                    aria-pressed={mode === "delivery"}
                  >
                    <span>Delivery</span>
                    <small>Maracay / zonas cercanas</small>
                  </button>
                  <button
                    type="button"
                    className={mode === "pickup" ? styles.modeActive : ""}
                    onClick={() => setMode("pickup")}
                    aria-pressed={mode === "pickup"}
                  >
                    <span>Retiro en punto</span>
                    <small>Sannas Pollos · Maracay</small>
                  </button>
                </div>

                {needsAddress && (
                  <label className={styles.field}>
                    <span>Zona / dirección</span>
                    <input
                      ref={addressRef}
                      type="text"
                      value={address}
                      onChange={(event) =>
                        setAddress(event.currentTarget.value)
                      }
                      placeholder="Sector, calle y punto de referencia"
                      autoComplete="street-address"
                      aria-invalid={touched && missingAddress}
                    />
                  </label>
                )}

                <label className={styles.field}>
                  <span>Nota opcional</span>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.currentTarget.value)}
                    placeholder="Cantidad extra, horario, alguna preferencia…"
                    rows={2}
                  />
                </label>

                {touched && invalid && (
                  <p className={styles.error} role="alert">
                    {missingName
                      ? "Escribe tu nombre para coordinar el pedido."
                      : "Indica la zona o dirección del delivery."}
                  </p>
                )}
              </form>
            </div>

            <footer className={styles.checkoutBar}>
              <div className={styles.checkoutTotal}>
                <span>Total de referencia</span>
                <strong>Ref. ${formatUsd(total)}</strong>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.checkout} ${
                  invalid ? styles.checkoutInvalid : ""
                }`}
                onClick={handleCheckoutClick}
              >
                Coordinar pedido por WhatsApp
                <span aria-hidden="true">↗</span>
              </a>
              <p className={styles.checkoutNote}>
                El pago y la disponibilidad se confirman por WhatsApp.
              </p>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
