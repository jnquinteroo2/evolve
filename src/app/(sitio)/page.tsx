import { Hero } from "@/components/home/Hero";
import { Perfiles } from "@/components/home/Perfiles";
import { Destacadas } from "@/components/home/Destacadas";
import { Recorrido } from "@/components/home/Recorrido";
import { Vender } from "@/components/home/Vender";
import { Servicios } from "@/components/home/Servicios";
import { Pilares } from "@/components/home/Pilares";
import { categorias, ciudadesDisponibles, disponibles, porSlug } from "@/data/propiedades";
import { destacadasOrdenadas, fotoDe } from "@/lib/vitrina";
import { metadatosPagina } from "@/lib/seo";
import { urlFotoAbsoluta } from "@/lib/medios";
import { perfiles, perfilesDe, type Perfil } from "@/lib/perfiles";

const cota = porSlug("casa-campestre-cota-el-abra");
const conRecorrido = cota && cota.estado === "disponible" && cota.fotos.length >= 9 ? cota : null;
const heroFoto = fotoDe("casa-campestre-cota-el-abra", 1);
const venderFoto = fotoDe("casa-campestre-cota-el-abra", 5);

export const metadata = metadatosPagina({
  titulo: "Evolve | Inmobiliaria y constructora en la sabana de Bogotá",
  descripcion: `Inmobiliaria y constructora en Funza. ${disponibles.length} inmuebles en venta y arriendo en ${ciudadesDisponibles.join(", ")}, con fotos reales.`,
  ruta: "/",
  absoluto: true,
  imagen: { url: urlFotoAbsoluta(heroFoto.foto), alt: heroFoto.alt },
});

const fotoPerfil: Record<Perfil, { slug: string; i: number }> = {
  vivir: { slug: "casa-campestre-cajica", i: 0 },
  invertir: { slug: "edificio-multifamiliar-usaquen", i: 0 },
  empresa: { slug: "bodegas-arriendo-desde-600-m2", i: 5 },
};

export default function Inicio() {
  const destacadas = destacadasOrdenadas(4);
  const tipos = categorias.filter((c) => disponibles.some((p) => p.categoria === c));
  const items = perfiles.map((perfil) => {
    const elegida = fotoDe(fotoPerfil[perfil].slug, fotoPerfil[perfil].i);
    return { perfil, total: disponibles.filter((p) => perfilesDe(p).includes(perfil)).length, foto: elegida.foto, alt: elegida.alt };
  });
  const zonas = ciudadesDisponibles
    .map((ciudad) => ({ ciudad, total: disponibles.filter((p) => p.ciudad === ciudad).length }))
    .sort((a, b) => b.total - a.total || a.ciudad.localeCompare(b.ciudad, "es"));
  return (
    <>
      <Hero foto={heroFoto.foto} alt={heroFoto.alt} total={disponibles.length} ciudades={ciudadesDisponibles} tipos={tipos} />
      <Perfiles items={items} />
      <Destacadas lista={destacadas} total={disponibles.length} />
      {conRecorrido ? <Recorrido p={conRecorrido} /> : null}
      <Vender foto={venderFoto.foto} alt={venderFoto.alt} />
      <Servicios />
      <Pilares zonas={zonas} />
    </>
  );
}
