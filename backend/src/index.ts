/** Runs the API on Vercel, which looks for a Hono app in this exact file. */
import { Hono } from "hono";
import { answer } from "./hosted.js";

const app = new Hono();
app.all("*", (c) => answer(c.req.raw, process.env));

export default app;
