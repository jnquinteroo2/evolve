import { z } from "zod";

export const operaciones = ["venta", "arriendo"] as const;
export const categorias = ["casa", "apartamento", "bodega", "local", "lote", "edificio"] as const;
export const perfiles = ["vivir", "invertir", "empresa"] as const;
export const estados = ["disponible", "vendida"] as const;
export const modalidadesPrecio = ["total", "desde-mensual"] as const;

const urlCloudinary = (tipo: "image" | "video") =>
  z
    .string()
    .max(400)
    .regex(new RegExp(`^https://res\\.cloudinary\\.com/[a-z0-9_-]+/${tipo}/upload/v\\d+/[A-Za-z0-9_./-]+\\.[a-z0-9]{2,5}$`), "Enlace de Cloudinary no válido");

const texto = (max: number) => z.string().trim().min(1).max(max);
const textoOpcional = (max: number) => z.string().trim().max(max).nullable();

export const FotoSchema = z.object({
  url: urlCloudinary("image"),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  alt: texto(160),
  recorte: z
    .object({ x: z.number().int().nonnegative(), y: z.number().int().nonnegative(), width: z.number().int().positive(), height: z.number().int().positive() })
    .optional(),
});

export const VideoSchema = z.object({
  url: urlCloudinary("video"),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
});

export const PrecioSchema = z.object({
  valor: z.number().int().positive().max(1e13),
  modalidad: z.enum(modalidadesPrecio),
  negociable: z.boolean(),
  masIva: z.boolean(),
});

const InmuebleBase = z
  .object({
    slug: z.string().min(3).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    codigo: z.string().regex(/^EV-\d{3,4}$/),
    titulo: texto(120),
    resumen: texto(160),
    operacion: z.enum(operaciones),
    categoria: z.enum(categorias),
    estado: z.enum(estados),
    ciudad: textoOpcional(60),
    sector: textoOpcional(80),
    departamento: textoOpcional(60),
    precio: PrecioSchema.nullable(),
    datosClave: z.array(z.object({ etiqueta: texto(40), valor: texto(60) })).min(1).max(12),
    descripcion: z.array(texto(1500)).min(1).max(10),
    detalles: z.array(texto(200)).max(40),
    perfiles: z.array(z.enum(perfiles)).min(1).max(3),
    destacada: z.boolean(),
    prioridad: z.number().int().min(0).max(999),
    portada: z.number().int().min(0),
    fotos: z.array(FotoSchema).min(1).max(60),
    video: VideoSchema.nullable(),
  })
  .strict();

const reglas = <T extends z.ZodType<{ portada: number; fotos: unknown[]; perfiles: string[] }>>(esquema: T) =>
  esquema
    .refine((i) => i.portada < i.fotos.length, { message: "La portada debe ser una de las fotos", path: ["portada"] })
    .refine((i) => new Set(i.perfiles).size === i.perfiles.length, { message: "Perfiles repetidos", path: ["perfiles"] });

export const InmuebleSchema = reglas(InmuebleBase);
export const EntradaInmuebleSchema = reglas(InmuebleBase.omit({ codigo: true }));

export const CatalogoSchema = z
  .object({ inmuebles: z.array(InmuebleSchema) })
  .strict()
  .refine((c) => new Set(c.inmuebles.map((i) => i.slug)).size === c.inmuebles.length, { message: "Hay slugs repetidos" })
  .refine((c) => new Set(c.inmuebles.map((i) => i.codigo)).size === c.inmuebles.length, { message: "Hay códigos repetidos" });

export type Inmueble = z.infer<typeof InmuebleSchema>;
export type EntradaInmueble = z.infer<typeof EntradaInmuebleSchema>;
export type Catalogo = z.infer<typeof CatalogoSchema>;
export type FotoInmueble = z.infer<typeof FotoSchema>;
