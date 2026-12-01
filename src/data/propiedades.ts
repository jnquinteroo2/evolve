import datosJson from "./inmuebles.json";
import { CatalogoSchema, categorias, operaciones, type FotoInmueble, type Inmueble } from "./esquema";

export { categorias, operaciones };

export type Foto = Omit<FotoInmueble, "alt">;
export type Video = NonNullable<Inmueble["video"]>;
export type Precio = NonNullable<Inmueble["precio"]>;
export type Operacion = Inmueble["operacion"];
export type Categoria = Inmueble["categoria"];
export type Propiedad = Omit<Inmueble, "fotos" | "video"> & { fotos: Foto[]; altFotos: string[]; video?: Video };

export const propiedades: Propiedad[] = CatalogoSchema.parse(datosJson).inmuebles.map(({ fotos, video, ...resto }) => ({
  ...resto,
  fotos: fotos.map((f) => ({ url: f.url, width: f.width, height: f.height, ...(f.recorte ? { recorte: f.recorte } : {}) })),
  altFotos: fotos.map((f) => f.alt),
  video: video ?? undefined,
}));

export const disponibles = propiedades.filter((p) => p.estado === "disponible");

export const catalogoOrdenado = [...disponibles, ...propiedades.filter((p) => p.estado !== "disponible")];

export function porSlug(slug: string) {
  return propiedades.find((p) => p.slug === slug);
}

export function relacionadas(p: Propiedad, n = 3) {
  return disponibles
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, puntos: (o.categoria === p.categoria ? 2 : 0) + (o.ciudad && o.ciudad === p.ciudad ? 1 : 0) + (o.operacion === p.operacion ? 1 : 0) }))
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, n)
    .map(({ o }) => o);
}

export const ciudadesDisponibles = [...new Set(disponibles.map((p) => p.ciudad).filter((c): c is string => c !== null))].sort((a, b) => a.localeCompare(b, "es"));
