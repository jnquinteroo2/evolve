import type { Propiedad } from "@/data/propiedades";
import { perfiles } from "@/data/esquema";

export { perfiles };
export type Perfil = (typeof perfiles)[number];

export const infoPerfil: Record<Perfil, { titulo: string; corto: string; texto: string }> = {
  vivir: {
    titulo: "Para vivir",
    corto: "Vivir",
    texto: "Casas campestres en la sabana y apartamentos con vista al mar.",
  },
  invertir: {
    titulo: "Para invertir",
    corto: "Invertir",
    texto: "Edificios y casas con apartamentos independientes que ya generan renta.",
  },
  empresa: {
    titulo: "Para tu empresa",
    corto: "Mi empresa",
    texto: "Bodegas con oficinas, espacios logísticos y lotes sobre vía comercial.",
  },
};

export function perfilesDe(p: Pick<Propiedad, "perfiles">): Perfil[] {
  return [...p.perfiles];
}
