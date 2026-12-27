// Writes each public page as ready HTML, so the words show before any code runs and search engines can read them.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { loadEnv } from "vite";
import { PAGES, render } from "../.prerender/entry-server.js";

const template = readFileSync("dist/index.html", "utf8");
const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));
// put the text saved in the admin page straight into the HTML. Without a backend, the starting text is used.
const backend = loadEnv("production", process.cwd(), "VITE_").VITE_API_URL?.replace(/\/$/, "");
let content = null;
if (backend) {
  try {
    const response = await fetch(`${backend}/api/content`, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`it answered ${response.status}`);
    content = (await response.json()).content;
    console.log(content ? "Using the text saved in the admin page." : "Nothing saved in the admin page yet, so using the starting text.");
  } catch (error) {
    console.warn(`Could not read the saved text (${error.message}). Using the starting text; the page fetches the saved text when it opens.`);
  }
}
// "<" is written as a code, so no text can close the tag early
const baked = `<script id="content" type="application/json">${JSON.stringify(content).replaceAll("<", "\\u003c")}</script>`;

const text = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

// load the two main fonts and the page's own code straight away
const file = (part) => Object.values(manifest).find((entry) => entry.file.includes(part))?.file;
const app = manifest["src/App.tsx"];
const parts = [app, ...(app.imports ?? []).map((name) => manifest[name])].filter((part) => !part.isEntry);
const early = [
  ...["sofia-sans-extra-condensed-latin-800", "sofia-sans-latin-wght"].map((name) => `<link rel="preload" href="/${file(name)}" as="font" type="font/woff2" crossorigin />`),
  ...parts.flatMap((part) => part.css ?? []).map((css) => `<link rel="stylesheet" href="/${css}" />`),
  ...parts.map((part) => `<link rel="modulepreload" href="/${part.file}" />`),
].join("\n    ");

// link previews (WhatsApp, for one) need full addresses. Vercel gives its own; elsewhere set SITE_URL.
const host = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
const site = host?.replace(/\/$/, "");
const preview = (path) => site ? `
    <link rel="canonical" href="${site}${path}" />
    <meta property="og:url" content="${site}${path}" />
    <meta property="og:image" content="${site}/share.jpg" />
    <meta name="twitter:card" content="summary_large_image" />` : "";

const write = (path, html) => {
  // about.html serves /about on both Vercel and Cloudflare
  const target = path === "/" ? "dist/index.html" : `dist${path}.html`;
  mkdirSync(target.slice(0, target.lastIndexOf("/")), { recursive: true });
  writeFileSync(target, html);
};

for (const [path, { title, description }] of Object.entries(PAGES)) {
  const head = `<title>${text(title)}</title>
    <meta name="description" content="${text(description)}" />
    <meta property="og:title" content="${text(title)}" />
    <meta property="og:description" content="${text(description)}" />
    <meta property="og:type" content="website" />${preview(path)}
    ${early}`;
  write(path, template.replace("<!--head-->", () => head).replace("<!--app-->", () => render(path, content)).replace("</body>", () => `  ${baked}\n  </body>`));
}
write("/admin", template.replace("<!--head-->", '<title>Admin</title>\n    <meta name="robots" content="noindex" />'));
write("/404", template.replace("<!--head-->", () => `<title>Page not found</title>\n    ${early}`).replace("<!--app-->", () => render("/404", content)).replace("</body>", () => `  ${baked}\n  </body>`));

rmSync("dist/.vite", { recursive: true });
rmSync(".prerender", { recursive: true });
console.log(`Wrote ${Object.keys(PAGES).length + 2} pages.`);
