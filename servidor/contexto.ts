import type { Entorno } from "./entorno";
import { ErrorPanel } from "./respuestas";

export type Datos = { correo: string };
export type Funcion = PagesFunction<Entorno, string, Datos>;

export async function leerJson(req: Request, maximo = 300_000): Promise<unknown> {
  const tipo = req.headers.get("Content-Type") ?? "";
  if (!tipo.toLowerCase().startsWith("application/json")) throw new ErrorPanel(415, "Formato no admitido");
  const texto = await req.text();
  if (texto.length > maximo) throw new ErrorPanel(413, "La solicitud es demasiado grande");
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErrorPanel(400, "La solicitud no es JSON válido");
  }
}
