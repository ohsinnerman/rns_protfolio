import { useEffect, useRef, useState } from "preact/hooks";
import { ApiError, imageUrl } from "../lib/api";
import { shrink } from "./shrink";
import type { Call, Domain, Site } from "./types";

const NEW = "new-type";
type Props = { site?: Site; startIn?: string; domains: Domain[]; call: Call; onClose: () => void; onSaved: () => Promise<void> };

/** Adds a website, or changes one. Fills the screen on a phone. */
export function SiteForm({ site, startIn, domains, call, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [domain, setDomain] = useState(site?.domain || startIn || domains[0]?.id || NEW);
  const [picture, setPicture] = useState<File | null>(null);
  const [keepOld, setKeepOld] = useState(true);
  const [shown, setShown] = useState("");
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState<{ text: string; field?: string } | null>(null);

  useEffect(() => { dialog.current!.showModal(); }, []);
  useEffect(() => {
    if (!picture) return setShown(site?.image && keepOld ? imageUrl(site.image) : "");
    const address = URL.createObjectURL(picture);
    setShown(address);
    return () => URL.revokeObjectURL(address);
  }, [picture, keepOld]);

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setProblem(null);
    try {
      await work();
      await onSaved();
    } catch (error) {
      setProblem({ text: error instanceof Error ? error.message : "Please try again.", field: error instanceof ApiError ? error.field : undefined });
      setBusy(false);
    }
  };

  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    void run(async () => {
      let image = keepOld ? (site?.image ?? "") : "";
      if (picture) image = (await call<{ id: string }>("/images", { method: "POST", body: await shrink(picture) })).id;
      const body = { name: data.get("name"), url: data.get("url"), note: data.get("note"), image, domain: domain === NEW ? "" : domain, newDomain: domain === NEW ? data.get("newDomain") : "" };
      await call(site ? `/sites/${site.id}` : "/sites", { method: site ? "PUT" : "POST", body });
    });
  };
  const wrong = (field: string) => problem?.field === field;

  return (
    <dialog ref={dialog} class="sheet" aria-labelledby="site-title" onClose={onClose}>
      <form onSubmit={onSubmit}>
        <h2 id="site-title">{site ? "Edit website" : "Add a website"}</h2>
        <div class="field"><label for="site-name">Name</label><input id="site-name" name="name" defaultValue={site?.name} maxLength={80} required aria-invalid={wrong("name")} autocomplete="off" /></div>
        <div class="field">
          <label for="site-domain">Type of business</label>
          <select id="site-domain" value={domain} onChange={(e) => setDomain(e.currentTarget.value)}>
            {domains.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            <option value={NEW}>A new type</option>
          </select>
        </div>
        {domain === NEW && <div class="field"><label for="site-new">Name of the new type</label><input id="site-new" name="newDomain" maxLength={40} required autocomplete="off" /></div>}
        <div class="field"><label for="site-url">Link</label><input id="site-url" name="url" defaultValue={site?.url} inputMode="url" autocapitalize="none" autocomplete="off" placeholder="https://" aria-invalid={wrong("url")} /></div>
        <div class="field">
          <label for="site-picture">Screenshot</label>
          {shown && <img class="chosen" src={shown} alt="The screenshot you chose" />}
          <input id="site-picture" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setPicture(e.currentTarget.files?.[0] ?? null)} />
          {shown && !picture && <button type="button" class="text-button" onClick={() => setKeepOld(false)}>Remove screenshot</button>}
        </div>
        <div class="field"><label for="site-note">What to say about it. Optional</label><textarea id="site-note" name="note" rows={3} maxLength={300} defaultValue={site?.note} /></div>
        {problem && <p class="error" role="alert">{problem.text}</p>}
        <div class="actions">
          <button class="button" disabled={busy}>{busy ? "Saving" : "Save website"}</button>
          <button type="button" class="chip" onClick={() => dialog.current!.close()}>Cancel</button>
          {site && <button type="button" class="chip" disabled={busy} onClick={() => (sure ? void run(() => call(`/sites/${site.id}`, { method: "DELETE" })) : setSure(true))}>{sure ? "Remove for good?" : "Remove"}</button>}
        </div>
      </form>
    </dialog>
  );
}
