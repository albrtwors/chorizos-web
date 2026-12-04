import { WHATSAPP_NUMBER } from "./product-data";
import type { CartLine } from "./cart-context";

export type DeliveryMode = "delivery" | "pickup";

export type OrderDetails = {
  name: string;
  mode: DeliveryMode;
  address: string;
  note: string;
};

export function formatUsd(value: number) {
  return value.toFixed(2);
}

export function formatGrams(grams: number) {
  if (grams >= 1000) {
    return `${Number((grams / 1000).toFixed(2))} kg`;
  }
  return `${Math.round(grams)} g`;
}

export function buildCartWhatsAppUrl(
  items: CartLine[],
  details: OrderDetails
) {
  const total = items.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0
  );
  const grams = items.reduce(
    (sum, line) => sum + line.grams * line.quantity,
    0
  );
  const packets = items.reduce((sum, line) => sum + line.quantity, 0);

  const lines = items.map((line) => {
    const subtotal = formatUsd(line.price * line.quantity);
    return `• ${line.quantity} × ${line.name} (${line.weight}) — Ref. $${subtotal}`;
  });

  const delivery =
    details.mode === "delivery"
      ? "Delivery — Maracay / zonas cercanas"
      : "Retiro en Sannas Pollos, Maracay";

  const message = [
    "Hola Tres Gustavos 👋 Quiero coordinar este pedido:",
    "",
    ...lines,
    "",
    `Paquetes: ${packets}`,
    `Peso total: ${formatGrams(grams)}`,
    `Total de referencia: $${formatUsd(total)}`,
    "",
    `Cliente: ${details.name.trim()}`,
    `Entrega: ${delivery}`,
    details.mode === "delivery" && details.address.trim()
      ? `Zona / dirección: ${details.address.trim()}`
      : null,
    details.note.trim() ? `Nota: ${details.note.trim()}` : null,
    "",
    "¿Me confirman disponibilidad y forma de pago?",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
