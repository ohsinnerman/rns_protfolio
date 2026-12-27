import { useEffect, useRef, useState } from "preact/hooks";
import { MoveButtons } from "./MoveButtons";
import { moved } from "./order";
import type { Call } from "./types";

type Props = { title: string; kind: "domains" | "sites"; list: { id: string; name: string }[]; call: Call; onClose: () => void; onSaved: () => Promise<void> };

/** Changes the order of the types, or of the websites inside one type. */
export function Arrange({ title, kind, list, call, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [order, setOrder] = useState(list);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => { dialog.current!.showModal(); }, []);

  const save = async () => {
    setBusy(true);
    setProblem("");
    try {
      await call("/order", { method: "PUT", body: { [kind]: order.map((o) => o.id) } });
      await onSaved();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Not saved. Try again.");
      setBusy(false);
    }
  };

  return (
    <dialog ref={dialog} class="sheet" aria-labelledby="arrange-title" onClose={onClose}>
      <div class="sheet-body">
        <h2 id="arrange-title">{title}</h2>
        <p class="soft">The first one here is shown first, in Demo and in Websites.</p>
        <ol class="arrange">
          {order.map((entry, i) => (
            <li key={entry.id}>
              <strong>{entry.name}</strong>
              {i > 1 && <button type="button" class="text-button" onClick={() => setOrder(moved(order, i, 0))} aria-label={`Move ${entry.name} to the top`}>To top</button>}
              <MoveButtons at={i} count={order.length} name={entry.name} onMove={(to) => setOrder(moved(order, i, to))} />
            </li>
          ))}
        </ol>
        {problem && <p class="error" role="alert">{problem}</p>}
        <div class="actions sheet-end">
          <button type="button" class="button" disabled={busy} onClick={() => void save()}>{busy ? "Saving" : "Save order"}</button>
          <button type="button" class="chip" onClick={() => dialog.current!.close()}>Cancel</button>
        </div>
      </div>
    </dialog>
  );
}
