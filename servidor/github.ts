import { CatalogoSchema, type Catalogo } from "../src/data/esquema";
import { rutaDatos, type Entorno } from "./entorno";
import { ErrorPanel } from "./respuestas";

type Archivo = { catalogo: Catalogo; sha: string };

function base(env: Entorno) {
  const repo = env.GITHUB_REPO.trim();
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new ErrorPanel(503, "GITHUB_REPO no es válido");
  return `https://api.github.com/repos/${repo}/contents/${rutaDatos}`;
}

function rama(env: Entorno) {
  return (env.GITHUB_BRANCH ?? "main").trim() || "main";
}

function cabeceras(env: Entorno): HeadersInit {
  return {
    Authorization: `Bearer ${env.GITHUB_TOKEN.trim()}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "panel-evolve",
  };
}

function aBase64(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let binario = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binario);
}

function deBase64(b64: string): string {
  const binario = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function leerCatalogo(env: Entorno, f: typeof fetch = fetch): Promise<Archivo> {
  const r = await f(`${base(env)}?ref=${encodeURIComponent(rama(env))}`, { headers: cabeceras(env) });
  if (r.status === 401 || r.status === 403) throw new ErrorPanel(503, "El token de GitHub no tiene acceso al repositorio");
  if (!r.ok) throw new ErrorPanel(502, `GitHub respondió ${r.status} al leer los inmuebles`);
  const j = (await r.json()) as { content?: string; sha?: string; encoding?: string };
  if (!j.sha || !j.content || j.encoding !== "base64") throw new ErrorPanel(502, "GitHub devolvió el archivo de inmuebles en un formato inesperado");
  const datos = CatalogoSchema.safeParse(JSON.parse(deBase64(j.content)));
  if (!datos.success) throw new ErrorPanel(500, "El archivo de inmuebles en GitHub no es válido");
  return { catalogo: datos.data, sha: j.sha };
}

export async function escribirCatalogo(
  env: Entorno,
  catalogo: Catalogo,
  sha: string,
  mensaje: string,
  correo: string,
  f: typeof fetch = fetch,
): Promise<string> {
  const valido = CatalogoSchema.parse(catalogo);
  const r = await f(base(env), {
    method: "PUT",
    headers: { ...cabeceras(env), "Content-Type": "application/json" },
    body: JSON.stringify({
      message: mensaje,
      content: aBase64(JSON.stringify(valido, null, 2) + "\n"),
      sha,
      branch: rama(env),
      author: { name: "Panel Evolve", email: correo },
      committer: { name: "Panel Evolve", email: correo },
    }),
  });
  if (r.status === 409 || r.status === 422) throw new ErrorPanel(409, "conflicto");
  if (r.status === 401 || r.status === 403) throw new ErrorPanel(503, "El token de GitHub no puede escribir en el repositorio");
  if (!r.ok) throw new ErrorPanel(502, `GitHub respondió ${r.status} al guardar`);
  const j = (await r.json()) as { commit?: { sha?: string } };
  return j.commit?.sha ?? "";
}

export async function modificarCatalogo(
  env: Entorno,
  cambio: (c: Catalogo) => { catalogo: Catalogo; mensaje: string },
  correo: string,
  f: typeof fetch = fetch,
): Promise<{ catalogo: Catalogo; commit: string }> {
  for (let intento = 0; intento < 3; intento++) {
    const actual = await leerCatalogo(env, f);
    const { catalogo, mensaje } = cambio(structuredClone(actual.catalogo));
    try {
      const commit = await escribirCatalogo(env, catalogo, actual.sha, mensaje, correo, f);
      return { catalogo, commit };
    } catch (e) {
      if (e instanceof ErrorPanel && e.estado === 409 && intento < 2) continue;
      if (e instanceof ErrorPanel && e.estado === 409) throw new ErrorPanel(409, "Otra persona guardó cambios al mismo tiempo. Intenta de nuevo.");
      throw e;
    }
  }
  throw new ErrorPanel(409, "No se pudo guardar. Intenta de nuevo.");
}
