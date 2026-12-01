import Link from "next/link";
import { metadatosPagina } from "@/lib/seo";
import { sitio } from "@/lib/sitio";

export const metadata = metadatosPagina({
  titulo: "Política de privacidad y tratamiento de datos",
  descripcion: "Cómo Evolve Inmobiliaria & Constructora recoge, usa y protege tus datos personales según la Ley 1581 de 2012.",
  ruta: "/privacidad",
});

const actualizada = "30 de noviembre de 2026";

export default function PaginaPrivacidad() {
  return (
    <section className="section libre pagina-simple" aria-labelledby="privacidad-h1">
      <div className="wrap">
        <article className="legal">
          <header className="section-head">
            <h1 id="privacidad-h1">Política de privacidad y tratamiento de datos personales</h1>
            <p>Última actualización: {actualizada}</p>
          </header>

          <h2>Responsable del tratamiento</h2>
          <p>
            {sitio.nombre}, con domicilio en {sitio.ciudad}, {sitio.departamento}, Colombia. Correo: <a className="link" href={`mailto:${sitio.correo}`}>{sitio.correo}</a>. WhatsApp: {sitio.whatsapp.visible}.
          </p>

          <h2>Marco legal</h2>
          <p>
            Esta política sigue la Ley Estatutaria 1581 de 2012, el Decreto 1377 de 2013 (incorporado en el Decreto 1074 de 2015) y las demás normas colombianas sobre protección de datos personales.
          </p>

          <h2>Qué datos recogemos</h2>
          <ul>
            <li>Los que escribes en el formulario de contacto: nombre, teléfono, correo, el tipo de interés, el inmueble o la zona que buscas y tu mensaje.</li>
            <li>Los que nos compartes por WhatsApp, correo o teléfono cuando nos escribes.</li>
          </ul>
          <p>No pedimos datos sensibles ni datos de menores de edad. Este sitio no tiene registro de usuarios ni guarda contraseñas.</p>

          <h2>Para qué los usamos</h2>
          <ul>
            <li>Responder tu solicitud y darte información sobre inmuebles y servicios de construcción.</li>
            <li>Agendar visitas, avalúos o reuniones que pidas.</li>
            <li>Hacer seguimiento comercial a tu solicitud.</li>
            <li>Cumplir obligaciones legales y contractuales.</li>
          </ul>
          <p>No vendemos ni alquilamos tus datos a terceros.</p>

          <h2>Con quién se comparten</h2>
          <p>
            Para que el formulario funcione, los datos pasan por FormSubmit, un servicio que nos los reenvía por correo. Las fotos y videos del sitio se sirven desde Cloudinary y el sitio está alojado en Vercel. Estos proveedores pueden estar fuera de Colombia y solo procesan la información necesaria para prestar su servicio.
          </p>

          <h2>Tus derechos</h2>
          <p>Como titular de los datos puedes:</p>
          <ul>
            <li>Conocer, actualizar y corregir tus datos.</li>
            <li>Pedir prueba de la autorización que nos diste.</li>
            <li>Saber qué uso le hemos dado a tus datos.</li>
            <li>Revocar la autorización o pedir que borremos tus datos, cuando no exista un deber legal o contractual de conservarlos.</li>
            <li>Presentar quejas ante la Superintendencia de Industria y Comercio.</li>
          </ul>

          <h2>Cómo ejercer tus derechos</h2>
          <p>
            Escríbenos a <a className="link" href={`mailto:${sitio.correo}`}>{sitio.correo}</a> con tu nombre, tu solicitud y un dato de contacto. Respondemos las consultas en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles, como indica la ley.
          </p>

          <h2>Cuánto tiempo los guardamos</h2>
          <p>Guardamos tus datos mientras dure la relación comercial o mientras sean necesarios para las finalidades de esta política, y después durante el tiempo que exija la ley.</p>

          <h2>Seguridad</h2>
          <p>El sitio funciona solo con conexión cifrada (HTTPS) y aplica medidas técnicas para proteger la información que nos envías.</p>

          <h2 id="cookies">Cookies</h2>
          <p>
            Este sitio no usa cookies propias ni herramientas de publicidad o de seguimiento. Si en el futuro las usamos, te lo avisaremos en el sitio y actualizaremos esta política.
          </p>

          <h2>Cambios a esta política</h2>
          <p>Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de actualización.</p>

          <p className="legal__pie">
            Consulta también el <Link className="link" href="/aviso-legal">aviso legal</Link>.
          </p>
        </article>
      </div>
    </section>
  );
}
