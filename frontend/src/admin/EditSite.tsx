import { useEffect, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { complete, DEFAULTS, type Content } from "../content/defaults";
import { BlockFields, BlockList, Lines, Text } from "./fields";
import { TryEditor } from "./TryEditor";
import type { Call, Site } from "./types";

export type Draft = { saved: Content; now: Content };
export const changed = (draft: Draft | null) => !!draft && JSON.stringify(draft.saved) !== JSON.stringify(draft.now);

type Props = { draft: Draft | null; onDraft: (draft: Draft) => void; sites: Site[]; call: Call; onBack: () => void };

/** Edits the words on the public website. Unsaved changes are kept while moving between tabs. */
export function EditSite({ draft, onDraft, sites, call, onBack }: Props) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const dirty = changed(draft);

  const load = () => {
    setProblem("");
    call<{ content: Partial<Content> | null }>("/content")
      .then(({ content }) => { const saved = complete(content); onDraft({ saved, now: saved }); })
      .catch((error) => setProblem(error instanceof Error ? error.message : "Could not load. Try again."));
  };
  useEffect(() => { if (!draft) load(); }, []);

  if (!draft)
    return <div class="admin-note">{problem ? <><p role="alert">{problem}</p><button type="button" class="button" onClick={load}>Try again</button></> : <p role="status">Loading</p>}</div>;

  const { saved, now } = draft;
  const set = (change: Partial<Content>) => { setDone(""); onDraft({ saved, now: { ...now, ...change } }); };
  const save = async () => {
    setBusy(true);
    setProblem("");
    try {
      const result = await call<{ content: Content; rebuilding: boolean }>("/content", { method: "PUT", body: { content: now } });
      const next = complete(result.content);
      onDraft({ saved: next, now: next });
      setDone("Saved. Our website shows it now.");
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Not saved. Try again.");
    }
    setBusy(false);
  };

  /** One part of the website. A plain function, not a component, so typing never closes it or loses focus. */
  const part = (key: keyof Content, title: string, where: string, fields: ComponentChildren, open = false) => (
    <details class="part" open={open} key={key}>
      <summary><h2>{title}</h2><span class="soft">{where}</span></summary>
      <div class="part-body">
        {fields}
        {JSON.stringify(now[key]) !== JSON.stringify(DEFAULTS[key]) && <button type="button" class="text-button" onClick={() => set({ [key]: DEFAULTS[key] })}>Put back the original</button>}
      </div>
    </details>
  );

  return (
    <div class="editor">
      <div class="admin-head">
        <h1>Edit our website</h1>
        <div class="actions"><a class="button quiet" href="/" target="_blank" rel="noopener">See our website</a><button type="button" class="button quiet" onClick={onBack}>Back to websites</button></div>
      </div>

      {part("try", "Try one on", "Home page", <>
        <BlockFields value={now.try} onChange={(b) => set({ try: { ...now.try, ...b } })} />
        <h3>Websites in it</h3>
        <TryEditor items={now.try.items} sites={sites} call={call} onChange={(items) => set({ try: { ...now.try, items } })} />
      </>, true)}
      {part("hero", "Opening", "Top of the home page", <BlockFields value={now.hero} onChange={(hero) => set({ hero })} />)}
      {part("statement", "Statement", "Coloured section on the home page", <BlockFields value={now.statement} onChange={(statement) => set({ statement })} />)}
      {part("portfolio", "Portfolio", "Home page", <BlockFields value={now.portfolio} onChange={(portfolio) => set({ portfolio })} />)}
      {part("path", "Steps", "Home page", <>
        <Text label="Heading" value={now.path.title} max={120} onChange={(title) => set({ path: { ...now.path, title } })} />
        <BlockList list={now.path.steps} max={8} name="step" onChange={(steps) => set({ path: { ...now.path, steps } })} />
      </>)}
      {part("included", "Every website comes with", "Websites page", <BlockList list={now.included} max={12} name="point" onChange={(included) => set({ included })} />)}
      {part("questions", "Questions", "How we work page", <BlockList list={now.questions} max={20} name="question" titleLabel="Question" onChange={(questions) => set({ questions })} />)}
      {part("about", "About", "Top of the About page", <BlockFields value={now.about} onChange={(about) => set({ about })} />)}
      {part("booking", "Booking form", "Choices people can pick. One on each line", <>
        <Lines label="What do you do?" value={now.booking.fields} onChange={(fields) => set({ booking: { ...now.booking, fields } })} />
        <Lines label="What do you need?" value={now.booking.needs} onChange={(needs) => set({ booking: { ...now.booking, needs } })} />
        <Lines label="Times" value={now.booking.times} onChange={(times) => set({ booking: { ...now.booking, times } })} />
      </>)}
      {part("contact", "Contact details", "Bottom of every page. Empty ones are left out", <div class="pair">
        <Text label="Phone" type="tel" value={now.contact.phone} max={30} onChange={(phone) => set({ contact: { ...now.contact, phone } })} />
        <Text label="WhatsApp" type="tel" value={now.contact.whatsapp} max={30} onChange={(whatsapp) => set({ contact: { ...now.contact, whatsapp } })} />
        <Text label="Email" type="email" value={now.contact.email} max={120} onChange={(email) => set({ contact: { ...now.contact, email } })} />
        <Text label="Address" value={now.contact.address} max={300} onChange={(address) => set({ contact: { ...now.contact, address } })} />
      </div>)}

      <div class="save-bar">
        <p role="status" class={problem ? "error" : ""}>{problem || (dirty ? "Changes not saved yet" : done || "No changes")}</p>
        {dirty && <button type="button" class="chip" disabled={busy} onClick={() => { setProblem(""); onDraft({ saved, now: saved }); }}>Undo all</button>}
        <button type="button" class="button" disabled={busy || !dirty} onClick={() => void save()}>{busy ? "Saving" : "Save changes"}</button>
      </div>
    </div>
  );
}
