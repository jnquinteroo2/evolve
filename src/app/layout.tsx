import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { sitio } from "@/lib/sitio";

const jakarta = localFont({
  src: [
    { path: "./fuentes/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./fuentes/plus-jakarta-sans-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-jakarta",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(sitio.url),
  title: { default: "Evolve | Casas, bodegas y lotes en la sabana de Bogotá", template: "%s | Evolve" },
  description: sitio.descripcion,
  applicationName: sitio.nombre,
  openGraph: { type: "website", locale: "es_CO", siteName: sitio.nombre },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  other: { "site-kind": "other", "page-type": "service" },
};

export const viewport: Viewport = {
  themeColor: "#0f2e25",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const scriptJs =
  "document.documentElement.classList.add('js');var m=function(e){var t=e.target;t&&t.tagName==='IMG'&&t.classList.contains('foto')&&(t.dataset.cargada='')};document.addEventListener('load',m,true);document.addEventListener('error',m,true);";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" data-type="service" data-radius="soft" data-buttons="solid" className={`${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptJs }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
