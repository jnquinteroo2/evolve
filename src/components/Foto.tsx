import type { CSSProperties } from "react";
import { preload } from "react-dom";
import { srcFoto, type FotoBasica } from "@/lib/medios";

type Props = {
  foto: FotoBasica;
  alt: string;
  sizes: string;
  className?: string;
  prioridad?: boolean;
  fill?: boolean;
  estilo?: Record<string, string>;
  aspecto?: `${number}:${number}`;
};

const anchos = [320, 480, 640, 828, 1080, 1280, 1600, 1920, 2400];

const llenar: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", color: "transparent" };

function urlCon(base: string, ancho: number, aspecto?: string) {
  const ajustes = aspecto ? `c_fill,ar_${aspecto},w_${ancho}` : `c_limit,w_${ancho}`;
  return base.replace(/\/(v\d+\/)/, `/${ajustes}/f_auto/q_auto/$1`);
}

export function fuentesFoto(foto: FotoBasica, aspecto?: string) {
  const base = srcFoto(foto);
  const natural = foto.recorte?.width ?? foto.width;
  const lista = anchos.filter((a) => a < natural);
  lista.push(Math.min(natural, anchos.at(-1)!));
  const srcSet = lista.map((a) => `${urlCon(base, a, aspecto)} ${a}w`).join(", ");
  const src = urlCon(base, lista.find((a) => a >= 1080) ?? lista.at(-1)!, aspecto);
  return { src, srcSet };
}

export function Foto({ foto, alt, sizes, className, prioridad = false, fill = true, estilo, aspecto }: Props) {
  const { src, srcSet } = fuentesFoto(foto, aspecto);
  if (prioridad) preload(src, { as: "image", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high" });
  const clases = [prioridad ? null : "foto", className].filter(Boolean).join(" ") || undefined;
  const estiloFinal = { ...(fill ? llenar : { color: "transparent" }), ...(estilo as CSSProperties | undefined) };
  const imagen = (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      className={clases}
      style={estiloFinal}
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : undefined}
      decoding="async"
      {...(fill ? {} : { width: foto.width, height: foto.height })}
    />
  );
  if (prioridad || !fill) return imagen;
  return (
    <>
      <span className="foto-brillo" aria-hidden="true" />
      {imagen}
    </>
  );
}
