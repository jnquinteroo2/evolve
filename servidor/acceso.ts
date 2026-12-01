import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import { correosAutorizados, type Entorno } from "./entorno";
import { ErrorPanel } from "./respuestas";

const llaves = new Map<string, JWTVerifyGetKey>();

function dominioEquipo(env: Entorno): string {
  const d = env.ACCESS_TEAM_DOMAIN.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(d)) throw new ErrorPanel(503, "ACCESS_TEAM_DOMAIN no es válido");
  return d;
}

function llavesDe(dominio: string): JWTVerifyGetKey {
  let k = llaves.get(dominio);
  if (!k) {
    k = createRemoteJWKSet(new URL(`https://${dominio}/cdn-cgi/access/certs`), { cooldownDuration: 60_000, cacheMaxAge: 3_600_000 });
    llaves.set(dominio, k);
  }
  return k;
}

function tokenDe(req: Request): string | null {
  const cabecera = req.headers.get("Cf-Access-Jwt-Assertion");
  if (cabecera) return cabecera;
  const cookie = req.headers.get("Cookie") ?? "";
  const m = cookie.match(/(?:^|;\s*)CF_Authorization=([^;]+)/);
  return m ? m[1] : null;
}

export async function verificarAcceso(req: Request, env: Entorno, obtenerLlaves?: JWTVerifyGetKey): Promise<string> {
  const token = tokenDe(req);
  if (!token) throw new ErrorPanel(401, "Inicia sesión desde el panel");
  const dominio = dominioEquipo(env);
  let correo: unknown;
  try {
    const { payload } = await jwtVerify(token, obtenerLlaves ?? llavesDe(dominio), {
      issuer: `https://${dominio}`,
      audience: env.ACCESS_AUD.trim(),
      algorithms: ["RS256"],
      clockTolerance: 30,
    });
    correo = payload.email;
  } catch {
    throw new ErrorPanel(401, "La sesión no es válida o venció. Recarga la página.");
  }
  if (typeof correo !== "string") throw new ErrorPanel(403, "La sesión no tiene un correo");
  const normalizado = correo.trim().toLowerCase();
  if (!correosAutorizados(env).has(normalizado)) throw new ErrorPanel(403, "Este correo no tiene permiso para usar el panel");
  return normalizado;
}
