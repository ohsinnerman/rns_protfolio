import { useState } from "preact/hooks";
import { fromSample, type TryItem } from "../content/defaults";
import { SAMPLES } from "../samples/data";
import { TryPicture } from "../samples/TryPicture";
import { Text } from "./fields";
import { MoveButtons } from "./MoveButtons";
import { moved } from "./order";
import { PictureField } from "./PictureField";
import type { Call, Site } from "./types";

const COLORS = [["page", "Background"], ["ink", "Text"], ["button", "Button"], ["buttonInk", "Button text"]] as const;
const newId = () => `own-${Math.random().toString(36).slice(2, 10)}`;
const split = (value: string) => value.split(",").map((v) => v.trimStart());

function Item({ item, sites, call, onChange }: { item: TryItem; sites: Site[]; call: Call; onChange: (item: TryItem) => void }) {
  const [phone, setPhone] = useState(false);
  const set = (change: Partial<TryItem>) => onChange({ ...item, ...change });
  // a real screenshot should not carry the made-up name of the drawing
  const drawn = SAMPLES.find((s) => s.id === item.drawing) ?? SAMPLES[0]!;
  const withPictures = sites.filter((s) => s.image);
  const useDrawing = (id: string) => {
    const sample = SAMPLES.find((s) => s.id === id);
    if (sample) set({ ...fromSample(sample), id: item.id, label: item.label, hidden: item.hidden, image: item.image, phoneImage: item.phoneImage });
  };
  const useSite = (id: string) => {
    const site = sites.find((s) => s.id === id);
    if (site) set({ show: "picture", name: site.name, address: site.url.replace(/^https?:\/\//, "").replace(/\/$/, ""), image: site.image ?? "", phoneImage: "" });
  };

  return (
    <div class="try-edit">
      <div class="try-look">
        <div class={`frame${phone ? " phone" : ""}`}><TryPicture item={item} phone={phone} /></div>
        <button type="button" class="text-button" onClick={() => setPhone(!phone)}>{phone ? "See it on a computer" : "See it on a phone"}</button>
      </div>
      <div class="try-fields">
        <Text label="Button name" value={item.label} max={30} onChange={(label) => set({ label })} />
        <div class="field">
          <span class="field-title">What to show</span>
          <div class="switch" role="group" aria-label="What to show">
            <button type="button" aria-pressed={item.show === "drawing"} onClick={() => set({ show: "drawing", name: item.name || drawn.name, address: item.address || drawn.address })}>A drawing</button>
            <button type="button" aria-pressed={item.show === "picture"} onClick={() => item.show !== "picture" && set({ show: "picture", ...(!item.image && { name: "", address: "" }) })}>A screenshot</button>
          </div>
        </div>

        {item.show === "picture" ? (
          <>
            <p class="notice">Everyone can see this, so use one the client is happy to share. Change the text above too if it still says samples.</p>
            {withPictures.length > 0 && (
              <div class="field">
                <label for={`site-${item.id}`}>Take one from your portfolio</label>
                <select id={`site-${item.id}`} value="" onChange={(e) => { useSite(e.currentTarget.value); e.currentTarget.value = ""; }}>
                  <option value="">Choose a website</option>
                  {withPictures.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}
            <PictureField label="Screenshot" value={item.image} call={call} onChange={(image) => set({ image })} />
            <PictureField label="Phone screenshot. Optional" value={item.phoneImage} call={call} onChange={(phoneImage) => set({ phoneImage })} />
            <div class="pair">
              <Text label="Business name" value={item.name} max={60} onChange={(name) => set({ name })} />
              <Text label="Address shown on top" value={item.address} max={80} onChange={(address) => set({ address })} />
            </div>
          </>
        ) : (
          <>
            <div class="field">
              <label for={`drawing-${item.id}`}>Drawing. Changing it brings its own words and colours</label>
              <select id={`drawing-${item.id}`} value={item.drawing} onChange={(e) => useDrawing(e.currentTarget.value)}>
                {SAMPLES.map((s) => <option key={s.id} value={s.id}>{s.plural}</option>)}
              </select>
            </div>
            <Text label="Heading" value={item.heading} max={70} onChange={(heading) => set({ heading })} />
            <Text label="Line under it" value={item.line} max={120} onChange={(line) => set({ line })} />
            <div class="pair">
              <Text label="Business name" value={item.name} max={60} onChange={(name) => set({ name })} />
              <Text label="Address shown on top" value={item.address} max={80} onChange={(address) => set({ address })} />
              <Text label="Button" value={item.button} max={40} onChange={(button) => set({ button })} />
              <Text label="Menu, with commas" value={item.menu.join(",")} max={90} onChange={(v) => set({ menu: split(v) })} />
            </div>
            <Text label="Small labels, with commas" value={item.chips.join(",")} max={90} onChange={(v) => set({ chips: split(v) })} />
            <div class="colors">{COLORS.map(([key, label]) => <label key={key}><input type="color" value={item.colors[key]} onInput={(e) => set({ colors: { ...item.colors, [key]: e.currentTarget.value } })} />{label}</label>)}</div>
          </>
        )}
      </div>
    </div>
  );
}

/** The list behind "Try one on": what is in it, in which order, and what each one shows. */
export function TryEditor({ items, sites, call, onChange }: { items: TryItem[]; sites: Site[]; call: Call; onChange: (items: TryItem[]) => void }) {
  const [open, setOpen] = useState("");
  const [removing, setRemoving] = useState("");
  const add = () => {
    const item: TryItem = { ...fromSample(SAMPLES[items.length % SAMPLES.length]!), id: newId() };
    onChange([...items, item]);
    setOpen(item.id);
  };
  return (
    <div>
      <ol class="rows">
        {items.map((item, i) => (
          <li key={item.id} class={item.hidden ? "is-hidden" : ""}>
            <div class="row-top">
              <strong>{item.label || "No name yet"}{item.hidden && <span class="tag">Hidden</span>}</strong>
              <MoveButtons at={i} count={items.length} name={item.label} onMove={(to) => onChange(moved(items, i, to))} />
              <span class="row-actions">
                <button type="button" class="text-button" aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? "" : item.id)}>{open === item.id ? "Close" : "Edit"}</button>
                <button type="button" class="text-button" onClick={() => onChange(items.map((o) => (o === item ? { ...o, hidden: !o.hidden } : o)))}>{item.hidden ? "Show" : "Hide"}</button>
                <button type="button" class="text-button" onClick={() => { if (removing === item.id) { onChange(items.filter((o) => o !== item)); setRemoving(""); } else setRemoving(item.id); }}>{removing === item.id ? "Remove it?" : "Remove"}</button>
              </span>
            </div>
            {open === item.id && <Item item={item} sites={sites} call={call} onChange={(next) => onChange(items.map((o) => (o.id === item.id ? next : o)))} />}
          </li>
        ))}
      </ol>
      {items.length < 16 && <button type="button" class="chip" onClick={add}>Add another</button>}
    </div>
  );
}
