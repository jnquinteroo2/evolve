"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { categorias, operaciones, perfiles as listaPerfiles, type Inmueble } from "@/data/esquema";
import { api, crearSlug, ErrorApi, type DetalleError } from "./api";
import { Fotos } from "./Fotos";
import { formularioDe, formularioNuevo, perfilPorCategoria, traducirDetalles, validar, type Formulario } from "./formulario";

const nombreCategoria: Record<Inmueble["categoria"], string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  bodega: "Bodega",
  local: "Local",
  lote: "Lote",
  edificio: "Edificio",
};
const nombrePerfil: Record<Inmueble["perfiles"][number], string> = { vivir: "Para vivir", invertir: "Para invertir", empresa: "Para empresa" };

type Props = {
  inmueble: Inmueble | null;
  slugsUsados: Set<string>;
  alSalir: () => void;
  alGuardar: (i: Inmueble, nuevo: boolean) => void;
  alEliminar: (slug: string) => void;
};

export function Editor({ inmueble, slugsUsados, alSalir, alGuardar, alEliminar }: Props) {
  const inicial = useMemo(() => (inmueble ? formularioDe(inmueble) : formularioNuevo()), [inmueble]);
  const [f, setF] = useState<Formulario>(inicial);
  const [errores, setErrores] = useState<DetalleError[]>([]);
  const [estado, setEstado] = useState<"listo" | "guardando" | "eliminando">("listo");
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(0);
  const [slugTocado, setSlugTocado] = useState(false);
  const resumenErrores = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const esNuevo = !inmueble;
  const cambiado = JSON.stringify(f) !== JSON.stringify(inicial);
  const conError = new Set(errores.map((e) => e.campo));

  useEffect(() => {
    if (!cambiado) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [cambiado]);

  const poner = <K extends keyof Formulario>(k: K, v: Formulario[K]) => setF((x) => ({ ...x, [k]: v }));

  function cambiarTitulo(t: string) {
    setF((x) => ({ ...x, titulo: t, slug: esNuevo && !slugTocado ? (t.trim() ? crearSlug(t, slugsUsados) : "") : x.slug }));
  }

  function cambiarCategoria(c: Inmueble["categoria"]) {
    setF((x) => ({ ...x, categoria: c, perfiles: esNuevo ? perfilPorCategoria(c) : x.perfiles }));
  }

  function alternarPerfil(p: Inmueble["perfiles"][number]) {
    setF((x) => ({ ...x, perfiles: x.perfiles.includes(p) ? x.perfiles.filter((y) => y !== p) : [...x.perfiles, p] }));
  }

  async function guardar() {
    setMensaje(null);
    if (subiendo) {
      setErrores([{ campo: "fotos", mensaje: "Espera a que terminen de subir las fotos" }]);
      return;
    }
    if (esNuevo && slugsUsados.has(f.slug)) {
      setErrores([{ campo: "slug", mensaje: "Dirección web: ya existe un inmueble con esa dirección" }]);
      return;
    }
    const v = validar(f);
    if (!v.entrada) {
      setErrores(v.errores);
      requestAnimationFrame(() => resumenErrores.current?.focus());
      return;
    }
    setErrores([]);
    setEstado("guardando");
    try {
      const r = await api.guardar(v.entrada);
      alGuardar(r.inmueble, r.nuevo);
    } catch (e) {
      const err = e instanceof ErrorApi ? e : new ErrorApi(0, "No se pudo guardar");
      setErrores(err.detalles.length ? traducirDetalles(err.detalles) : [{ campo: "", mensaje: err.message }]);
      requestAnimationFrame(() => resumenErrores.current?.focus());
      setEstado("listo");
    }
  }

  async function eliminar() {
    if (!inmueble) return;
    dialogo.current?.close();
    setEstado("eliminando");
    try {
      await api.eliminar(inmueble.slug);
      alEliminar(inmueble.slug);
    } catch (e) {
      setMensaje(e instanceof ErrorApi ? e.message : "No se pudo eliminar");
      setEstado("listo");
    }
  }

  function salir() {
    if (cambiado && !window.confirm("Tienes cambios sin guardar. ¿Salir sin guardarlos?")) return;
    alSalir();
  }

  const clase = (campo: string) => (conError.has(campo) ? "pcampo pcampo--error" : "pcampo");
  const ocupado = estado !== "listo";

  return (
    <form
      className="peditor"
      onSubmit={(e) => {
        e.preventDefault();
        void guardar();
      }}
      noValidate
    >
      <header className="peditor__cabeza">
        <button type="button" className="plink" onClick={salir}>
          ← Volver a la lista
        </button>
        <h1>{esNuevo ? "Nuevo inmueble" : `Editar ${inmueble.codigo}`}</h1>
        {!esNuevo ? (
          <a className="plink" href={`/propiedades/${inmueble.slug}`} target="_blank" rel="noopener">
            Ver en el sitio ↗
          </a>
        ) : null}
      </header>

      {errores.length ? (
        <div className="paviso paviso--error" role="alert" tabIndex={-1} ref={resumenErrores}>
          <strong>No se guardó. Corrige esto:</strong>
          <ul>
            {errores.map((e, i) => (
              <li key={i}>{e.mensaje}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {mensaje ? (
        <div className="paviso paviso--error" role="alert">
          {mensaje}
        </div>
      ) : null}

      <section className="pbloque" aria-labelledby="b-basico">
        <h2 id="b-basico">Lo básico</h2>
        <label className={clase("titulo")}>
          <span>Título</span>
          <input value={f.titulo} maxLength={120} onChange={(e) => cambiarTitulo(e.target.value)} placeholder="Ej.: Casa campestre en Cajicá" required />
        </label>
        <label className={clase("slug")}>
          <span>Dirección web</span>
          <div className="pslug">
            <span>evolveinm.com/propiedades/</span>
            <input
              value={f.slug}
              maxLength={80}
              readOnly={!esNuevo}
              onChange={(e) => {
                setSlugTocado(true);
                poner("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
              }}
            />
          </div>
          <small>{esNuevo ? "Se arma sola con el título. No se puede cambiar después de guardar." : "No se puede cambiar para no romper enlaces ya compartidos."}</small>
        </label>
        <label className={clase("resumen")}>
          <span>Resumen para las tarjetas y Google</span>
          <textarea rows={2} value={f.resumen} maxLength={160} onChange={(e) => poner("resumen", e.target.value)} />
          <small>{f.resumen.length}/160 caracteres</small>
        </label>
        <div className="pfila pfila--3">
          <label className="pcampo">
            <span>Operación</span>
            <select value={f.operacion} onChange={(e) => poner("operacion", e.target.value as Formulario["operacion"])}>
              {operaciones.map((o) => (
                <option key={o} value={o}>
                  {o === "venta" ? "Venta" : "Arriendo"}
                </option>
              ))}
            </select>
          </label>
          <label className="pcampo">
            <span>Tipo</span>
            <select value={f.categoria} onChange={(e) => cambiarCategoria(e.target.value as Formulario["categoria"])}>
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {nombreCategoria[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="pcampo">
            <span>Estado</span>
            <select value={f.estado} onChange={(e) => poner("estado", e.target.value as Formulario["estado"])}>
              <option value="disponible">Disponible</option>
              <option value="vendida">Vendido o arrendado</option>
            </select>
          </label>
        </div>
      </section>

      <section className="pbloque" aria-labelledby="b-ubicacion">
        <h2 id="b-ubicacion">Ubicación</h2>
        <div className="pfila pfila--3">
          <label className={clase("ciudad")}>
            <span>Ciudad o municipio</span>
            <input value={f.ciudad} maxLength={60} onChange={(e) => poner("ciudad", e.target.value)} placeholder="Ej.: Funza" />
          </label>
          <label className={clase("sector")}>
            <span>Sector o barrio (opcional)</span>
            <input value={f.sector} maxLength={80} onChange={(e) => poner("sector", e.target.value)} />
          </label>
          <label className={clase("departamento")}>
            <span>Departamento</span>
            <input value={f.departamento} maxLength={60} onChange={(e) => poner("departamento", e.target.value)} />
          </label>
        </div>
      </section>

      <section className="pbloque" aria-labelledby="b-precio">
        <h2 id="b-precio">Precio</h2>
        <label className="pcheck">
          <input type="checkbox" checked={f.conPrecio} onChange={(e) => poner("conPrecio", e.target.checked)} />
          Mostrar el precio en el sitio
        </label>
        {f.conPrecio ? (
          <div className="pfila pfila--2">
            <label className={clase("precio.valor")}>
              <span>Valor en pesos</span>
              <input
                inputMode="numeric"
                value={f.precioValor ? Number(f.precioValor.replace(/[^\d]/g, "") || 0).toLocaleString("es-CO") : ""}
                onChange={(e) => poner("precioValor", e.target.value.replace(/[^\d]/g, "").slice(0, 13))}
                placeholder="Ej.: 850.000.000"
              />
            </label>
            <label className="pcampo">
              <span>Cómo se muestra</span>
              <select value={f.precioModalidad} onChange={(e) => poner("precioModalidad", e.target.value as Formulario["precioModalidad"])}>
                <option value="total">Precio total</option>
                <option value="desde-mensual">Desde, por mes</option>
              </select>
            </label>
            <label className="pcheck">
              <input type="checkbox" checked={f.precioNegociable} onChange={(e) => poner("precioNegociable", e.target.checked)} />
              Negociable
            </label>
            <label className="pcheck">
              <input type="checkbox" checked={f.precioMasIva} onChange={(e) => poner("precioMasIva", e.target.checked)} />
              Más IVA
            </label>
          </div>
        ) : (
          <p className="pnota">Si no se muestra, el sitio dice «Precio a consultar».</p>
        )}
      </section>

      <section className="pbloque" aria-labelledby="b-datos">
        <h2 id="b-datos">Datos clave</h2>
        <p className="pnota">Aparecen como cifras destacadas en la ficha. Ej.: Área → 350 m².</p>
        <ul className="pdatos">
          {f.datosClave.map((d, i) => (
            <li key={i} className={conError.has(`datosClave.${i}.etiqueta`) || conError.has(`datosClave.${i}.valor`) ? "pdato pdato--error" : "pdato"}>
              <input
                aria-label={`Nombre del dato ${i + 1}`}
                value={d.etiqueta}
                maxLength={40}
                placeholder="Nombre"
                onChange={(e) =>
                  poner(
                    "datosClave",
                    f.datosClave.map((x, k) => (k === i ? { ...x, etiqueta: e.target.value } : x)),
                  )
                }
              />
              <input
                aria-label={`Valor del dato ${i + 1}`}
                value={d.valor}
                maxLength={60}
                placeholder="Valor"
                onChange={(e) =>
                  poner(
                    "datosClave",
                    f.datosClave.map((x, k) => (k === i ? { ...x, valor: e.target.value } : x)),
                  )
                }
              />
              <button
                type="button"
                className="pboton-icono pboton-icono--peligro"
                aria-label={`Quitar el dato ${i + 1}`}
                onClick={() =>
                  poner(
                    "datosClave",
                    f.datosClave.filter((_, k) => k !== i),
                  )
                }
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        {f.datosClave.length < 12 ? (
          <button type="button" className="btn btn--secondary" onClick={() => poner("datosClave", [...f.datosClave, { etiqueta: "", valor: "" }])}>
            Agregar dato
          </button>
        ) : null}
      </section>

      <section className="pbloque" aria-labelledby="b-texto">
        <h2 id="b-texto">Descripción</h2>
        <label className={clase("descripcion")}>
          <span>Descripción</span>
          <textarea rows={7} value={f.descripcion} onChange={(e) => poner("descripcion", e.target.value)} />
          <small>Deja una línea en blanco entre párrafos.</small>
        </label>
        <label className={clase("detalles")}>
          <span>Detalles y acabados (opcional)</span>
          <textarea rows={6} value={f.detalles} onChange={(e) => poner("detalles", e.target.value)} placeholder={"Un detalle por línea\nEj.: Chimenea en la sala"} />
          <small>Un detalle por línea. Se muestran como lista.</small>
        </label>
      </section>

      <section className="pbloque" aria-labelledby="b-vitrina">
        <h2 id="b-vitrina">Dónde aparece</h2>
        <fieldset className={conError.has("perfiles") ? "pcampo pcampo--error" : "pcampo"}>
          <legend>Perfiles del buscador del inicio</legend>
          <div className="popciones">
            {listaPerfiles.map((p) => (
              <label key={p} className="pcheck">
                <input type="checkbox" checked={f.perfiles.includes(p)} onChange={() => alternarPerfil(p)} />
                {nombrePerfil[p]}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="pcheck">
          <input type="checkbox" checked={f.destacada} onChange={(e) => poner("destacada", e.target.checked)} />
          Destacar en el inicio
        </label>
        {f.destacada ? (
          <label className="pcampo pcampo--corto">
            <span>Orden entre los destacados</span>
            <input type="number" min={1} max={999} value={f.prioridad} onChange={(e) => poner("prioridad", e.target.value)} />
            <small>1 sale primero. El inicio muestra los 4 primeros disponibles.</small>
          </label>
        ) : null}
      </section>

      <section className="pbloque" aria-labelledby="b-fotos">
        <h2 id="b-fotos">Fotos y video</h2>
        {!f.slug ? <p className="pnota">Escribe primero el título para poder subir fotos.</p> : null}
        <Fotos
          slug={f.slug}
          fotos={f.fotos}
          portada={f.portada}
          video={f.video}
          errores={conError}
          alCambiar={(fotos, portada) => setF((x) => ({ ...x, fotos, portada }))}
          alAgregar={(foto) => setF((x) => ({ ...x, fotos: [...x.fotos, foto] }))}
          alCambiarVideo={(video) => poner("video", video)}
          alOcupado={(c) => setSubiendo((n) => Math.max(0, n + c))}
        />
      </section>

      <footer className="peditor__pie">
        {!esNuevo ? (
          <button type="button" className="pboton-peligro" onClick={() => dialogo.current?.showModal()} disabled={ocupado}>
            Eliminar inmueble
          </button>
        ) : (
          <span />
        )}
        <div className="peditor__guardar">
          <span className="pnota" aria-live="polite">
            {subiendo ? "Subiendo archivos…" : cambiado ? "Hay cambios sin guardar" : "Sin cambios"}
          </span>
          <button type="submit" className="btn btn--primary" disabled={ocupado || !!subiendo}>
            {estado === "guardando" ? "Publicando…" : esNuevo ? "Publicar inmueble" : "Guardar cambios"}
          </button>
        </div>
      </footer>

      {!esNuevo ? (
        <dialog ref={dialogo} className="pdialogo" aria-labelledby="d-eliminar">
          <h2 id="d-eliminar">¿Eliminar {inmueble.titulo}?</h2>
          <p>Desaparece del sitio en uno o dos minutos. Si solo se vendió o se arrendó, mejor cambia el estado a «Vendido o arrendado» para que siga como referencia.</p>
          <div className="pdialogo__botones">
            <button type="button" className="btn btn--secondary" onClick={() => dialogo.current?.close()}>
              Cancelar
            </button>
            <button type="button" className="pboton-peligro" onClick={() => void eliminar()}>
              Sí, eliminar
            </button>
          </div>
        </dialog>
      ) : null}
    </form>
  );
}
