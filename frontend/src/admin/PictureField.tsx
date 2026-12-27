import { useId, useState } from "preact/hooks";
import { imageUrl } from "../lib/api";
import { shrink } from "./shrink";
import type { Call } from "./types";

/** Uploads a screenshot straight away and hands back its id. */
export function PictureField({ label, value, call, onChange }: { label: string; value: string; call: Call; onChange: (id: string) => void }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const choose = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setProblem("");
    try { onChange((await call<{ id: string }>("/images", { method: "POST", body: await shrink(file) })).id); } catch (error) { setProblem(error instanceof Error ? error.message : "Try again."); }
    input.value = "";
    setBusy(false);
  };
  return (
    <div class="field">
      <label for={id}>{label}</label>
      {value && <img class="chosen" src={imageUrl(value)} alt="" />}
      <input id={id} type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(e) => void choose(e.currentTarget)} />
      {busy && <p role="status">Uploading</p>}
      {value && !busy && <button type="button" class="text-button" onClick={() => onChange("")}>Remove screenshot</button>}
      {problem && <p class="error" role="alert">{problem}</p>}
    </div>
  );
}
