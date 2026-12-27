/** Small input checks. Each returns clean text, or throws a message that is safe to show. */
export class Invalid extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

type Body = Record<string, unknown>;

export function text(body: Body, field: string, max: number, required = ""): string {
  const value = typeof body[field] === "string" ? (body[field] as string).trim() : "";
  if (!value && required) throw new Invalid(field, required);
  if (value.length > max) throw new Invalid(field, `Keep this under ${max} characters.`);
  return value;
}

export function phone(body: Body): string {
  const value = text(body, "phone", 24, "Add your phone number.");
  const digits = value.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) throw new Invalid("phone", "Add a number with 10 to 15 digits.");
  return value;
}

/** Accepts example.com as well as a full address. Only web addresses get through. */
export function webAddress(body: Body): string {
  const value = text(body, "url", 300);
  if (!value) return "";
  const full = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  let url: URL;
  try {
    url = new URL(full);
  } catch {
    throw new Invalid("url", "That link does not look right.");
  }
  if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) throw new Invalid("url", "Use a web link, such as https://example.com.");
  return url.href;
}

export const slug = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
