import { useState } from "preact/hooks";
import type { Call, Enquiry, Status } from "./types";

const STATUSES: [Status, string][] = [["new", "New"], ["called", "Called"], ["done", "Done"]];
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
/** wa.me needs the country code. A plain 10-digit number is taken as Indian. */
const whatsapp = (phone: string) => { const digits = phone.replace(/\D/g, "").replace(/^0+/, ""); return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`; };

function Request({ item, call, onSaved, onRemoved }: { item: Enquiry; call: Call; onSaved: (status: Status) => void; onRemoved: () => void }) {
  const [sure, setSure] = useState(false);
  const [problem, setProblem] = useState("");
  const run = async (work: () => Promise<unknown>, done: () => void) => {
    setProblem("");
    try { await work(); done(); } catch (error) { setProblem(error instanceof Error ? error.message : "Try again."); }
  };
  return (
    <article class={`request ${item.status}`}>
      <div>
        <h2>{item.name}</h2>
        <p>{[item.business, item.field].filter(Boolean).join(", ")}</p>
        <p class="soft small">Sent {when(item.created_at)}</p>
      </div>
      <div>
        {item.kind === "demo" ? <p class="slot">{item.day}, {item.time}</p> : <p class="slot">Question</p>}
        {item.needs && <p>Needs: {item.needs}</p>}
        {item.message && <p class="message">{item.message}</p>}
      </div>
      <div class="request-actions">
        <a class="button small" href={whatsapp(item.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a class="chip" href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>Call {item.phone}</a>
        <div class="switch three" role="group" aria-label={`Status of ${item.name}`}>
          {STATUSES.map(([status, label]) => <button type="button" key={status} aria-pressed={item.status === status} onClick={() => void run(() => call(`/enquiries/${item.id}`, { method: "PATCH", body: { status } }), () => onSaved(status))}>{label}</button>)}
        </div>
        <button type="button" class="text-button" onClick={() => (sure ? void run(() => call(`/enquiries/${item.id}`, { method: "DELETE" }), onRemoved) : setSure(true))}>{sure ? "Remove for good?" : "Remove"}</button>
        {problem && <p class="error" role="alert">{problem}</p>}
      </div>
    </article>
  );
}

/** The second tab: demo bookings and questions, newest first. */
export function Requests({ list, call, onChange }: { list: Enquiry[]; call: Call; onChange: (list: Enquiry[]) => void }) {
  return (
    <>
      <div class="admin-head"><h1>Requests</h1></div>
      {list.length ? list.map((item) => (
        <Request key={item.id} item={item} call={call}
          onSaved={(status) => onChange(list.map((e) => (e.id === item.id ? { ...e, status } : e)))}
          onRemoved={() => onChange(list.filter((e) => e.id !== item.id))} />
      )) : <p class="admin-note">No requests yet. Demo bookings and questions from the website will show here.</p>}
    </>
  );
}
