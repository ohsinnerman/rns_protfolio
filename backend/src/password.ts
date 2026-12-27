/** Password hashing with Web Crypto, so it runs unchanged on Node, Vercel and Cloudflare. */

// Cloudflare Workers refuse more than 100,000 rounds.
const ROUNDS = 100_000;

const toHex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) => new Uint8Array((hex.match(/../g) ?? []).map((pair) => parseInt(pair, 16)));

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, rounds: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, key, 256));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2:${ROUNDS}:${toHex(salt)}:${toHex(await derive(password, salt, ROUNDS))}`;
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, rounds, salt, hash] = stored.split(":");
  if (scheme !== "pbkdf2" || !rounds || !salt || !hash) return false;
  const expected = fromHex(hash);
  const actual = await derive(password, fromHex(salt), Number(rounds));
  // compare every byte, so the time taken says nothing about where they differ
  let difference = expected.length ^ actual.length;
  for (let i = 0; i < actual.length; i++) difference |= actual[i]! ^ (expected[i] ?? 0);
  return difference === 0;
}

export async function fingerprint(text: string): Promise<string> {
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))).slice(0, 32);
}
