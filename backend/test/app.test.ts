import assert from "node:assert/strict";
import { before, test } from "node:test";
import { createClient } from "@libsql/client";
import { createApp } from "../src/routes.js";
import { readEnv, type Env } from "../src/config.js";
import { DOMAINS, PLACEHOLDERS } from "../src/placeholders.js";
import { checkPassword, hashPassword } from "../src/password.js";

const PASSWORD = "only-for-this-test";
let env: Env;
let app: ReturnType<typeof createApp>;
let token = "";

const call = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
  app.request(`/api${path}`, { method, headers: { "Content-Type": "application/json", ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
const asAdmin = (method: string, path: string, body?: unknown) => call(method, path, body, { Authorization: `Bearer ${token}` });
const read = async (response: Response) => (await response.json()) as any;

const demo = { kind: "demo", name: "Asha", business: "Asha Travels", phone: "+91 98765 43210", field: "Travel", needs: ["A new website"], day: "Mon, 28 Dec", time: "11 am", message: "" };

before(async () => {
  env = { DATABASE_URL: ":memory:", ADMIN_EMAIL: "Admin@Example.com", ADMIN_PASSWORD_HASH: await hashPassword(PASSWORD), SESSION_SECRET: "x".repeat(40), FRONTEND_ORIGIN: "https://site.example" };
  app = createApp(env, createClient({ url: "file::memory:?cache=shared" }) as any);
  token = (await read(await call("POST", "/login", { email: "admin@example.com", password: PASSWORD }))).token;
});

test("settings: names what is missing", () => {
  assert.throws(() => readEnv({}), /DATABASE_URL.*FRONTEND_ORIGIN/);
  assert.throws(() => readEnv({ ...env, SESSION_SECRET: "short" }), /32 characters/);
});

test("settings: a connected Turso database wins over the local file", () => {
  const read = readEnv({ ...env, DATABASE_URL: "file:local.db", TURSO_DATABASE_URL: "libsql://real.turso.io", TURSO_AUTH_TOKEN: "token" });
  assert.equal(read.DATABASE_URL, "libsql://real.turso.io");
  assert.equal(read.DATABASE_AUTH_TOKEN, "token");
});

test("password: only the right one passes", async () => {
  assert.equal(await checkPassword(PASSWORD, env.ADMIN_PASSWORD_HASH), true);
  assert.equal(await checkPassword("wrong", env.ADMIN_PASSWORD_HASH), false);
  assert.equal(await checkPassword("", ""), false);
});

test("visitors cannot read or change the portfolio or the requests", async () => {
  for (const [method, path] of [["GET", "/admin/portfolio"], ["GET", "/admin/enquiries"], ["POST", "/admin/sites"], ["PUT", "/admin/sites/sample-food"], ["DELETE", "/admin/sites/sample-food"], ["POST", "/admin/images"], ["DELETE", "/admin/domains/travel"]] as const) {
    assert.equal((await call(method, path, method === "GET" ? undefined : {})).status, 401, `${method} ${path}`);
    assert.equal((await call(method, path, method === "GET" ? undefined : {}, { Authorization: "Bearer nonsense" })).status, 401, `${method} ${path}`);
  }
});

test("a login signed with another secret, or with no signature, is refused", async () => {
  const { sign } = await import("hono/jwt");
  const forged = await sign({ sub: "admin", exp: 9_999_999_999 }, "another-secret-another-secret-123", "HS256");
  const bare = `${btoa('{"alg":"none","typ":"JWT"}')}.${btoa('{"sub":"admin","exp":9999999999}')}.`.replaceAll("=", "");
  const old = await sign({ sub: "admin", exp: 1 }, env.SESSION_SECRET, "HS256");
  for (const bad of [forged, bare, old]) assert.equal((await call("GET", "/admin/portfolio", undefined, { Authorization: `Bearer ${bad}` })).status, 401);
});

test("the admin first sees one placeholder for each type of business", async () => {
  const { domains, sites } = await read(await asAdmin("GET", "/admin/portfolio"));
  assert.equal(domains.length, DOMAINS.length);
  assert.equal(sites.length, PLACEHOLDERS.length);
  assert.ok(sites.every((s: any) => s.sample && domains.some((d: any) => d.id === s.domain)));
});

test("a demo request is saved and can be marked", async () => {
  assert.equal((await call("POST", "/enquiries", demo)).status, 201);
  const { enquiries } = await read(await asAdmin("GET", "/admin/enquiries"));
  assert.equal(enquiries[0].name, "Asha");
  assert.equal(enquiries[0].status, "new");
  assert.equal((await asAdmin("PATCH", `/admin/enquiries/${enquiries[0].id}`, { status: "called" })).status, 200);
  assert.equal((await asAdmin("PATCH", `/admin/enquiries/${enquiries[0].id}`, { status: "lost" })).status, 400);
});

test("a question needs only a name, a number and the question", async () => {
  assert.equal((await call("POST", "/enquiries", { kind: "question", name: "Imran", phone: "9876543210", message: "Do you redo old websites?" })).status, 201);
  const missing = await call("POST", "/enquiries", { kind: "question", name: "Imran", phone: "9876543210" });
  assert.equal(missing.status, 400);
  assert.equal((await read(missing)).field, "message");
});

test("bad requests name the field to fix, and bots are ignored", async () => {
  const bad = await call("POST", "/enquiries", { ...demo, phone: "12" });
  assert.equal(bad.status, 400);
  assert.equal((await read(bad)).field, "phone");
  assert.equal((await call("POST", "/enquiries", [])).status, 400);
  const before = (await read(await asAdmin("GET", "/admin/enquiries"))).enquiries.length;
  assert.equal((await call("POST", "/enquiries", { ...demo, website: "spam.example" })).status, 201);
  assert.equal((await read(await asAdmin("GET", "/admin/enquiries"))).enquiries.length, before);
});

test("add, picture, edit and remove a website", async () => {
  const picture = await app.request("/api/admin/images", { method: "POST", headers: { "Content-Type": "image/webp", Authorization: `Bearer ${token}` }, body: new Uint8Array([1, 2, 3]) });
  const image = (await read(picture)).id;
  const shown = await app.request(`/api/images/${image}`);
  assert.equal(shown.headers.get("Content-Type"), "image/webp");
  assert.deepEqual(new Uint8Array(await shown.arrayBuffer()), new Uint8Array([1, 2, 3]));

  const { id } = await read(await asAdmin("POST", "/admin/sites", { name: "Real one", url: "real.example", newDomain: "Law firms", image }));
  let data = await read(await asAdmin("GET", "/admin/portfolio"));
  const site = data.sites.find((s: any) => s.id === id);
  assert.equal(site.url, "https://real.example/");
  assert.equal(data.domains.find((d: any) => d.id === site.domain).name, "Law firms");

  // the same new type again does not make a second one
  await asAdmin("POST", "/admin/sites", { name: "Second", newDomain: "law firms" });
  data = await read(await asAdmin("GET", "/admin/portfolio"));
  assert.equal(data.domains.length, DOMAINS.length + 1);

  assert.equal((await asAdmin("DELETE", `/admin/domains/${site.domain}`)).status, 409);
  assert.equal((await asAdmin("PUT", `/admin/sites/${id}`, { name: "Renamed", domain: "travel" })).status, 200);
  assert.equal((await app.request(`/api/images/${image}`)).status, 404, "the old picture goes too");
  assert.equal((await asAdmin("DELETE", `/admin/sites/${id}`)).status, 200);
});

test("a placeholder turns real once it has a link", async () => {
  await asAdmin("PUT", "/admin/sites/sample-gym", { name: "Iron Street", domain: "fitness" });
  const find = async () => (await read(await asAdmin("GET", "/admin/portfolio"))).sites.find((s: any) => s.id === "sample-gym");
  assert.equal((await find()).sample, "gym");
  await asAdmin("PUT", "/admin/sites/sample-gym", { name: "A real gym", domain: "fitness", url: "https://gym.example" });
  assert.equal((await find()).sample, null);
});

test("types and websites keep the order they are given", async () => {
  const get = async () => read(await asAdmin("GET", "/admin/portfolio"));
  const ids = (await get()).domains.map((d: any) => d.id).reverse();
  assert.equal((await asAdmin("PUT", "/admin/order", { domains: ids })).status, 200);
  assert.deepEqual((await get()).domains.map((d: any) => d.id), ids);
  const [first, second] = (await get()).sites.map((s: any) => s.id);
  await asAdmin("PUT", "/admin/order", { sites: [second, first] });
  const after = (await get()).sites.map((s: any) => s.id);
  assert.ok(after.indexOf(second) < after.indexOf(first));
});

const item = (more: object = {}) => ({ id: "travel", label: "Travel", show: "drawing", drawing: "travel", name: "A", heading: "Hello", colors: { page: "#112233", ink: "red" }, ...more });
const content = (items: object[], more: object = {}) => ({ content: { hero: { title: "New heading", text: "" }, try: { title: "Try", text: "", items }, ...more } });

test("website text: visitors see it once saved, without the hidden websites", async () => {
  assert.equal((await read(await call("GET", "/content"))).content, null);
  assert.equal((await call("PUT", "/admin/content", content([item()]))).status, 401);
  assert.equal((await asAdmin("PUT", "/admin/content", content([item({ unknown: "dropped" }), item({ id: "b", label: "Secret", hidden: true })]))).status, 200);
  const seen = (await read(await call("GET", "/content"))).content;
  assert.equal(seen.hero.title, "New heading");
  assert.deepEqual(seen.try.items.map((i: any) => i.label), ["Travel"]);
  assert.equal(seen.try.items[0].unknown, undefined);
  assert.deepEqual(seen.try.items[0].colors, { page: "#112233", ink: "#111111", button: "#111111", buttonInk: "#ffffff" });
  assert.equal((await read(await asAdmin("GET", "/admin/content"))).content.try.items.length, 2);
});

test("website text: mistakes are named", async () => {
  const wrong = async (body: object) => { const r = await asAdmin("PUT", "/admin/content", body); assert.equal(r.status, 400); return (await read(r)).error; };
  assert.match(await wrong(content([])), /at least one/);
  assert.match(await wrong(content([item({ label: "" })])), /button name/);
  assert.match(await wrong(content([item({ show: "picture" })])), /screenshot for Travel/);
  assert.match(await wrong(content([item({ heading: "x".repeat(71) })])), /under 70/);
});

test("a picture shared by the portfolio and the website stays until neither uses it", async () => {
  const upload = await app.request("/api/admin/images", { method: "POST", headers: { "Content-Type": "image/webp", Authorization: `Bearer ${token}` }, body: new Uint8Array([9]) });
  const image = (await read(upload)).id, there = async () => (await app.request(`/api/images/${image}`)).status;
  const site = (await read(await asAdmin("POST", "/admin/sites", { name: "Shared", domain: "travel", image }))).id;
  await asAdmin("PUT", "/admin/content", content([item({ show: "picture", image })]));
  await asAdmin("DELETE", `/admin/sites/${site}`);
  assert.equal(await there(), 200);
  await asAdmin("PUT", "/admin/content", content([item()]));
  assert.equal(await there(), 404);
});

test("a database from before ordering keeps its websites", async () => {
  const db = createClient({ url: "file:/tmp/rns-old.db" });
  await db.executeMultiple(`DROP TABLE IF EXISTS sites; DROP TABLE IF EXISTS domains; DROP TABLE IF EXISTS meta; DROP TABLE IF EXISTS content;
    CREATE TABLE domains (id TEXT PRIMARY KEY, name TEXT NOT NULL, position INTEGER NOT NULL);
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE sites (id TEXT PRIMARY KEY, domain_id TEXT NOT NULL REFERENCES domains(id), name TEXT NOT NULL, url TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', image_id TEXT, sample TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    INSERT INTO domains VALUES ('gyms', 'Gyms', 0); INSERT INTO meta VALUES ('seeded', 'x'); INSERT INTO sites (id, domain_id, name, created_at, updated_at) VALUES ('mine', 'gyms', 'My real one', 'x', 'x');`);
  for (let start = 0; start < 2; start++) {
    const old = createApp(env, db as any), login = await old.request("/api/login", { method: "POST", headers: { "Content-Type": "application/json", "x-real-ip": "10.1.1.1" }, body: JSON.stringify({ email: "admin@example.com", password: PASSWORD }) });
    const data = await read(await old.request("/api/admin/portfolio", { headers: { Authorization: `Bearer ${(await read(login)).token}` } }));
    assert.deepEqual(data.sites.map((s: any) => s.name), ["My real one"]);
    assert.equal(data.domains.length, 1);
  }
});

test("only web links are accepted", async () => {
  for (const url of ["javascript:alert(1)", "data:text/html,hi", "ftp://a.example", "nonsense"]) assert.equal((await asAdmin("POST", "/admin/sites", { name: "x", domain: "travel", url })).status, 400, url);
});

test("only the website's own address may call from a browser", async () => {
  const from = (origin: string) => app.request("/api/health", { headers: { Origin: origin } });
  assert.equal((await from("https://site.example")).headers.get("Access-Control-Allow-Origin"), "https://site.example");
  assert.equal((await from("https://other.example")).headers.get("Access-Control-Allow-Origin"), null);
});

test("too many tries are stopped", async () => {
  let last = 0;
  for (let i = 0; i < 9; i++) last = (await call("POST", "/login", { email: "admin@example.com", password: "guess" }, { "x-real-ip": "10.0.0.9" })).status;
  assert.equal(last, 429);
  assert.equal((await call("POST", "/login", { email: "admin@example.com", password: PASSWORD }, { "x-real-ip": "10.0.0.8" })).status, 200, "others are not affected");
  for (let i = 0; i < 7; i++) last = (await call("POST", "/enquiries", demo, { "x-real-ip": "10.0.0.7" })).status;
  assert.equal(last, 429);
});
