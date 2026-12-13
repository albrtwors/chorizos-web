export const WHATSAPP_NUMBER = "584240000000";

export type Product = {
  index: string;
  name: string;
  weight: string;
  /** Numeric reference price in USD, used by the cart. */
  priceValue: number;
  /** Numeric net weight in grams, used for the order summary. */
  grams: number;
  price: string;
  note: string;
  tone: "cream" | "gold" | "ember" | "noir";
  ingredients: string[];
};

export const featuredProduct: Product = {
  index: "01",
  name: "Cho-Pollo Ahumado",
  weight: "500 g",
  priceValue: 8.5,
  grams: 500,
  price: "8.50",
  note: "Nuestro clásico: pollo seleccionado curado lento con humo de leña. Ahumado parejo, jugoso por dentro y con un final que pide otra ronda.",
  tone: "cream",
  ingredients: ["100% pollo", "Humo de leña", "Sin conservantes"],
};

export const products: Product[] = [
  {
    index: "02",
    name: "Cho-Pollo al Ajo",
    weight: "500 g",
    priceValue: 8.5,
    grams: 500,
    price: "8.50",
    note: "Ajo fresco machacado a mano que se mezcla con la grasa del pollo y despierta en la brasa sin tapar el sabor de la carne.",
    tone: "gold",
    ingredients: ["Pollo", "Ajo", "Especias"],
  },
  {
    index: "03",
    name: "Cho-Pollo Jalapeño",
    weight: "500 g",
    priceValue: 8.5,
    grams: 500,
    price: "8.50",
    note: "Jalapeño en su punto justo: un calor limpio que aparece al final y deja ganas de otro bocado, sin volverse protagonista.",
    tone: "ember",
    ingredients: ["Pollo", "Jalapeño", "Especias"],
  },
  {
    index: "04",
    name: "Cho-Pollo con Queso",
    weight: "500 g",
    priceValue: 8.75,
    grams: 500,
    price: "8.75",
    note: "Queso fundido dentro de la mezcla que se derrite con el calor de la parrilla y envuelve cada mordida en una capa cremosa.",
    tone: "noir",
    ingredients: ["Pollo", "Queso", "Especias"],
  },
  {
    index: "05",
    name: "Tocineta Ahumada Mini",
    weight: "350 g",
    priceValue: 6.5,
    grams: 350,
    price: "6.50",
    note: "Tiras de cerdo ahumadas en formato mini: crujientes en el borde, jugosas en el centro y listas para acompañar cualquier parrilla.",
    tone: "gold",
    ingredients: ["Cerdo", "Ahumado", "Sal"],
  },
  {
    index: "06",
    name: "Recorte de Cerdo Ahumado",
    weight: "500 g",
    priceValue: 9,
    grams: 500,
    price: "9.00",
    note: "Recorte de cerdo con carne firme y veta generosa, ahumado a leña lenta. El bocado contundente para quien quiere más que un chorizo.",
    tone: "ember",
    ingredients: ["Cerdo", "Humo de leña", "Especias"],
  },
];

function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(product: Product) {
  return buildWhatsAppUrl(
    `Hola Tres Gustavos, quiero hacer un pedido de: ${product.name} (${product.weight}) - Precio: $${product.price}.`
  );
}

export function buildGeneralWhatsAppUrl() {
  return buildWhatsAppUrl(
    "Hola Tres Gustavos, quiero hacer un pedido de embutidos artesanales."
  );
}

export function buildCatalogWhatsAppUrl() {
  return buildWhatsAppUrl(
    "Hola Tres Gustavos, quiero pedir el catálogo completo para una parrilla."
  );
}
