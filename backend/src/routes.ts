import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { sign, verify } from "hono/jwt";
import { secureHeaders } from "hono/secure-headers";
import type { Client } from "@libsql/client/web";
import { Invalid, phone, slug, text, webAddress } from "./checks.js";
import type { Env } from "./config.js";
import { cleanContent, forVisitors, picturesIn, type Content } from "./content.js";
import { allow, prepare } from "./db.js";
import { checkPassword, fingerprint } from "./password.js";

const LOGIN_HOURS = 12;
const IMAGE_LIMIT = 1_500_000;
const IMAGE_TYPES = ["image/webp", "image/jpeg", "image/png"];
const STATUSES = ["new", "called", "done"];

const id = () => crypto.randomUUID().replaceAll("-", "");
const now = () => new Date().toISOString();

/** Builds the API. Each host (Node, Vercel, Cloudflare) passes in its own settings and database. */
export function createApp(env: Env, db: Client) {
  const origins = env.FRONTEND_ORIGIN.split(",").map((o) => o.trim().replace(/\/$/, ""));
  let ready: Promise<void> | undefined;

  const app = new Hono().basePath("/api");

  app.use(secureHeaders({ crossOriginResourcePolicy: "cross-origin" }));
  app.use(cors({ origin: origins, allowHeaders: ["Authorization", "Content-Type"], allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE"], maxAge: 86_400 }));
  app.use(async (_c, next) => {
    // try again on the next request if the database was not reachable
    await (ready ??= prepare(db).catch((error) => { ready = undefined; throw error; }));
    await next();
  });

  app.onError((error, c) => {
    if (error instanceof Invalid) return c.json({ error: error.message, field: error.field }, 400);
    console.error(error);
    return c.json({ error: "Something went wrong on our side. Please try again." }, 500);
  });
  app.notFound((c) => c.json({ error: "Not found." }, 404));

  const body = async (c: Context): Promise<Record<string, unknown>> => {
    const value: unknown = await c.req.json().catch(() => null);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Invalid("", "Send the details as JSON.");
    return value as Record<string, unknown>;
  };
  // the address is hashed with the secret, so no visitor's IP is stored
  const visitor = (c: Context, purpose: string) => {
    const ip = c.req.header("cf-connecting-ip") ?? c.req.header("x-real-ip") ?? c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    return fingerprint(`${purpose}:${ip}:${env.SESSION_SECRET}`);
  };

  app.get("/health", (c) => c.json({ ok: true }));

  // ---------- for everyone ----------

  app.post("/enquiries", async (c) => {
    const b = await body(c);
    // a field people never see; only bots fill it in
    if (text(b, "website", 200)) return c.json({ ok: true }, 201);

    const kind = b.kind === "question" ? "question" : "demo";
    const demo = kind === "demo";
    const row = {
      name: text(b, "name", 80, "Add your name."),
      business: text(b, "business", 120, demo ? "Add your business name." : ""),
      phone: phone(b),
      field: text(b, "field", 60, demo ? "Choose what you do." : ""),
      needs: Array.isArray(b.needs) ? b.needs.filter((n) => typeof n === "string").join(", ").slice(0, 200) : "",
      day: text(b, "day", 40, demo ? "Choose a day." : ""),
      time: text(b, "time", 20, demo ? "Choose a time." : ""),
      message: text(b, "message", 2000, demo ? "" : "Write your question."),
    };
    if (!(await allow(db, await visitor(c, "enquiry"), 6, 60))) return c.json({ error: "You have sent several requests already. Please try again in an hour." }, 429);

    await db.execute({
      sql: `INSERT INTO enquiries (id, kind, name, business, phone, field, needs, day, time, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id(), kind, row.name, row.business, row.phone, row.field, row.needs, row.day, row.time, row.message, now()],
    });
    return c.json({ ok: true }, 201);
  });

  const savedContent = async (): Promise<Content | null> => {
    const row = (await db.execute(`SELECT value FROM content WHERE key = 'site'`)).rows[0];
    return row ? (JSON.parse(String(row.value)) as Content) : null;
  };

  // The website text. Null until the admin changes something, and then the frontend's own text is used.
  app.get("/content", async (c) => {
    const content = await savedContent();
    c.header("Cache-Control", "no-cache");
    return c.json({ content: content && forVisitors(content) });
  });

  // Screenshots are plain <img> files, so they carry no login. Their addresses are random and listed only in the admin page.
  app.get("/images/:id", async (c) => {
    const found = await db.execute({ sql: `SELECT type, data FROM images WHERE id = ?`, args: [c.req.param("id")] });
    const image = found.rows[0];
    if (!image) return c.json({ error: "Not found." }, 404);
    return c.body(image.data as ArrayBuffer, 200, { "Content-Type": String(image.type), "Cache-Control": "public, max-age=31536000, immutable", "X-Robots-Tag": "noindex" });
  });

  // ---------- login ----------

  app.post("/login", async (c) => {
    const b = await body(c);
    if (!(await allow(db, await visitor(c, "login"), 8, 15))) return c.json({ error: "Too many tries. Wait 15 minutes and try again." }, 429);
    const email = text(b, "email", 200).toLowerCase();
    const right = await checkPassword(typeof b.password === "string" ? b.password.slice(0, 200) : "", env.ADMIN_PASSWORD_HASH);
    if (!right || email !== env.ADMIN_EMAIL.trim().toLowerCase()) return c.json({ error: "That email or password is not right." }, 401);
    const expires = Math.floor(Date.now() / 1000) + LOGIN_HOURS * 3600;
    return c.json({ token: await sign({ sub: "admin", exp: expires }, env.SESSION_SECRET, "HS256"), expires });
  });

  // ---------- for the admin ----------

  const admin = new Hono();
  admin.use(async (c, next) => {
    const token = c.req.header("Authorization")?.replace(/^Bearer /, "") ?? "";
    const session = token ? await verify(token, env.SESSION_SECRET, "HS256").catch(() => null) : null;
    if (session?.sub !== "admin") return c.json({ error: "Please log in again." }, 401);
    c.header("Cache-Control", "no-store");
    await next();
  });

  admin.get("/portfolio", async (c) => {
    const [domains, sites] = await db.batch(
      [`SELECT id, name FROM domains ORDER BY position, name`, `SELECT id, domain_id AS domain, name, url, note, image_id AS image, sample FROM sites ORDER BY position, sample IS NOT NULL, created_at DESC`],
      "read",
    );
    return c.json({ domains: domains!.rows, sites: sites!.rows });
  });

  /** Finds the type of business, or makes it when `newDomain` holds a name. */
  const domainFor = async (b: Record<string, unknown>): Promise<string> => {
    const name = text(b, "newDomain", 40);
    if (!name) {
      const chosen = text(b, "domain", 40, "Choose a type of business.");
      const found = await db.execute({ sql: `SELECT id FROM domains WHERE id = ?`, args: [chosen] });
      if (!found.rows.length) throw new Invalid("domain", "Choose a type of business.");
      return chosen;
    }
    const existing = await db.execute({ sql: `SELECT id FROM domains WHERE lower(name) = lower(?)`, args: [name] });
    if (existing.rows[0]) return String(existing.rows[0].id);
    const key = `${slug(name) || "type"}-${id().slice(0, 4)}`;
    await db.execute({ sql: `INSERT INTO domains SELECT ?, ?, COALESCE(MAX(position), 0) + 1 FROM domains`, args: [key, name] });
    return key;
  };
  const dropImage = (image: unknown) => (image ? db.execute({ sql: `DELETE FROM images WHERE id = ? AND id NOT IN (SELECT image_id FROM sites WHERE image_id IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM content WHERE instr(value, images.id))`, args: [String(image)] }) : null);

  /** Saves the order of the types, or of the websites inside a type: the ids, first to last. */
  admin.put("/order", async (c) => {
    const b = await body(c);
    const ids = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, 500) : []);
    const steps = [
      ...ids(b.domains).map((key, i) => ({ sql: `UPDATE domains SET position = ? WHERE id = ?`, args: [i + 1, key] })),
      ...ids(b.sites).map((key, i) => ({ sql: `UPDATE sites SET position = ? WHERE id = ?`, args: [i + 1, key] })),
    ];
    if (steps.length) await db.batch(steps, "write");
    return c.json({ ok: true });
  });

  admin.get("/content", async (c) => c.json({ content: await savedContent() }));

  admin.put("/content", async (c) => {
    const before = await savedContent(), content = cleanContent((await body(c)).content);
    await db.execute({ sql: `INSERT INTO content VALUES ('site', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, args: [JSON.stringify(content), now()] });
    const kept = new Set(picturesIn(content));
    for (const old of picturesIn(before)) if (!kept.has(old)) await dropImage(old);
    // optional: have Vercel or Cloudflare rebuild the website, so the new text is in the page from the first moment
    let rebuilding = false;
    if (env.DEPLOY_HOOK_URL) rebuilding = await fetch(env.DEPLOY_HOOK_URL, { method: "POST", signal: AbortSignal.timeout(5000) }).then((r) => r.ok, () => false);
    return c.json({ content, rebuilding });
  });

  admin.post("/sites", async (c) => {
    const b = await body(c);
    const site = { name: text(b, "name", 80, "Add the name of the website."), url: webAddress(b), note: text(b, "note", 300), image: text(b, "image", 40) || null };
    const domain = await domainFor(b);
    const key = id();
    await db.execute({ sql: `INSERT INTO sites (id, domain_id, name, url, note, image_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, args: [key, domain, site.name, site.url, site.note, site.image, now(), now()] });
    return c.json({ id: key }, 201);
  });

  admin.put("/sites/:id", async (c) => {
    const key = c.req.param("id");
    const old = (await db.execute({ sql: `SELECT image_id, sample FROM sites WHERE id = ?`, args: [key] })).rows[0];
    if (!old) return c.json({ error: "That website was already removed." }, 404);
    const b = await body(c);
    const site = { name: text(b, "name", 80, "Add the name of the website."), url: webAddress(b), note: text(b, "note", 300), image: text(b, "image", 40) || null };
    const domain = await domainFor(b);
    // a placeholder becomes a real website once it has a link or a screenshot
    const sample = site.url || site.image ? null : (old.sample ?? null);
    await db.execute({ sql: `UPDATE sites SET domain_id = ?, name = ?, url = ?, note = ?, image_id = ?, sample = ?, updated_at = ? WHERE id = ?`, args: [domain, site.name, site.url, site.note, site.image, sample, now(), key] });
    if (old.image_id !== site.image) await dropImage(old.image_id);
    return c.json({ id: key });
  });

  admin.delete("/sites/:id", async (c) => {
    const old = (await db.execute({ sql: `DELETE FROM sites WHERE id = ? RETURNING image_id`, args: [c.req.param("id")] })).rows[0];
    await dropImage(old?.image_id);
    return c.json({ ok: true });
  });

  admin.patch("/domains/:id", async (c) => {
    const name = text(await body(c), "name", 40, "Add a name.");
    await db.execute({ sql: `UPDATE domains SET name = ? WHERE id = ?`, args: [name, c.req.param("id")] });
    return c.json({ ok: true });
  });

  admin.delete("/domains/:id", async (c) => {
    const key = c.req.param("id");
    const removed = await db.execute({ sql: `DELETE FROM domains WHERE id = ? AND NOT EXISTS (SELECT 1 FROM sites WHERE domain_id = ?)`, args: [key, key] });
    if (!removed.rowsAffected) return c.json({ error: "Move or remove its websites first." }, 409);
    return c.json({ ok: true });
  });

  admin.post("/images", async (c) => {
    const type = c.req.header("Content-Type")?.split(";")[0] ?? "";
    if (!IMAGE_TYPES.includes(type)) throw new Invalid("image", "Use a JPG, PNG or WebP picture.");
    const data = await c.req.arrayBuffer();
    if (!data.byteLength || data.byteLength > IMAGE_LIMIT) throw new Invalid("image", "That picture is too large. Try a smaller one.");
    const key = id();
    await db.execute({ sql: `INSERT INTO images VALUES (?, ?, ?, ?)`, args: [key, type, new Uint8Array(data), now()] });
    return c.json({ id: key }, 201);
  });

  admin.get("/enquiries", async (c) => c.json({ enquiries: (await db.execute(`SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 500`)).rows }));

  admin.patch("/enquiries/:id", async (c) => {
    const status = text(await body(c), "status", 10);
    if (!STATUSES.includes(status)) throw new Invalid("status", "Choose new, called or done.");
    await db.execute({ sql: `UPDATE enquiries SET status = ? WHERE id = ?`, args: [status, c.req.param("id")] });
    return c.json({ ok: true });
  });

  admin.delete("/enquiries/:id", async (c) => {
    await db.execute({ sql: `DELETE FROM enquiries WHERE id = ?`, args: [c.req.param("id")] });
    return c.json({ ok: true });
  });

  app.route("/admin", admin);
  return app;
}
