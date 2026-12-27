/** Runs the API on Cloudflare Workers. */
import { createClient } from "@libsql/client/web";
import { createApp } from "./app.js";
import { readEnv } from "./config.js";

let app: ReturnType<typeof createApp> | undefined;

export default {
  fetch(request: Request, bindings: Record<string, string>) {
    if (!app) {
      const env = readEnv(bindings);
      app = createApp(env, createClient({ url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN }));
    }
    return app.fetch(request);
  },
};
