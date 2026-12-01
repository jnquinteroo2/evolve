import type { Funcion } from "../../../servidor/contexto";
import { json } from "../../../servidor/respuestas";

export const onRequestGet: Funcion = async ({ data, env }) =>
  json({ correo: data.correo, nube: env.CLOUDINARY_CLOUD_NAME.trim() });
