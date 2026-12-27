/** Runs the API on your own computer, with the database in one local file. */
import { serve } from "@hono/node-server";
import { createClient } from "@libsql/client";
import { createApp } from "./routes.js";
import { readEnv } from "./config.js";

const env = readEnv(process.env);
const db = createClient({ url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN });
const port = Number(process.env.PORT ?? 8787);

serve({ fetch: createApp(env, db as Parameters<typeof createApp>[1]).fetch, port }, () => console.log(`API ready at http://localhost:${port}/api/health`));
