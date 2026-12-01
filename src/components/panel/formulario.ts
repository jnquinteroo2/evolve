import { EntradaInmuebleSchema, type EntradaInmueble, type FotoInmueble, type Inmueble } from "@/data/esquema";
import type { DetalleError } from "./api";

export type Formulario = {
  slug: string;
  codigo: string | null;
  titulo: string;
  resumen: string;
  operacion: Inmueble["operacion"];
  categoria: Inmueble["categoria"];
  estado: Inmueble["estado"];
  ciudad: string;
  sector: string;
  departamento: string;
  conPrecio: boolean;
  precioValor: string;
  precioModalidad: "total" | "desde-mensual";
  precioNegociable: boolean;
  precioMasIva: boolean;
  datosClave: { etiqueta: string; valor: string }[];
  descripcion: string;
  detalles: string;
  perfiles: Inmueble["perfiles"];
  destacada: boolean;
  prioridad: string;
  portada: number;
  fotos: FotoInmueble[];
  video: Inmueble["video"];
};

export function perfilPorCategoria(c: Inmueble["categoria"]): Inmueble["perfiles"] {
  if (c === "bodega" || c === "local") return ["empresa"];
  if (c === "edificio") return ["invertir"];
  return ["vivir"];
}

export function formularioNuevo(): Formulario {
  return {
    slug: "",
    codigo: null,
    titulo: "",
    resumen: "",
    operacion: "venta",
    categoria: "casa",
    estado: "disponible",
    ciudad: "",
    sector: "",
    departamento: "Cundinamarca",
    conPrecio: false,
    precioValor: "",
    precioModalidad: "total",
    precioNegociable: false,
    precioMasIva: false,
    datosClave: [
      { etiqueta: "Área", valor: "" },
      { etiqueta: "Habitaciones", valor: "" },
      { etiqueta: "Baños", valor: "" },
    ],
    descripcion: "",
    detalles: "",
    perfiles: ["vivir"],
    destacada: false,
    prioridad: "100",
    portada: 0,
    fotos: [],
    video: null,
  };
}

export function formularioDe(i: Inmueble): Formulario {
  return {
    slug: i.slug,
    codigo: i.codigo,
    titulo: i.titulo,
    resumen: i.resumen,
    operacion: i.operacion,
    categoria: i.categoria,
    estado: i.estado,
    ciudad: i.ciudad ?? "",
    sector: i.sector ?? "",
    departamento: i.departamento ?? "",
    conPrecio: !!i.precio,
    precioValor: i.precio ? String(i.precio.valor) : "",
    precioModalidad: i.precio?.modalidad ?? "total",
    precioNegociable: i.precio?.negociable ?? false,
    precioMasIva: i.precio?.masIva ?? false,
    datosClave: i.datosClave.map((d) => ({ ...d })),
    descripcion: i.descripcion.join("\n\n"),
    detalles: i.detalles.join("\n"),
    perfiles: [...i.perfiles],
    destacada: i.destacada,
    prioridad: String(i.prioridad),
    portada: i.portada,
    fotos: i.fotos.map((f) => ({ ...f })),
    video: i.video ? { ...i.video } : null,
  };
}

const nulo = (t: string) => (t.trim() ? t.trim() : null);

export function aEntrada(f: Formulario): unknown {
  const valor = Number(f.precioValor.replace(/[^\d]/g, ""));
  return {
    slug: f.slug,
    titulo: f.titulo.trim(),
    resumen: f.resumen.trim(),
    operacion: f.operacion,
    categoria: f.categoria,
    estado: f.estado,
    ciudad: nulo(f.ciudad),
    sector: nulo(f.sector),
    departamento: nulo(f.departamento),
    precio: f.conPrecio ? { valor, modalidad: f.precioModalidad, negociable: f.precioNegociable, masIva: f.precioMasIva } : null,
    datosClave: f.datosClave.map((d) => ({ etiqueta: d.etiqueta.trim(), valor: d.valor.trim() })).filter((d) => d.etiqueta || d.valor),
    descripcion: f.descripcion
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean),
    detalles: f.detalles
      .split("\n")
      .map((d) => d.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean),
    perfiles: f.perfiles,
    destacada: f.destacada,
    prioridad: f.destacada ? Math.min(999, Math.max(0, Math.round(Number(f.prioridad) || 100))) : 100,
    portada: f.portada,
    fotos: f.fotos.map((x) => ({ ...x, alt: x.alt.trim() })),
    video: f.video,
  };
}

const nombres: Record<string, string> = {
  slug: "Dirección web",
  titulo: "Título",
  resumen: "Resumen",
  ciudad: "Ciudad",
  sector: "Sector",
  departamento: "Departamento",
  precio: "Precio",
  "precio.valor": "Valor del precio",
  datosClave: "Datos clave",
  descripcion: "Descripción",
  detalles: "Detalles",
  perfiles: "Perfiles",
  prioridad: "Orden en el inicio",
  portada: "Portada",
  fotos: "Fotos",
  video: "Video",
};

function nombreCampo(ruta: string) {
  if (nombres[ruta]) return nombres[ruta];
  const m = ruta.match(/^(fotos|datosClave|descripcion|detalles)\.(\d+)(?:\.(\w+))?$/);
  if (m) {
    const n = Number(m[2]) + 1;
    if (m[1] === "fotos") return m[3] === "alt" ? `Descripción de la foto ${n}` : `Foto ${n}`;
    if (m[1] === "datosClave") return m[3] === "valor" ? `Valor del dato clave ${n}` : m[3] === "etiqueta" ? `Nombre del dato clave ${n}` : `Dato clave ${n}`;
    if (m[1] === "descripcion") return `Párrafo ${n} de la descripción`;
    return `Detalle ${n}`;
  }
  return nombres[ruta.split(".")[0]] ?? ruta;
}

function traducir(mensaje: string, codigo: string, minimo?: unknown, maximo?: unknown) {
  if (codigo === "too_small") return minimo === 1 ? "es obligatorio" : `necesita al menos ${minimo}`;
  if (codigo === "too_big") return `admite máximo ${maximo}`;
  if (codigo === "invalid_format" || codigo === "invalid_string") return "tiene un formato no válido";
  return mensaje;
}

export function validar(f: Formulario): { entrada?: EntradaInmueble; errores: DetalleError[] } {
  const errores: DetalleError[] = [];
  if (!f.titulo.trim()) errores.push({ campo: "titulo", mensaje: "Título: es obligatorio" });
  if (f.conPrecio && !(Number(f.precioValor.replace(/[^\d]/g, "")) > 0)) errores.push({ campo: "precio.valor", mensaje: "Valor del precio: escribe un número mayor que cero" });
  f.fotos.forEach((x, i) => !x.alt.trim() && errores.push({ campo: `fotos.${i}.alt`, mensaje: `Descripción de la foto ${i + 1}: describe qué se ve en la foto` }));
  const r = EntradaInmuebleSchema.safeParse(aEntrada(f));
  if (!r.success) {
    for (const i of r.error.issues) {
      const campo = i.path.join(".");
      if (errores.some((e) => e.campo === campo)) continue;
      if (campo === "slug" && !f.titulo.trim()) continue;
      if (campo === "portada" && !f.fotos.length) continue;
      if (campo === "fotos" && i.code === "too_small") {
        errores.push({ campo, mensaje: "Fotos: sube al menos una foto" });
        continue;
      }
      const extra = i as unknown as { minimum?: unknown; maximum?: unknown };
      errores.push({ campo, mensaje: `${nombreCampo(campo)}: ${traducir(i.message, i.code, extra.minimum, extra.maximum)}` });
    }
  }
  return errores.length ? { errores } : { entrada: r.data, errores };
}

export function traducirDetalles(d: DetalleError[]): DetalleError[] {
  return d.map((x) => ({ campo: x.campo, mensaje: `${nombreCampo(x.campo)}: ${x.mensaje}` }));
}
