import Link from "next/link";
import { metadatosPagina } from "@/lib/seo";
import { sitio } from "@/lib/sitio";

export const metadata = metadatosPagina({
  titulo: "Aviso legal y términos de uso",
  descripcion: "Condiciones de uso del sitio web de Evolve Inmobiliaria & Constructora: información de inmuebles, precios, propiedad intelectual y responsabilidad.",
  ruta: "/aviso-legal",
});

const actualizada = "30 de noviembre de 2026";

export default function PaginaAvisoLegal() {
  return (
    <section className="section libre pagina-simple" aria-labelledby="aviso-h1">
      <div className="wrap">
        <article className="legal">
          <header className="section-head">
            <h1 id="aviso-h1">Aviso legal y términos de uso</h1>
            <p>Última actualización: {actualizada}</p>
          </header>

          <h2>Quiénes somos</h2>
          <p>
            Este sitio pertenece a {sitio.nombre}, con domicilio en {sitio.ciudad}, {sitio.departamento}, Colombia. Correo: <a className="link" href={`mailto:${sitio.correo}`}>{sitio.correo}</a>. WhatsApp: {sitio.whatsapp.visible}.
          </p>

          <h2>Uso del sitio</h2>
          <p>Al navegar por este sitio aceptas estas condiciones. Si no estás de acuerdo con ellas, te pedimos no usarlo.</p>

          <h2>Información de los inmuebles</h2>
          <ul>
            <li>Las descripciones, áreas, fotos y videos son de referencia y no constituyen una oferta vinculante.</li>
            <li>Los precios y la disponibilidad pueden cambiar sin previo aviso. Confírmalos con nosotros antes de tomar una decisión.</li>
            <li>Las condiciones de cada negocio se acuerdan por escrito entre las partes.</li>
          </ul>

          <h2>Servicios de construcción</h2>
          <p>La información sobre consultoría, diseño, interventoría y construcción es general. El alcance, el precio y los plazos de cada proyecto se definen en una propuesta o contrato aparte.</p>

          <h2>Propiedad intelectual</h2>
          <p>
            La marca Evolve, el logo, los textos, las fotos y el diseño de este sitio pertenecen a {sitio.nombre} o se usan con autorización. No se pueden copiar ni usar con fines comerciales sin permiso escrito.
          </p>

          <h2>Responsabilidad</h2>
          <p>
            Hacemos lo posible para que la información esté al día y el sitio funcione sin interrupciones, pero no garantizamos que siempre sea así. No respondemos por daños que se deriven del uso del sitio o de sitios externos enlazados, como WhatsApp.
          </p>

          <h2>Datos personales</h2>
          <p>
            Tratamos los datos que nos envías según nuestra <Link className="link" href="/privacidad">política de privacidad</Link>.
          </p>

          <h2>Ley aplicable</h2>
          <p>Estas condiciones se rigen por las leyes de la República de Colombia.</p>
        </article>
      </div>
    </section>
  );
}
