import { disponibles, porSlug, propiedades, type Foto, type Propiedad } from "@/data/propiedades";

export type FotoElegida = { foto: Foto; alt: string };

function respaldo(): Propiedad {
  return disponibles[0] ?? propiedades[0];
}

export function fotoDe(slug: string, indice: number): FotoElegida {
  const p = porSlug(slug);
  if (p && p.fotos[indice]) return { foto: p.fotos[indice], alt: p.altFotos[indice] };
  const r = respaldo();
  return { foto: r.fotos[r.portada], alt: r.altFotos[r.portada] };
}

export function destacadasOrdenadas(n = 4): Propiedad[] {
  const marcadas = disponibles.filter((p) => p.destacada).sort((a, b) => a.prioridad - b.prioridad);
  const resto = disponibles.filter((p) => !p.destacada);
  return [...marcadas, ...resto].slice(0, n);
}
