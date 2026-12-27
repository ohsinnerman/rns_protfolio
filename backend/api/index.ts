/** Runs the API on Vercel. vercel.json sends every address here. */
import { createClient } from "@libsql/client/web";
import { createApp } from "../src/app.js";
import { readEnv } from "../src/config.js";

const env = readEnv(process.env);
const app = createApp(env, createClient({ url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN }));
const run = (request: Request) => app.fetch(request);

export { run as GET, run as POST, run as PUT, run as PATCH, run as DELETE, run as OPTIONS };
