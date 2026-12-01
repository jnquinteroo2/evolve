import { leerJson, type Funcion } from "../../../../servidor/contexto";
import { modificarCatalogo } from "../../../../servidor/github";
import { aplicarEliminacion, aplicarGuardado, slugValido, validarEntrada } from "../../../../servidor/inmuebles";
import { error, json } from "../../../../servidor/respuestas";

function slugDe(p: string | string[] | undefined) {
  return Array.isArray(p) ? undefined : p;
}

export const onRequestPut: Funcion = async ({ request, env, params, data }) => {
  const slug = slugDe(params.slug);
  if (!slugValido(slug)) return error(400, "Dirección de inmueble no válida");
  const entrada = validarEntrada(env, slug, await leerJson(request));
  let resultado: ReturnType<typeof aplicarGuardado> | undefined;
  const { commit } = await modificarCatalogo(
    env,
    (c) => {
      resultado = aplicarGuardado(c, entrada, data.correo);
      return resultado;
    },
    data.correo,
  );
  return json({ inmueble: resultado!.inmueble, nuevo: resultado!.nuevo, commit });
};

export const onRequestDelete: Funcion = async ({ env, params, data }) => {
  const slug = slugDe(params.slug);
  if (!slugValido(slug)) return error(400, "Dirección de inmueble no válida");
  const { commit } = await modificarCatalogo(env, (c) => aplicarEliminacion(c, slug, data.correo), data.correo);
  return json({ eliminado: slug, commit });
};
