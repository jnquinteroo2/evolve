const cabeceras = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

export function json(datos: unknown, estado = 200): Response {
  return new Response(JSON.stringify(datos), { status: estado, headers: cabeceras });
}

export function error(estado: number, mensaje: string, detalles?: unknown): Response {
  return json(detalles === undefined ? { error: mensaje } : { error: mensaje, detalles }, estado);
}

export class ErrorPanel extends Error {
  constructor(
    public estado: number,
    mensaje: string,
    public detalles?: unknown,
  ) {
    super(mensaje);
  }
}
