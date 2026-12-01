"use client";

import { useRef, useState, type DragEvent } from "react";
import type { FotoInmueble, Inmueble } from "@/data/esquema";
import { ErrorApi, limiteVideo, miniatura, subirArchivo } from "./api";

type Carga = { id: string; nombre: string; progreso: number; error?: string };

type Props = {
  slug: string;
  fotos: FotoInmueble[];
  portada: number;
  video: Inmueble["video"];
  errores: Set<string>;
  alCambiar: (fotos: FotoInmueble[], portada: number) => void;
  alAgregar: (foto: FotoInmueble) => void;
  alCambiarVideo: (v: Inmueble["video"]) => void;
  alOcupado: (cambio: 1 | -1) => void;
};

const tiposFoto = "image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif";
const tiposVideo = "video/mp4,video/quicktime,video/webm,video/x-m4v";

export function Fotos({ slug, fotos, portada, video, errores, alCambiar, alAgregar, alCambiarVideo, alOcupado }: Props) {
  const [cargas, setCargas] = useState<Carga[]>([]);
  const [arrastrando, setArrastrando] = useState(false);
  const [errorVideo, setErrorVideo] = useState<string | null>(null);
  const [progresoVideo, setProgresoVideo] = useState<number | null>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const entradaVideo = useRef<HTMLInputElement>(null);

  async function subir(lista: FileList | File[]) {
    const archivos = [...lista].filter((a) => a.type.startsWith("image/") || /\.(heic|heif)$/i.test(a.name));
    if (!archivos.length) return;
    const nuevas: Carga[] = archivos.map((a, i) => ({ id: `${Date.now()}-${i}-${a.name}`, nombre: a.name, progreso: 0 }));
    setCargas((c) => [...c.filter((x) => !x.error), ...nuevas]);
    alOcupado(1);
    const cola = archivos.map((a, i) => ({ a, carga: nuevas[i] }));
    const trabajador = async () => {
      for (let t = cola.shift(); t; t = cola.shift()) {
        const { a, carga } = t;
        try {
          const r = await subirArchivo(slug, a, "image", (p) => setCargas((c) => c.map((x) => (x.id === carga.id ? { ...x, progreso: p } : x))));
          alAgregar({ url: r.url, width: r.width, height: r.height, alt: "" });
          setCargas((c) => c.filter((x) => x.id !== carga.id));
        } catch (e) {
          const mensaje = e instanceof ErrorApi ? e.message : `No se pudo subir ${a.name}`;
          setCargas((c) => c.map((x) => (x.id === carga.id ? { ...x, error: mensaje } : x)));
        }
      }
    };
    await Promise.all([trabajador(), trabajador(), trabajador()]);
    alOcupado(-1);
  }

  async function subirVideo(archivo: File | undefined) {
    if (!archivo) return;
    setErrorVideo(null);
    if (archivo.size > limiteVideo) {
      setErrorVideo("El video pesa más de 100 MB. Recórtalo o súbelo a YouTube.");
      return;
    }
    setProgresoVideo(0);
    alOcupado(1);
    try {
      const r = await subirArchivo(slug, archivo, "video", setProgresoVideo);
      alCambiarVideo({ url: r.url, width: r.width, height: r.height });
    } catch (e) {
      setErrorVideo(e instanceof ErrorApi ? e.message : "No se pudo subir el video");
    } finally {
      setProgresoVideo(null);
      alOcupado(-1);
    }
  }

  function mover(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= fotos.length) return;
    const n = [...fotos];
    [n[i], n[j]] = [n[j], n[i]];
    const p = portada === i ? j : portada === j ? i : portada;
    alCambiar(n, p);
  }

  function quitar(i: number) {
    const n = fotos.filter((_, k) => k !== i);
    const p = portada === i ? 0 : portada > i ? portada - 1 : portada;
    alCambiar(n, Math.min(p, Math.max(0, n.length - 1)));
  }

  function soltar(e: DragEvent) {
    e.preventDefault();
    setArrastrando(false);
    if (e.dataTransfer.files.length) void subir(e.dataTransfer.files);
  }

  return (
    <div className="pfotos">
      <div
        className={`pfotos__zona${arrastrando ? " pfotos__zona--activa" : ""}${errores.has("fotos") ? " pfotos__zona--error" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={soltar}
      >
        <p>
          <strong>Arrastra aquí las fotos</strong> o
        </p>
        <button type="button" className="btn btn--secondary" onClick={() => entrada.current?.click()} disabled={!slug}>
          Elegir fotos
        </button>
        <p className="pfotos__nota">JPG, PNG, WebP o HEIC. Se reducen a 2400 px antes de subirlas a Cloudinary.</p>
        <input
          ref={entrada}
          type="file"
          accept={tiposFoto}
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) void subir(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {cargas.length ? (
        <ul className="pfotos__cargas" aria-live="polite">
          {cargas.map((c) => (
            <li key={c.id} className={c.error ? "pfotos__carga pfotos__carga--error" : "pfotos__carga"}>
              <span>{c.nombre}</span>
              {c.error ? <span>{c.error}</span> : <progress max={1} value={c.progreso} aria-label={`Subiendo ${c.nombre}`} />}
            </li>
          ))}
        </ul>
      ) : null}

      {fotos.length ? (
        <ol className="pfotos__lista">
          {fotos.map((f, i) => (
            <li key={f.url} className={`pfoto${i === portada ? " pfoto--portada" : ""}`}>
              <div className="pfoto__marco">
                <img src={miniatura(f.url)} alt="" loading="lazy" width={320} height={240} />
                <span className="pfoto__num">{i + 1}</span>
                {i === portada ? <span className="pfoto__sello">Portada</span> : null}
              </div>
              <label className={`pfoto__alt${errores.has(`fotos.${i}.alt`) ? " pfoto__alt--error" : ""}`}>
                <span>Qué se ve en la foto</span>
                <input
                  value={f.alt}
                  maxLength={160}
                  placeholder="Ej.: Sala con chimenea y ventanales"
                  onChange={(e) =>
                    alCambiar(
                      fotos.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)),
                      portada,
                    )
                  }
                />
              </label>
              <div className="pfoto__acciones">
                <label className="pfoto__radio">
                  <input type="radio" name="portada" checked={i === portada} onChange={() => alCambiar(fotos, i)} />
                  Portada
                </label>
                <button type="button" className="pboton-icono" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Mover la foto ${i + 1} antes`}>
                  ←
                </button>
                <button type="button" className="pboton-icono" onClick={() => mover(i, 1)} disabled={i === fotos.length - 1} aria-label={`Mover la foto ${i + 1} después`}>
                  →
                </button>
                <button type="button" className="pboton-icono pboton-icono--peligro" onClick={() => quitar(i)} aria-label={`Quitar la foto ${i + 1}`}>
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="pfotos__vacio">Todavía no hay fotos. Sube al menos una.</p>
      )}

      <div className="pvideo">
        <h3>Video (opcional)</h3>
        {video ? (
          <div className="pvideo__actual">
            <video src={video.url.replace("/upload/", "/upload/f_auto,q_auto,w_640/")} controls preload="metadata" width={320} />
            <button type="button" className="btn btn--secondary" onClick={() => alCambiarVideo(null)}>
              Quitar video
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="btn btn--secondary" onClick={() => entradaVideo.current?.click()} disabled={!slug || progresoVideo !== null}>
              Subir video
            </button>
            <p className="pfotos__nota">MP4 o MOV de máximo 100 MB.</p>
          </>
        )}
        {progresoVideo !== null ? <progress max={1} value={progresoVideo} aria-label="Subiendo el video" /> : null}
        {errorVideo ? <p className="perror">{errorVideo}</p> : null}
        <input
          ref={entradaVideo}
          type="file"
          accept={tiposVideo}
          hidden
          onChange={(e) => {
            void subirVideo(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
