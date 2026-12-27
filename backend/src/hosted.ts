/** Shared by Vercel and Cloudflare: builds the API once, with the database reached over the web. */
import { createClient } from "@libsql/client/web";
import { readEnv } from "./config.js";
import { createApp } from "./routes.js";

let app: ReturnType<typeof createApp> | undefined;

export async function answer(request: Request, settings: Record<string, string | undefined>): Promise<Response> {
  try {
    if (!app) {
      const env = readEnv(settings);
      app = createApp(env, createClient({ url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN }));
    }
  } catch (error) {
    // settings are wrong: say which one, so it can be fixed without reading logs. Values are never shown.
    console.error(error);
    return Response.json({ error: error instanceof Error ? error.message : "The API could not start." }, { status: 500 });
  }
  return app.fetch(request);
}
