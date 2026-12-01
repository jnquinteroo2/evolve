import type { Funcion } from "../../../../servidor/contexto";
import { leerCatalogo } from "../../../../servidor/github";
import { siguienteCodigo } from "../../../../servidor/inmuebles";
import { json } from "../../../../servidor/respuestas";

export const onRequestGet: Funcion = async ({ env }) => {
  const { catalogo } = await leerCatalogo(env);
  return json({ inmuebles: catalogo.inmuebles, siguienteCodigo: siguienteCodigo(catalogo) });
};
