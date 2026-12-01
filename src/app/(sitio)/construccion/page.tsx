import Link from "next/link";
import { Foto } from "@/components/Foto";
import { BotonWhatsApp } from "@/components/site/BotonWhatsApp";
import { etapasObra, fotosObra, gruposApoyo, ingenieria, serviciosDiseno } from "@/lib/construccion";
import { jsonLdSeguro, metadatosPagina } from "@/lib/seo";
import { urlFotoAbsoluta } from "@/lib/medios";
import { sitio } from "@/lib/sitio";

export const metadata = metadatosPagina({
  titulo: "Construcción, diseño e ingeniería",
  descripcion: "Diseño arquitectónico e interior, renders 3D, ingeniería civil y estructural, consultoría y mantenimiento en Funza y la sabana de Bogotá.",
  ruta: "/construccion",
  imagen: { url: urlFotoAbsoluta(fotosObra.restaurante_celosia), alt: fotosObra.restaurante_celosia.alt },
});

const mensaje = "Hola, quiero cotizar un proyecto de construcción o diseño con Evolve.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Construcción, diseño e ingeniería",
  serviceType: "Construcción",
  provider: { "@id": `${sitio.url}/#evolve` },
  areaServed: ["Funza", "Cota", "Cajicá", "Mosquera", "Madrid", "Bogotá"].map((name) => ({ "@type": "City", name })),
  url: `${sitio.url}/construccion`,
};

export default function PaginaConstruccion() {
  const salon = fotosObra.restaurante_celosia;
  const obra = fotosObra.obra_estructura;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLd) }} />

      <section className="section libre pagina-simple obra-inicio" aria-labelledby="obra-h1">
        <div className="wrap">
          <div className="obra-inicio__grid">
            <div className="obra-inicio__texto">
              <p className="obra__etiqueta">Evolve Constructora</p>
              <h1 id="obra-h1">Construcción</h1>
              <p className="obra-inicio__lead">Convertimos ideas en espacios funcionales, estéticos y eficientes.</p>
              <p>
                Acompañamos cada proyecto desde la primera idea hasta la obra terminada: diseño arquitectónico y de interiores, ingeniería, interventoría y construcción, con un solo equipo.
              </p>
              <p>Trabajamos proyectos residenciales, comerciales e industriales en Funza, Bogotá y los municipios de la sabana.</p>
              <div className="btn-row">
                <BotonWhatsApp principal mensaje={mensaje} texto="Cotizar mi proyecto" />
                <Link href="#diseno" className="link">
                  Ver lo que hacemos
                </Link>
              </div>
            </div>
            <figure className="obra-inicio__foto">
              <Foto foto={salon} alt={salon.alt} sizes="(min-width: 1024px) 640px, calc(100vw - 48px)" className="frame__img" prioridad />
            </figure>
          </div>
        </div>
      </section>

      <section className="section libre ground-surface" aria-labelledby="proceso-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="proceso-h">De la idea a la obra terminada</h2>
            <p>Un mismo equipo lleva el proyecto de principio a fin, así nada se pierde entre una etapa y la siguiente.</p>
          </div>
          <ol className="obra-etapas">
            {etapasObra.map((e, i) => (
              <li key={e.titulo} className="obra-etapa">
                <figure className="obra-etapa__foto">
                  <Foto foto={e.foto} alt={e.foto.alt} sizes="(min-width: 1024px) 420px, calc(100vw - 48px)" className="frame__img" />
                </figure>
                <span className="obra__num tabular">0{i + 1}</span>
                <h3>{e.titulo}</h3>
                <p>{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section libre" id="diseno" aria-labelledby="diseno-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="diseno-h">Diseño</h2>
            <p>Proyectos que combinan creatividad, innovación y criterio técnico.</p>
          </div>
          <div className="obra-diseno">
            {serviciosDiseno.map((s, i) => (
              <article key={s.id} id={s.id} className="obra-servicio" aria-labelledby={`${s.id}-h`}>
                <div className="obra-servicio__texto">
                  <span className="obra__num tabular">0{i + 1}</span>
                  <h3 id={`${s.id}-h`}>{s.titulo}</h3>
                  <p className="obra-servicio__sub">{s.subtitulo}</p>
                  <ul className="obra-lista">
                    {s.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
                <div className={`obra-servicio__fotos${"plano" in s ? " obra-servicio__fotos--plano" : ""}`}>
                  {s.fotos.map((f) => (
                    <figure key={f.foto.url} className="obra-servicio__foto">
                      <div className="obra-servicio__marco">
                        <Foto foto={f.foto} alt={f.foto.alt} sizes="(min-width: 1024px) 380px, 50vw" className="frame__img" />
                      </div>
                      {"leyenda" in f ? <figcaption>{f.leyenda}</figcaption> : null}
                    </figure>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section libre ground-inverse" aria-labelledby="ingenieria-h">
        <div className="wrap">
          <div className="obra-ingenieria">
            <div className="obra-ingenieria__texto">
              <h2 id="ingenieria-h">Ingeniería civil y estructural</h2>
              <p className="obra-ingenieria__lead">Obras completas, de la estructura a las redes y la energía.</p>
              <figure className="obra-ingenieria__foto">
                <Foto foto={obra} alt={obra.alt} sizes="(min-width: 1024px) 420px, calc(100vw - 48px)" className="frame__img" />
              </figure>
            </div>
            <ul className="obra-ingenieria__lista">
              {ingenieria.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section libre" aria-labelledby="apoyo-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="apoyo-h" className="obra-apoyo-h">Consultoría, mantenimiento e inversión</h2>
            <p>Diseños de ingeniería, interventoría y cuidado de tus espacios después de la obra.</p>
          </div>
          <div className="obra-apoyo">
            {gruposApoyo.map((g) => (
              <article key={g.id} className="servicios__grupo obra-apoyo__grupo" aria-labelledby={`${g.id}-h`}>
                <h3 id={`${g.id}-h`}>{g.titulo}</h3>
                <ul className="obra-lista">
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section libre ground-surface obra-cierre" aria-labelledby="cierre-h">
        <div className="wrap">
          <div className="obra-cierre__texto">
              <h2 id="cierre-h">Diseñamos ideas, construimos posibilidades</h2>
              <p>Cuéntanos qué quieres construir o transformar y te proponemos el camino, con alcance, tiempos y presupuesto claros.</p>
              <div className="btn-row">
                <BotonWhatsApp principal mensaje={mensaje} texto="Cotizar mi proyecto" />
              </div>
          </div>
        </div>
      </section>
    </>
  );
}
