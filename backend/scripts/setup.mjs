// Asks for the admin email and password, then writes .env. The password is hashed and never saved.
import { existsSync, writeFileSync } from "node:fs";
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

let hide = false;
const output = new Writable({ write(chunk, _encoding, done) { if (!hide) process.stdout.write(chunk); done(); } });
const ask = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = process.stdin.isTTY ? null : ask[Symbol.asyncIterator]();
const question = async (label, secret = false) => {
  process.stdout.write(label);
  hide = secret;
  const answer = lines ? (await lines.next()).value ?? "" : await ask.question("");
  hide = false;
  if (secret) process.stdout.write("\n");
  return answer.trim();
};

const email = await question("Admin email: ");
const password = await question("Admin password (10 characters or more): ", true);
ask.close();
if (!email.includes("@") || password.length < 10) {
  console.error("Give a real email and a password with at least 10 characters.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = `pbkdf2:100000:${salt.toString("hex")}:${pbkdf2Sync(password, salt, 100_000, 32, "sha256").toString("hex")}`;
const env = `DATABASE_URL=file:local.db
DATABASE_AUTH_TOKEN=
ADMIN_EMAIL=${email}
ADMIN_PASSWORD_HASH=${hash}
SESSION_SECRET=${randomBytes(32).toString("hex")}
FRONTEND_ORIGIN=http://localhost:5173
`;
if (existsSync(".env")) {
  console.log("\n.env already exists, so nothing was changed. These are the new values:\n");
  console.log(env);
} else {
  writeFileSync(".env", env, { mode: 0o600 });
  console.log("\nSaved to backend/.env. Next: npm run dev");
}
