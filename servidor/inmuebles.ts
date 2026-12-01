import { EntradaInmuebleSchema, type Catalogo, type Inmueble } from "../src/data/esquema";
import { esDeLaNube } from "./cloudinary";
import type { Entorno } from "./entorno";
import { ErrorPanel } from "./respuestas";

export function siguienteCodigo(c: Catalogo): string {
  const max = c.inmuebles.reduce((m, i) => Math.max(m, Number(i.codigo.slice(3)) || 0), 0);
  return `EV-${String(max + 1).padStart(3, "0")}`;
}

export function validarEntrada(env: Entorno, slug: string, cuerpo: unknown) {
  const r = EntradaInmuebleSchema.safeParse(cuerpo);
  if (!r.success) {
    throw new ErrorPanel(
      400,
      "Revisa los datos del inmueble",
      r.error.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
    );
  }
  const e = r.data;
  if (e.slug !== slug) throw new ErrorPanel(400, "La dirección del inmueble no coincide");
  for (const f of e.fotos) if (!esDeLaNube(env, f.url, "image")) throw new ErrorPanel(400, "Hay una foto que no está en la cuenta de Cloudinary de Evolve");
  if (e.video && !esDeLaNube(env, e.video.url, "video")) throw new ErrorPanel(400, "El video no está en la cuenta de Cloudinary de Evolve");
  return e;
}

export function aplicarGuardado(c: Catalogo, entrada: ReturnType<typeof validarEntrada>, correo: string) {
  const i = c.inmuebles.findIndex((x) => x.slug === entrada.slug);
  if (i >= 0) {
    const codigo = c.inmuebles[i].codigo;
    const inmueble: Inmueble = { ...entrada, codigo };
    c.inmuebles[i] = inmueble;
    return { catalogo: c, inmueble, nuevo: false, mensaje: `Panel: actualiza ${codigo} ${entrada.slug}\n\nEditado por ${correo}` };
  }
  const codigo = siguienteCodigo(c);
  const inmueble: Inmueble = { ...entrada, codigo };
  c.inmuebles.push(inmueble);
  return { catalogo: c, inmueble, nuevo: true, mensaje: `Panel: crea ${codigo} ${entrada.slug}\n\nCreado por ${correo}` };
}

export function aplicarEliminacion(c: Catalogo, slug: string, correo: string) {
  const i = c.inmuebles.findIndex((x) => x.slug === slug);
  if (i < 0) throw new ErrorPanel(404, "Ese inmueble ya no existe");
  const [quitado] = c.inmuebles.splice(i, 1);
  if (c.inmuebles.length === 0) throw new ErrorPanel(400, "El sitio necesita al menos un inmueble publicado");
  return { catalogo: c, quitado, mensaje: `Panel: elimina ${quitado.codigo} ${slug}\n\nEliminado por ${correo}` };
}

export function slugValido(slug: string | undefined): slug is string {
  return !!slug && slug.length >= 3 && slug.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}
