import assert from "node:assert/strict";
import { test } from "node:test";
import { exportJWK, generateKeyPair, SignJWT, createLocalJWKSet } from "jose";
import { verificarAcceso } from "../servidor/acceso";
import { firmarParametros, firmaSubida } from "../servidor/cloudinary";
import { leerCatalogo, modificarCatalogo } from "../servidor/github";
import { aplicarEliminacion, aplicarGuardado, siguienteCodigo, validarEntrada } from "../servidor/inmuebles";
import { ErrorPanel } from "../servidor/respuestas";
import { onRequest as middleware } from "../functions/api/panel/_middleware";
import catalogoReal from "../src/data/inmuebles.json";
import type { Entorno } from "../servidor/entorno";

const env: Entorno = {
  GITHUB_TOKEN: "tok",
  GITHUB_REPO: "jnquinteroo2/evolve",
  CLOUDINARY_CLOUD_NAME: "dvrz5uflr",
  CLOUDINARY_API_KEY: "123",
  CLOUDINARY_API_SECRET: "abcd",
  ACCESS_TEAM_DOMAIN: "evolve.cloudflareaccess.com",
  ACCESS_AUD: "aud-123",
  ADMIN_EMAILS: "admin@evolveinm.com, Otra@Correo.com",
};

const par = generateKeyPair("RS256");
let llaves: ReturnType<typeof createLocalJWKSet>;
test.before(async () => {
  const { publicKey } = await par;
  llaves = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256" }] });
});
async function token(o: { email?: string; aud?: string; iss?: string; exp?: string } = {}) {
  return new SignJWT({ email: o.email ?? "admin@evolveinm.com" })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(o.iss ?? "https://evolve.cloudflareaccess.com")
    .setAudience(o.aud ?? "aud-123")
    .setIssuedAt()
    .setExpirationTime(o.exp ?? "1h")
    .sign((await par).privateKey);
}
const req = (t?: string, cookie = false) =>
  new Request("https://evolveinm.com/api/panel/sesion", { headers: t ? (cookie ? { Cookie: `x=1; CF_Authorization=${t}` } : { "Cf-Access-Jwt-Assertion": t }) : {} });
const estado = async (p: Promise<unknown>) => {
  try {
    await p;
    return 200;
  } catch (e) {
    return e instanceof ErrorPanel ? e.estado : -1;
  }
};

test("acceso: token válido por cabecera y por cookie", async () => {
  assert.equal(await verificarAcceso(req(await token()), env, llaves), "admin@evolveinm.com");
  assert.equal(await verificarAcceso(req(await token({ email: "OTRA@correo.com" }), true), env, llaves), "otra@correo.com");
});

test("acceso: rechaza lo que no corresponde", async () => {
  assert.equal(await estado(verificarAcceso(req(), env, llaves)), 401);
  assert.equal(await estado(verificarAcceso(req(await token({ aud: "otra" })), env, llaves)), 401);
  assert.equal(await estado(verificarAcceso(req(await token({ iss: "https://malo.cloudflareaccess.com" })), env, llaves)), 401);
  assert.equal(await estado(verificarAcceso(req(await token({ exp: "-5m" })), env, llaves)), 401);
  assert.equal(await estado(verificarAcceso(req(await token({ email: "intruso@gmail.com" })), env, llaves)), 403);
  assert.equal(await estado(verificarAcceso(req("basura.basura.basura"), env, llaves)), 401);
  const otra = await generateKeyPair("RS256");
  const falsa = await new SignJWT({ email: "admin@evolveinm.com" }).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuer("https://evolve.cloudflareaccess.com").setAudience("aud-123").setExpirationTime("1h").sign(otra.privateKey);
  assert.equal(await estado(verificarAcceso(req(falsa), env, llaves)), 401);
  const sinFirma = (await token()).split(".").slice(0, 2).join(".") + ".";
  assert.equal(await estado(verificarAcceso(req(sinFirma), env, llaves)), 401);
});

test("cloudinary: firma igual al ejemplo de la documentación", async () => {
  const f = await firmarParametros({ eager: "w_400,h_300,c_pad|w_260,h_200,c_crop", public_id: "sample_image", timestamp: "1315060510" }, "abcd");
  assert.equal(f, "bfd09f95f331f558cbd1320e67aa8d488770583e");
});

test("cloudinary: firma de subida limitada a la carpeta del inmueble", async () => {
  const r = await firmaSubida(env, "casa-nueva", "image", 1_700_000_000_000, "abc123");
  assert.equal(r.url, "https://api.cloudinary.com/v1_1/dvrz5uflr/image/upload");
  assert.equal(r.campos.public_id, "evolve/inmuebles/casa-nueva/foto-abc123");
  assert.equal(r.campos.asset_folder, "Evolve/Inmuebles/casa-nueva");
  assert.equal(r.campos.transformation, "c_limit,w_2400,h_2400");
  assert.ok(!("api_secret" in r.campos));
  assert.ok(!JSON.stringify(r).includes("abcd"));
  const { signature, api_key, ...firmados } = r.campos;
  assert.equal(signature, await firmarParametros(firmados as Record<string, string>, "abcd"));
  const v = await firmaSubida(env, "casa-nueva", "video");
  assert.ok(v.url.endsWith("/video/upload") && !("transformation" in v.campos));
});

const nuevaEntrada = () => ({
  slug: "casa-prueba",
  titulo: "Casa de prueba",
  resumen: "Resumen",
  operacion: "venta",
  categoria: "casa",
  estado: "disponible",
  ciudad: "Funza",
  sector: null,
  departamento: "Cundinamarca",
  precio: { valor: 500000000, modalidad: "total", negociable: true, masIva: false },
  datosClave: [{ etiqueta: "Área", valor: "100 m²" }],
  descripcion: ["Una casa."],
  detalles: [],
  perfiles: ["vivir"],
  destacada: false,
  prioridad: 100,
  portada: 0,
  fotos: [{ url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1/evolve/inmuebles/casa-prueba/foto-1.jpg", width: 100, height: 80, alt: "Fachada" }],
  video: null,
});

test("inmuebles: validación de entrada", () => {
  assert.doesNotThrow(() => validarEntrada(env, "casa-prueba", nuevaEntrada()));
  const casos: [string, (e: ReturnType<typeof nuevaEntrada>) => unknown][] = [
    ["slug distinto", (e) => e],
    ["foto de otra nube", (e) => ({ ...e, fotos: [{ ...e.fotos[0], url: "https://res.cloudinary.com/otra/image/upload/v1/x.jpg" }] })],
    ["foto externa", (e) => ({ ...e, fotos: [{ ...e.fotos[0], url: "https://malo.com/x.jpg" }] })],
    ["javascript en url", (e) => ({ ...e, fotos: [{ ...e.fotos[0], url: "javascript:alert(1)" }] })],
    ["portada fuera", (e) => ({ ...e, portada: 3 })],
    ["campo extra", (e) => ({ ...e, codigo: "EV-999" })],
    ["campo raro", (e) => ({ ...e, __proto__x: 1 })],
    ["titulo vacío", (e) => ({ ...e, titulo: "   " })],
    ["resumen largo", (e) => ({ ...e, resumen: "x".repeat(200) })],
    ["sin perfiles", (e) => ({ ...e, perfiles: [] })],
    ["categoría inventada", (e) => ({ ...e, categoria: "castillo" })],
    ["sin fotos", (e) => ({ ...e, fotos: [] })],
  ];
  for (const [nombre, cambio] of casos) {
    const slug = nombre === "slug distinto" ? "otra-casa" : "casa-prueba";
    assert.throws(() => validarEntrada(env, slug, cambio(nuevaEntrada())), (e: unknown) => e instanceof ErrorPanel && e.estado === 400, nombre);
  }
});

test("inmuebles: crear, editar sin cambiar código y eliminar", () => {
  const c = structuredClone(catalogoReal) as never as Parameters<typeof aplicarGuardado>[0];
  assert.equal(siguienteCodigo(c), "EV-012");
  const e = validarEntrada(env, "casa-prueba", nuevaEntrada());
  const r1 = aplicarGuardado(c, e, "admin@evolveinm.com");
  assert.equal(r1.nuevo, true);
  assert.equal(r1.inmueble.codigo, "EV-012");
  const r2 = aplicarGuardado(c, { ...e, titulo: "Casa editada" }, "admin@evolveinm.com");
  assert.equal(r2.nuevo, false);
  assert.equal(r2.inmueble.codigo, "EV-012");
  assert.equal(c.inmuebles.length, 12);
  const r3 = aplicarEliminacion(c, "casa-prueba", "admin@evolveinm.com");
  assert.equal(r3.quitado.codigo, "EV-012");
  assert.equal(c.inmuebles.length, 11);
  assert.equal(siguienteCodigo(c), "EV-012");
});

function githubFalso(conflictos = 0) {
  let contenido = JSON.stringify(catalogoReal);
  let sha = "sha-1";
  const llamadas: { metodo: string; cuerpo?: Record<string, unknown> }[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    const metodo = init?.method ?? "GET";
    assert.equal((init?.headers as Record<string, string>).Authorization, "Bearer tok");
    assert.ok(String(url).startsWith("https://api.github.com/repos/jnquinteroo2/evolve/contents/src/data/inmuebles.json"));
    if (metodo === "GET") {
      llamadas.push({ metodo });
      return new Response(JSON.stringify({ sha, encoding: "base64", content: Buffer.from(contenido, "utf8").toString("base64") }), { status: 200 });
    }
    const cuerpo = JSON.parse(String(init?.body));
    llamadas.push({ metodo, cuerpo });
    if (conflictos > 0) {
      conflictos--;
      sha = "sha-otro";
      return new Response("{}", { status: 409 });
    }
    assert.equal(cuerpo.sha, sha);
    contenido = Buffer.from(cuerpo.content, "base64").toString("utf8");
    sha = "sha-nuevo";
    return new Response(JSON.stringify({ commit: { sha: "c0ffee" } }), { status: 201 });
  }) as typeof fetch;
  return { f, llamadas, leer: () => JSON.parse(contenido) };
}

test("github: lee, guarda con tildes y reintenta si hay conflicto", async () => {
  const g = githubFalso(1);
  const leido = await leerCatalogo(env, g.f);
  assert.equal(leido.catalogo.inmuebles.length, 11);
  const e = validarEntrada(env, "casa-prueba", { ...nuevaEntrada(), titulo: "Casa en Cajicá con área de 100 m² — ñandú" });
  const r = await modificarCatalogo(env, (c) => aplicarGuardado(c, e, "admin@evolveinm.com"), "admin@evolveinm.com", g.f);
  assert.equal(r.commit, "c0ffee");
  assert.equal(g.llamadas.filter((l) => l.metodo === "PUT").length, 2);
  const guardado = g.leer();
  assert.equal(guardado.inmuebles.at(-1).titulo, "Casa en Cajicá con área de 100 m² — ñandú");
  assert.equal(guardado.inmuebles.length, 12);
  const put = g.llamadas.find((l) => l.metodo === "PUT")!.cuerpo!;
  assert.match(String(put.message), /^Panel: crea EV-012 casa-prueba/);
  assert.deepEqual(put.author, { name: "Panel Evolve", email: "admin@evolveinm.com" });
});

test("github: tras tres conflictos se rinde con 409", async () => {
  const g = githubFalso(5);
  const e = validarEntrada(env, "casa-prueba", nuevaEntrada());
  assert.equal(await estado(modificarCatalogo(env, (c) => aplicarGuardado(c, e, "a@b.co"), "a@b.co", g.f)), 409);
});

function ctx(r: Request, entorno: Partial<Entorno> = env) {
  let siguiente = false;
  return {
    c: { request: r, env: entorno, data: {} as { correo?: string }, next: async () => ((siguiente = true), new Response("ok")), params: {}, waitUntil() {}, passThroughOnException() {}, functionPath: "" } as never,
    llegó: () => siguiente,
  };
}

test("middleware: cierra todo si falta configuración o el origen es otro", async () => {
  const sinConfig = ctx(new Request("https://evolveinm.com/api/panel/sesion"), { ...env, ACCESS_AUD: "" });
  assert.equal((await middleware(sinConfig.c)).status, 503);
  assert.equal(sinConfig.llegó(), false);
  const otroOrigen = ctx(new Request("https://evolveinm.com/api/panel/inmuebles/x", { method: "PUT", headers: { Origin: "https://malo.com" } }));
  assert.equal((await middleware(otroOrigen.c)).status, 403);
  const sinOrigen = ctx(new Request("https://evolveinm.com/api/panel/inmuebles/x", { method: "DELETE" }));
  assert.equal((await middleware(sinOrigen.c)).status, 403);
  const sinToken = ctx(new Request("https://evolveinm.com/api/panel/sesion"));
  const r = await middleware(sinToken.c);
  assert.equal(r.status, 401);
  assert.equal(r.headers.get("Cache-Control"), "no-store");
  assert.equal(sinToken.llegó(), false);
  const metodo = ctx(new Request("https://evolveinm.com/api/panel/sesion", { method: "PATCH" }));
  assert.equal((await middleware(metodo.c)).status, 405);
});
