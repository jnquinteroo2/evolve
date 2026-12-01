import type { EntradaInmueble, Inmueble } from "@/data/esquema";

export type Sesion = { correo: string; nube: string };
export type Listado = { inmuebles: Inmueble[]; siguienteCodigo: string };
export type DetalleError = { campo: string; mensaje: string };

export class ErrorApi extends Error {
  constructor(
    public estado: number,
    mensaje: string,
    public detalles: DetalleError[] = [],
  ) {
    super(mensaje);
  }
}

async function pedir<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(ruta, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    });
  } catch {
    throw new ErrorApi(0, "No se pudo contactar el servidor. Si tienes internet, la sesión pudo vencer: recarga la página.");
  }
  if (r.redirected || (r.headers.get("Content-Type") ?? "").includes("text/html")) {
    throw new ErrorApi(401, "La sesión venció. Recarga la página para volver a entrar.");
  }
  const datos = (await r.json().catch(() => ({}))) as { error?: string; detalles?: DetalleError[] } & T;
  if (!r.ok) throw new ErrorApi(r.status, datos.error ?? `Error ${r.status}`, Array.isArray(datos.detalles) ? datos.detalles : []);
  return datos;
}

export const api = {
  sesion: () => pedir<Sesion>("/api/panel/sesion"),
  listar: () => pedir<Listado>("/api/panel/inmuebles"),
  guardar: (e: EntradaInmueble) =>
    pedir<{ inmueble: Inmueble; nuevo: boolean; commit: string }>(`/api/panel/inmuebles/${encodeURIComponent(e.slug)}`, {
      method: "PUT",
      body: JSON.stringify(e),
    }),
  eliminar: (slug: string) => pedir<{ eliminado: string }>(`/api/panel/inmuebles/${encodeURIComponent(slug)}`, { method: "DELETE" }),
  firma: (slug: string, tipo: "image" | "video") => pedir<{ url: string; campos: Record<string, string> }>("/api/panel/firma", { method: "POST", body: JSON.stringify({ slug, tipo }) }),
};

const ladoMaximo = 2400;

async function comprimir(archivo: File): Promise<Blob> {
  if (!archivo.type.startsWith("image/") || archivo.type === "image/gif") return archivo;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  } catch {
    return archivo;
  }
  const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height));
  if (escala === 1 && archivo.size < 2_500_000 && /jpe?g|webp/.test(archivo.type)) {
    bitmap.close();
    return archivo;
  }
  const ancho = Math.round(bitmap.width * escala);
  const alto = Math.round(bitmap.height * escala);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const c = lienzo.getContext("2d");
  if (!c) {
    bitmap.close();
    return archivo;
  }
  c.imageSmoothingQuality = "high";
  c.drawImage(bitmap, 0, 0, ancho, alto);
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", 0.86));
  return blob && blob.size < archivo.size ? blob : archivo;
}

export type Subido = { url: string; width: number; height: number };

export const limiteVideo = 100 * 1024 * 1024;
export const limiteFoto = 20 * 1024 * 1024;

export async function subirArchivo(slug: string, archivo: File, tipo: "image" | "video", progreso: (p: number) => void): Promise<Subido> {
  const cuerpo = tipo === "image" ? await comprimir(archivo) : archivo;
  if (tipo === "video" && cuerpo.size > limiteVideo) throw new ErrorApi(413, "El video pesa más de 100 MB. Recórtalo o súbelo a YouTube.");
  if (tipo === "image" && cuerpo.size > limiteFoto) throw new ErrorApi(413, `La foto ${archivo.name} pesa más de 20 MB.`);
  const { url, campos } = await api.firma(slug, tipo);
  const datos = new FormData();
  for (const [k, v] of Object.entries(campos)) datos.append(k, v);
  datos.append("file", cuerpo, archivo.name.replace(/\.[^.]+$/, "") + (cuerpo === archivo ? (archivo.name.match(/\.[^.]+$/)?.[0] ?? "") : ".jpg"));
  return new Promise<Subido>((ok, falla) => {
    const x = new XMLHttpRequest();
    x.open("POST", url);
    x.upload.onprogress = (e) => e.lengthComputable && progreso(e.loaded / e.total);
    x.onerror = () => falla(new ErrorApi(0, `No se pudo subir ${archivo.name}. Revisa tu conexión.`));
    x.onload = () => {
      let r: { secure_url?: string; width?: number; height?: number; error?: { message?: string } } = {};
      try {
        r = JSON.parse(x.responseText);
      } catch {}
      if (x.status >= 200 && x.status < 300 && r.secure_url && r.width && r.height) ok({ url: r.secure_url, width: r.width, height: r.height });
      else falla(new ErrorApi(x.status, `Cloudinary rechazó ${archivo.name}: ${r.error?.message ?? x.status}`));
    };
    x.send(datos);
  });
}

export function miniatura(url: string, ancho = 320) {
  return url.replace("/upload/", `/upload/c_fill,g_auto,w_${ancho},h_${Math.round(ancho * 0.75)},f_auto,q_auto/`);
}

export function crearSlug(texto: string, existentes: Set<string>) {
  const base =
    texto
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/g, "") || "inmueble";
  let s = base.length >= 3 ? base : `${base}-inmueble`;
  let n = 2;
  while (existentes.has(s)) s = `${base}-${n++}`;
  return s;
}
