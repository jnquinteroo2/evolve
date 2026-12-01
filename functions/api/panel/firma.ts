import { firmaSubida } from "../../../servidor/cloudinary";
import { leerJson, type Funcion } from "../../../servidor/contexto";
import { slugValido } from "../../../servidor/inmuebles";
import { limitar } from "../../../servidor/limite";
import { error, json } from "../../../servidor/respuestas";

export const onRequestPost: Funcion = async ({ request, env, data }) => {
  const cuerpo = (await leerJson(request, 2_000)) as { slug?: unknown; tipo?: unknown };
  const slug = typeof cuerpo.slug === "string" ? cuerpo.slug : undefined;
  const tipo = cuerpo.tipo === "video" ? "video" : cuerpo.tipo === "image" ? "image" : null;
  if (!slugValido(slug) || !tipo) return error(400, "Solicitud de subida no válida");
  limitar(`firma:${data.correo}`, 150, 600_000);
  return json(await firmaSubida(env, slug, tipo));
};
