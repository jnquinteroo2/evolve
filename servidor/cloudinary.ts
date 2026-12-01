import type { Entorno } from "./entorno";
import { ErrorPanel } from "./respuestas";

export type TipoMedio = "image" | "video";

const formatos: Record<TipoMedio, string> = {
  image: "jpg,jpeg,png,webp,avif,heic,heif",
  video: "mp4,mov,m4v,webm",
};

async function sha1Hex(texto: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(texto));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function firmarParametros(parametros: Record<string, string>, secreto: string): Promise<string> {
  const cadena = Object.keys(parametros)
    .filter((k) => parametros[k] !== "")
    .sort()
    .map((k) => `${k}=${parametros[k]}`)
    .join("&");
  return sha1Hex(cadena + secreto);
}

function nombreNube(env: Entorno) {
  const n = env.CLOUDINARY_CLOUD_NAME.trim();
  if (!/^[a-z0-9_-]+$/.test(n)) throw new ErrorPanel(503, "CLOUDINARY_CLOUD_NAME no es válido");
  return n;
}

export function aleatorio(): string {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function firmaSubida(env: Entorno, slug: string, tipo: TipoMedio, ahora = Date.now(), id = aleatorio()) {
  const nube = nombreNube(env);
  const parametros: Record<string, string> = {
    timestamp: String(Math.floor(ahora / 1000)),
    public_id: `evolve/inmuebles/${slug}/${tipo === "image" ? "foto" : "video"}-${id}`,
    asset_folder: `Evolve/Inmuebles/${slug}`,
    allowed_formats: formatos[tipo],
    overwrite: "false",
    tags: `evolve,panel,${slug}`,
  };
  if (tipo === "image") parametros.transformation = "c_limit,w_2400,h_2400";
  const signature = await firmarParametros(parametros, env.CLOUDINARY_API_SECRET.trim());
  return {
    url: `https://api.cloudinary.com/v1_1/${nube}/${tipo}/upload`,
    campos: { ...parametros, api_key: env.CLOUDINARY_API_KEY.trim(), signature },
  };
}

export function esDeLaNube(env: Entorno, url: string, tipo: TipoMedio): boolean {
  return url.startsWith(`https://res.cloudinary.com/${nombreNube(env)}/${tipo}/upload/`);
}
