import type { MetadataRoute } from "next";
import { propiedades } from "@/data/propiedades";
import { sitio } from "@/lib/sitio";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const fijas = ["", "/propiedades", "/construccion", "/servicios", "/nosotros", "/contacto"].map((r) => ({
    url: `${sitio.url}${r}`,
    changeFrequency: "weekly" as const,
    priority: r === "" ? 1 : 0.8,
  }));
  const fichas = propiedades.map((p) => ({
    url: `${sitio.url}/propiedades/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: p.estado === "disponible" ? 0.7 : 0.3,
  }));
  const legales = ["/privacidad", "/aviso-legal"].map((r) => ({ url: `${sitio.url}${r}`, changeFrequency: "yearly" as const, priority: 0.2 }));
  return [...fijas, ...fichas, ...legales];
}
