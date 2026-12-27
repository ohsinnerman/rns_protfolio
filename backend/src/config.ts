/** Settings the API reads from the environment. The same names work on Vercel, Cloudflare and locally. */
export type Env = {
  /** Turso address, such as libsql://name.turso.io. Locally: file:local.db */
  DATABASE_URL: string;
  /** Turso token. Not needed for a local file. */
  DATABASE_AUTH_TOKEN?: string;
  /** The one admin login. */
  ADMIN_EMAIL: string;
  /** Made by `npm run setup`. The password itself is never stored. */
  ADMIN_PASSWORD_HASH: string;
  /** Long random text that signs the login. Changing it logs everyone out. */
  SESSION_SECRET: string;
  /** Where the website runs. Several addresses can be separated by commas. */
  FRONTEND_ORIGIN: string;
  /** Optional. An address that rebuilds the website after its text is edited. */
  DEPLOY_HOOK_URL?: string;
};

const REQUIRED = ["DATABASE_URL", "ADMIN_EMAIL", "ADMIN_PASSWORD_HASH", "SESSION_SECRET", "FRONTEND_ORIGIN"] as const;

/** Reads and checks the settings. Turso's own names, which Vercel adds when you connect it, win over DATABASE_URL. */
export function readEnv(given: Record<string, string | undefined>): Env {
  const source = given.TURSO_DATABASE_URL ? { ...given, DATABASE_URL: given.TURSO_DATABASE_URL, DATABASE_AUTH_TOKEN: given.TURSO_AUTH_TOKEN } : given;
  const missing = REQUIRED.filter((name) => !source[name]);
  if (missing.length) throw new Error(`Missing settings: ${missing.join(", ")}. See backend/.env.example.`);
  if (source.SESSION_SECRET!.length < 32) throw new Error("SESSION_SECRET must have at least 32 characters.");
  return source as Env;
}
