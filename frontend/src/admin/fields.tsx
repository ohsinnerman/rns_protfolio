import { useId } from "preact/hooks";
import type { Block } from "../content/defaults";
import { MoveButtons } from "./MoveButtons";
import { moved } from "./order";

type TextProps = { label: string; value: string; max: number; onChange: (value: string) => void; long?: boolean; type?: "text" | "tel" | "email" };

export function Text({ label, value, max, onChange, long, type = "text" }: TextProps) {
  const id = useId();
  return (
    <div class="field">
      <label for={id}>{label}</label>
      {long
        ? <textarea id={id} rows={3} maxLength={max} value={value} onInput={(e) => onChange(e.currentTarget.value)} />
        : <input id={id} type={type as "text"} maxLength={max} value={value} autocomplete="off" onInput={(e) => onChange(e.currentTarget.value)} />}
    </div>
  );
}

/** A heading with the text under it. */
export function BlockFields({ value, onChange }: { value: Block; onChange: (value: Block) => void }) {
  return (
    <>
      <Text label="Heading" value={value.title} max={120} onChange={(title) => onChange({ ...value, title })} />
      <Text label="Text" value={value.text} max={600} long onChange={(text) => onChange({ ...value, text })} />
    </>
  );
}

/** A list of headings with text, such as the questions. */
export function BlockList({ list, max, name, titleLabel = "Heading", onChange }: { list: Block[]; max: number; name: string; titleLabel?: string; onChange: (list: Block[]) => void }) {
  return (
    <div>
      <ol class="rows">
        {list.map((entry, i) => (
          <li key={i}>
            <div class="row-top">
              <strong>{entry.title || `New ${name}`}</strong>
              <MoveButtons at={i} count={list.length} name={entry.title || name} onMove={(to) => onChange(moved(list, i, to))} />
              <span class="row-actions"><button type="button" class="text-button" onClick={() => onChange(list.filter((_, k) => k !== i))}>Remove</button></span>
            </div>
            <Text label={titleLabel} value={entry.title} max={120} onChange={(title) => onChange(list.map((o, k) => (k === i ? { ...o, title } : o)))} />
            <Text label="Text" value={entry.text} max={600} long onChange={(text) => onChange(list.map((o, k) => (k === i ? { ...o, text } : o)))} />
          </li>
        ))}
      </ol>
      {list.length < max && <button type="button" class="chip" onClick={() => onChange([...list, { title: "", text: "" }])}>Add a {name}</button>}
    </div>
  );
}

/** Short choices, one on each line. */
export function Lines({ label, value, onChange }: { label: string; value: string[]; onChange: (value: string[]) => void }) {
  const id = useId();
  return (
    <div class="field">
      <label for={id}>{label}</label>
      <textarea id={id} rows={Math.max(4, value.length + 1)} value={value.join("\n")} onInput={(e) => onChange(e.currentTarget.value.split("\n"))} />
    </div>
  );
}
