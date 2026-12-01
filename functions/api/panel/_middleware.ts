import { verificarAcceso } from "../../../servidor/acceso";
import type { Funcion } from "../../../servidor/contexto";
import { faltantes } from "../../../servidor/entorno";
import { limitar } from "../../../servidor/limite";
import { error, ErrorPanel } from "../../../servidor/respuestas";

const metodos = new Set(["GET", "POST", "PUT", "DELETE"]);

export const onRequest: Funcion = async (ctx) => {
  try {
    const { request: req, env } = ctx;
    if (!metodos.has(req.method)) return error(405, "Método no permitido");
    if (faltantes(env).length) return error(503, "El panel no está configurado todavía");
    if (req.method !== "GET") {
      const origen = req.headers.get("Origin");
      if (!origen || origen !== new URL(req.url).origin) return error(403, "Origen no permitido");
      if (req.headers.get("Sec-Fetch-Site") && req.headers.get("Sec-Fetch-Site") !== "same-origin") return error(403, "Origen no permitido");
    }
    const correo = await verificarAcceso(req, env);
    limitar(`todo:${correo}`, 240, 60_000);
    if (req.method !== "GET" && !new URL(req.url).pathname.endsWith("/firma")) limitar(`escritura:${correo}`, 30, 60_000);
    ctx.data.correo = correo;
    return await ctx.next();
  } catch (e) {
    if (e instanceof ErrorPanel) return error(e.estado, e.message, e.detalles);
    return error(500, "Ocurrió un error inesperado en el panel");
  }
};
