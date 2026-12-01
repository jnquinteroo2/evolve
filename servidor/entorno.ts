export type Entorno = {
  GITHUB_TOKEN: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH?: string;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY: string;
  CLOUDINARY_API_SECRET: string;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  ADMIN_EMAILS: string;
};

const obligatorias = [
  "GITHUB_TOKEN",
  "GITHUB_REPO",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "ACCESS_TEAM_DOMAIN",
  "ACCESS_AUD",
  "ADMIN_EMAILS",
] as const;

export function faltantes(env: Partial<Entorno>): string[] {
  return obligatorias.filter((k) => !env[k] || !String(env[k]).trim());
}

export function correosAutorizados(env: Entorno): Set<string> {
  return new Set(
    env.ADMIN_EMAILS.split(/[\s,;]+/)
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean),
  );
}

export const rutaDatos = "src/data/inmuebles.json";
