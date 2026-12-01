import { ErrorPanel } from "./respuestas";

const registros = new Map<string, number[]>();

export function limitar(clave: string, maximo: number, ventanaMs: number, ahora = Date.now()) {
  const desde = ahora - ventanaMs;
  const lista = (registros.get(clave) ?? []).filter((t) => t > desde);
  if (lista.length >= maximo) throw new ErrorPanel(429, "Demasiadas solicitudes seguidas. Espera un minuto e intenta de nuevo.");
  lista.push(ahora);
  registros.set(clave, lista);
  if (registros.size > 500) for (const [k, v] of registros) if (!v.some((t) => t > desde)) registros.delete(k);
}
