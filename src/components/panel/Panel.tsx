"use client";

import { useEffect, useMemo, useState } from "react";
import type { Inmueble } from "@/data/esquema";
import { api, ErrorApi, miniatura, type Sesion } from "./api";
import { Editor } from "./Editor";

type Vista = { tipo: "lista" } | { tipo: "editar"; inmueble: Inmueble | null };

const nombreEstado: Record<Inmueble["estado"], string> = { disponible: "Disponible", vendida: "Vendido o arrendado" };

export function Panel() {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [inmuebles, setInmuebles] = useState<Inmueble[] | null>(null);
  const [falla, setFalla] = useState<ErrorApi | null>(null);
  const [vista, setVista] = useState<Vista>({ tipo: "lista" });
  const [aviso, setAviso] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<"todos" | Inmueble["estado"]>("todos");

  useEffect(() => {
    let vigente = true;
    Promise.all([api.sesion(), api.listar()])
      .then(([s, l]) => {
        if (!vigente) return;
        setSesion(s);
        setInmuebles(l.inmuebles);
      })
      .catch((e: unknown) => vigente && setFalla(e instanceof ErrorApi ? e : new ErrorApi(0, "No se pudo cargar el panel")));
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [vista]);

  const slugs = useMemo(() => new Set((inmuebles ?? []).map((i) => i.slug)), [inmuebles]);

  const visibles = useMemo(() => {
    const q = busqueda.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    return (inmuebles ?? [])
      .filter((i) => filtro === "todos" || i.estado === filtro)
      .filter((i) => (!q ? true : `${i.codigo} ${i.titulo} ${i.ciudad ?? ""} ${i.sector ?? ""}`.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().includes(q)))
      .sort((a, b) => b.codigo.localeCompare(a.codigo));
  }, [inmuebles, busqueda, filtro]);

  if (falla) {
    const titulo = falla.estado === 401 ? "La sesión venció" : falla.estado === 403 ? "Sin permiso" : falla.estado === 503 ? "El panel no está listo" : "No se pudo cargar";
    return (
      <div className="pestado">
        <h1>{titulo}</h1>
        <p>{falla.message}</p>
        <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
          Recargar
        </button>
      </div>
    );
  }

  if (!sesion || !inmuebles) {
    return (
      <div className="pestado" aria-busy="true">
        <p>Cargando el panel…</p>
      </div>
    );
  }

  return (
    <div className="ppanel">
      <header className="pbarra">
        <a href="/panel" className="pbarra__marca" onClick={(e) => (e.preventDefault(), setVista({ tipo: "lista" }))}>
          <img src="/marca/evolve-logo-480.png" alt="Evolve" width={113} height={53} />
          <span>Panel</span>
        </a>
        <div className="pbarra__sesion">
          <span>{sesion.correo}</span>
          <a className="plink" href="/cdn-cgi/access/logout">
            Cerrar sesión
          </a>
        </div>
      </header>

      <main className="pcontenido">
        <div>
          {aviso ? (
            <div className="paviso paviso--ok" role="status">
              <span>{aviso}</span>
              <button type="button" className="pboton-icono" aria-label="Cerrar aviso" onClick={() => setAviso(null)}>
                ✕
              </button>
            </div>
          ) : null}

          {vista.tipo === "editar" ? (
            <Editor
              key={vista.inmueble?.slug ?? "nuevo"}
              inmueble={vista.inmueble}
              slugsUsados={slugs}
              alSalir={() => setVista({ tipo: "lista" })}
              alGuardar={(i, nuevo) => {
                setInmuebles((l) => (nuevo ? [...(l ?? []), i] : (l ?? []).map((x) => (x.slug === i.slug ? i : x))));
                setAviso(`${nuevo ? "Publicado" : "Guardado"}: ${i.codigo} ${i.titulo}. El sitio se actualiza en uno o dos minutos.`);
                setVista({ tipo: "lista" });
              }}
              alEliminar={(slug) => {
                setInmuebles((l) => (l ?? []).filter((x) => x.slug !== slug));
                setAviso("Inmueble eliminado. Desaparece del sitio en uno o dos minutos.");
                setVista({ tipo: "lista" });
              }}
            />
          ) : (
            <section className="plista" aria-labelledby="lista-h">
              <div className="plista__cabeza">
                <div>
                  <h1 id="lista-h">Inmuebles</h1>
                  <p className="pnota">
                    {inmuebles.length} en total · {inmuebles.filter((i) => i.estado === "disponible").length} disponibles
                  </p>
                </div>
                <button type="button" className="btn btn--primary" onClick={() => (setAviso(null), setVista({ tipo: "editar", inmueble: null }))}>
                  + Nuevo inmueble
                </button>
              </div>
              <div className="plista__filtros">
                <label className="pcampo">
                  <span>Buscar</span>
                  <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Código, título o ciudad" />
                </label>
                <label className="pcampo">
                  <span>Estado</span>
                  <select value={filtro} onChange={(e) => setFiltro(e.target.value as typeof filtro)}>
                    <option value="todos">Todos</option>
                    <option value="disponible">Disponibles</option>
                    <option value="vendida">Vendidos o arrendados</option>
                  </select>
                </label>
              </div>
              {visibles.length ? (
                <ul className="plista__items">
                  {visibles.map((i) => (
                    <li key={i.slug}>
                      <button type="button" className="pitem" onClick={() => (setAviso(null), setVista({ tipo: "editar", inmueble: i }))}>
                        <img src={miniatura(i.fotos[i.portada].url, 240)} alt="" width={120} height={90} loading="lazy" />
                        <span className="pitem__texto">
                          <span className="pitem__codigo">{i.codigo}</span>
                          <strong>{i.titulo}</strong>
                          <span className="pnota">{[i.ciudad, i.operacion === "venta" ? "Venta" : "Arriendo", `${i.fotos.length} fotos`].filter(Boolean).join(" · ")}</span>
                        </span>
                        <span className={`pestado-chip pestado-chip--${i.estado}`}>{nombreEstado[i.estado]}</span>
                        {i.destacada ? <span className="pestado-chip">Destacado</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pnota">No hay inmuebles con ese filtro.</p>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
