/**
 * The website text the admin can edit. The frontend holds the starting text (frontend/src/content/defaults.ts);
 * this only checks what is saved. Anything it does not know is left out.
 */
import { Invalid } from "./checks.js";

type Loose = Record<string, unknown>;
const object = (value: unknown): Loose => (value && typeof value === "object" && !Array.isArray(value) ? (value as Loose) : {});
const list = (value: unknown, max: number): unknown[] => (Array.isArray(value) ? value.slice(0, max) : []);

function words(value: unknown, max: number, name: string): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length > max) throw new Invalid(name, `${name}: keep it under ${max} characters.`);
  return text;
}
const lines = (value: unknown, count: number, max: number, name: string) => list(value, count).map((v) => words(v, max, name)).filter(Boolean);
const block = (value: unknown, name: string) => ({ title: words(object(value).title, 120, `${name} heading`), text: words(object(value).text, 600, `${name} text`) });
const pairs = (value: unknown, count: number, name: string) => list(value, count).map((v) => block(v, name)).filter((p) => p.title);
const color = (value: unknown, fallback: string) => (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
const image = (value: unknown) => (typeof value === "string" && /^[0-9a-f]{32}$/.test(value) ? value : "");
const key = (value: unknown) => (typeof value === "string" ? value.replace(/[^a-z0-9-]/gi, "").slice(0, 40) : "");

function tryItem(value: unknown) {
  const item = object(value), colors = object(item.colors), label = words(item.label, 30, "Button name");
  if (!label) throw new Invalid("label", "Try one on: every website needs a button name.");
  const show = item.show === "picture" ? "picture" : "drawing";
  if (show === "picture" && !image(item.image)) throw new Invalid("image", `Try one on: add a screenshot for ${label}, or use a drawing.`);
  return {
    id: key(item.id) || crypto.randomUUID(),
    label,
    hidden: item.hidden === true,
    show,
    drawing: key(item.drawing),
    name: words(item.name, 60, `${label} business name`),
    address: words(item.address, 80, `${label} address`),
    menu: lines(item.menu, 4, 24, `${label} menu`),
    heading: words(item.heading, 70, `${label} heading`),
    line: words(item.line, 120, `${label} line`),
    button: words(item.button, 40, `${label} button`),
    chips: lines(item.chips, 3, 30, `${label} small labels`),
    colors: { page: color(colors.page, "#ffffff"), ink: color(colors.ink, "#111111"), button: color(colors.button, "#111111"), buttonInk: color(colors.buttonInk, "#ffffff") },
    image: image(item.image),
    phoneImage: image(item.phoneImage),
  };
}

export type Content = ReturnType<typeof cleanContent>;

export function cleanContent(input: unknown) {
  const c = object(input), wear = object(c.try), path = object(c.path), booking = object(c.booking), contact = object(c.contact);
  const items = list(wear.items, 16).map(tryItem);
  if (!items.some((i) => !i.hidden)) throw new Invalid("items", "Try one on: keep at least one website showing.");
  return {
    hero: block(c.hero, "Opening"),
    try: { ...block(wear, "Try one on"), items },
    statement: block(c.statement, "Statement"),
    portfolio: block(c.portfolio, "Portfolio"),
    path: { title: words(path.title, 120, "Steps heading"), steps: pairs(path.steps, 8, "Step") },
    included: pairs(c.included, 12, "Every website comes with"),
    questions: pairs(c.questions, 20, "Question"),
    about: block(c.about, "About"),
    booking: { fields: lines(booking.fields, 20, 60, "Types of business"), needs: lines(booking.needs, 12, 60, "Needs"), times: lines(booking.times, 16, 20, "Times") },
    contact: { phone: words(contact.phone, 30, "Phone"), whatsapp: words(contact.whatsapp, 30, "WhatsApp"), email: words(contact.email, 120, "Email"), address: words(contact.address, 300, "Address") },
  };
}

/** What visitors get: hidden websites stay in the admin page. */
export const forVisitors = (content: Content) => ({ ...content, try: { ...content.try, items: content.try.items.filter((i) => !i.hidden) } });
export const picturesIn = (content: Content | null) => (content?.try.items ?? []).flatMap((i) => [i.image, i.phoneImage]).filter(Boolean);
