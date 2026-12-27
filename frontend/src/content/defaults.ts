/**
 * The website's starting text. Once the admin saves changes, the saved text is used instead.
 * "Put back the original" in the admin page returns to what is written here.
 */
import { BRAND } from "../lib/brand";
import { FEATURED, type SampleSite } from "../samples/data";

export type Block = { title: string; text: string };
export type TryItem = {
  id: string;
  /** The button people press, such as "Travel". */
  label: string;
  hidden: boolean;
  show: "drawing" | "picture";
  /** Which drawn sample to start from. */
  drawing: string;
  name: string;
  address: string;
  menu: string[];
  heading: string;
  line: string;
  button: string;
  chips: string[];
  colors: SampleSite["colors"];
  /** Screenshots, used when show is "picture". */
  image: string;
  phoneImage: string;
};
export type Content = {
  hero: Block;
  try: Block & { items: TryItem[] };
  statement: Block;
  portfolio: Block;
  path: { title: string; steps: Block[] };
  included: Block[];
  questions: Block[];
  about: Block;
  booking: { fields: string[]; needs: string[]; times: string[] };
  contact: { phone: string; whatsapp: string; email: string; address: string };
};

export const fromSample = (s: SampleSite): TryItem => ({
  id: s.id, label: s.kind, hidden: false, show: "drawing", drawing: s.id, name: s.name, address: s.address, menu: s.menu,
  heading: s.heading, line: s.line, button: s.button, chips: s.chips, colors: s.colors, image: "", phoneImage: "",
});

export const DEFAULTS: Content = {
  hero: { title: "Every pixel finds its place", text: `${BRAND} designs and builds websites for travel companies, restaurants, schools, clinics, shops and factories.` },
  try: { title: "Try one on", text: "Choose a type of business and see how different its website should be. Samples, for businesses we made up.", items: FEATURED.map(fromSample) },
  statement: { title: "A clinic is not a café", text: "So their websites should not look alike. We start with what your customers ask, then design the one website that answers it." },
  portfolio: { title: "Our portfolio stays face down until the demo", text: "It is sorted by type of business. Choose yours and we turn those websites over with you, live." },
  path: {
    title: "Call to live, in four moves",
    steps: [
      { title: "Demo", text: "We show you websites close to your business. You tell us what yours must do." },
      { title: "Plan", text: "You get the list of pages and the price in writing." },
      { title: "Build", text: "You see the design first, then the working pages, week by week." },
      { title: "Launch", text: "We put it on your domain and stay with it." },
    ],
  },
  included: [
    { title: "A design of its own", text: "Colours, type and pictures chosen for your business." },
    { title: "A phone version that works", text: "Most visitors will open it there first." },
    { title: "A way to reach you", text: "An enquiry form, a call button and WhatsApp." },
    { title: "Your own domain", text: "We connect it and take care of the hosting." },
    { title: "A basic search setup", text: "So Google can read your pages and show them." },
    { title: "Changes after launch", text: "New photos, new prices, a new page when you need one." },
  ],
  questions: [
    { title: "Do I need an account to see your portfolio?", text: "No. Book a demo and we open the websites for you on the call." },
    { title: "I already have a website. Can you redo it?", text: "Yes. Bring the link to the demo. We keep what works and rebuild the rest." },
    { title: "I do not have photos or text. Is that a problem?", text: "No. We help you write the pages and tell you which photos to take." },
    { title: "Can people buy or book on the website?", text: "Yes. Shops, table bookings and appointment requests can all be part of it." },
    { title: "What does it cost?", text: "It depends on the pages you need, so the price comes with the written plan after the demo." },
  ],
  about: { title: "We care about every pixel", text: `We are ${BRAND}, a small team from Karnataka, India. We design and build websites for businesses of every kind.` },
  booking: {
    fields: ["Travel", "Restaurant", "School", "Healthcare", "Retail", "Manufacturing", "Something else"],
    needs: ["A new website", "A redesign", "An online shop", "Not sure yet"],
    times: ["11 am", "12 noon", "3 pm", "4 pm", "5 pm", "6 pm"],
  },
  contact: { phone: "", whatsapp: "", email: "", address: "" },
};

/** Fills anything missing from saved text with the starting text, so an older save never breaks the page. */
export function complete(saved: Partial<Content> | null | undefined): Content {
  if (!saved) return DEFAULTS;
  const d = DEFAULTS, items = saved.try?.items?.length ? saved.try.items : d.try.items;
  const filled = <T,>(list: T[] | undefined, start: T[]) => (list?.length ? list : start);
  // a page never goes without its heading
  const block = (now: Block | undefined, start: Block): Block => ({ title: now?.title || start.title, text: now?.text ?? start.text });
  return {
    hero: block(saved.hero, d.hero),
    try: { ...block(saved.try, d.try), items },
    statement: block(saved.statement, d.statement),
    portfolio: block(saved.portfolio, d.portfolio),
    path: { title: saved.path?.title || d.path.title, steps: filled(saved.path?.steps, d.path.steps) },
    included: filled(saved.included, d.included),
    questions: saved.questions ?? d.questions,
    about: block(saved.about, d.about),
    booking: { fields: filled(saved.booking?.fields, d.booking.fields), needs: filled(saved.booking?.needs, d.booking.needs), times: filled(saved.booking?.times, d.booking.times) },
    contact: { ...d.contact, ...saved.contact },
  };
}
