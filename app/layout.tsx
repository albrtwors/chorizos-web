import type { Metadata, Viewport } from "next";
import { Archivo_Black, Manrope } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/components/cart-context";
import CartDrawer, { CartFloatingButton } from "@/components/CartDrawer";
import "./globals.css";

const display = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tres Gustavos — Embutidos Artesanales de Parrilla",
  description:
    "Embutidos artesanales de la línea premium de Tres Gustavos: chorizo de pollo, tocineta ahumada y recorte de cerdo. Selección de autor, especias naturales y el punto exacto de la parrilla. Distribución oficial en Maracay.",
  keywords: [
    "embutidos artesanales",
    "chorizo de pollo",
    "tocineta ahumada",
    "Tres Gustavos",
    "parrilla",
    "Maracay",
    "Sannas Pollos",
    "gourmet",
  ],
  openGraph: {
    title: "Tres Gustavos — Embutidos Artesanales de Parrilla",
    description:
      "El fuego es el mejor sazón. Descubre los embutidos artesanales de la línea premium Tres Gustavos: chorizo de pollo, tocineta y cerdo ahumado.",
    type: "website",
    locale: "es_VE",
    siteName: "Tres Gustavos",
  },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <CartProvider>
          <SmoothScroll />
          {children}
          <CartFloatingButton />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
