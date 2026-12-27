import { useEffect, useRef, useState } from "preact/hooks";
import type { InputHTMLAttributes } from "preact";
import { useSearch } from "wouter-preact";
import { useContent } from "../content/Content";
import { api, ApiError } from "../lib/api";
import { nextDays } from "../lib/options";
import { tellTiles } from "../tiles/stage";

type Kind = "demo" | "question";
type Errors = Record<string, string>;
const NEEDED: Record<Kind, Record<string, string>> = {
  demo: { name: "Add your name.", business: "Add your business name.", phone: "Add a number with at least 10 digits.", field: "Choose what you do.", day: "Choose a day.", time: "Choose a time." },
  question: { name: "Add your name.", phone: "Add a number with at least 10 digits.", message: "Write your question." },
};

const value = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? "").trim();
const complete = (form: HTMLFormElement, name: string) => (name === "phone" ? value(form, name).replace(/\D/g, "").length >= 10 : value(form, name) !== "");

function Choices({ name, options, type = "radio", error }: { name: string; options: string[]; type?: "radio" | "checkbox"; error?: string }) {
  return (
    <>
      <div class="choices">{options.map((o) => <label key={o}><input type={type} name={name} value={o} aria-describedby={error ? `error-${name}` : undefined} /><span>{o}</span></label>)}</div>
      {error && <p class="error" id={`error-${name}`}>{error}</p>}
    </>
  );
}

function Field({ name, label, error, ...rest }: { name: string; label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div class="field">
      <label for={`book-${name}`}>{label}</label>
      <input id={`book-${name}`} name={name} aria-invalid={!!error} aria-describedby={error ? `error-${name}` : undefined} {...rest} />
      {error && <p class="error" id={`error-${name}`}>{error}</p>}
    </div>
  );
}

export function Book() {
  const { booking } = useContent();
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const search = useSearch();
  const [kind, setKind] = useState<Kind>("demo");
  const [days, setDays] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState("");
  const demo = kind === "demo";

  // days depend on today's date, so they are worked out on the visitor's device
  useEffect(() => setDays(nextDays()), []);
  useEffect(() => {
    const asked = new URLSearchParams(search);
    setKind(asked.has("ask") ? "question" : "demo");
    const wanted = asked.get("for");
    if (wanted) requestAnimationFrame(() => { const input = form.current?.querySelector<HTMLInputElement>(`[name=field][value="${CSS.escape(wanted)}"]`); if (input) { input.checked = true; progress(); } });
  }, [search]);
  useEffect(() => { progress(); return () => tellTiles({ filled: 0 }); }, [kind]);
  useEffect(() => { if (sent) done.current?.focus(); }, [sent]);

  const progress = () => {
    if (!form.current) return;
    const names = Object.keys(NEEDED[kind]);
    tellTiles({ filled: names.filter((n) => complete(form.current!, n)).length / names.length });
  };
  const onInput = (event: Event) => {
    const { name } = event.target as HTMLInputElement;
    if (errors[name] && complete(form.current!, name)) setErrors({ ...errors, [name]: "" });
    progress();
  };

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    const el = form.current!;
    const wrong = Object.fromEntries(Object.entries(NEEDED[kind]).filter(([name]) => !complete(el, name)));
    setErrors(wrong);
    const first = Object.keys(wrong)[0];
    if (first) return el.querySelector<HTMLElement>(`[name=${first}]`)?.focus();

    setSending(true);
    setProblem("");
    const read = (name: string) => value(el, name);
    try {
      await api("/enquiries", { method: "POST", body: { kind, name: read("name"), business: read("business"), phone: read("phone"), field: read("field"), needs: new FormData(el).getAll("needs"), day: read("day"), time: read("time"), message: read("message"), website: read("website") } });
      tellTiles({ filled: 1 });
      setSent(demo ? `${read("day")} at ${read("time")}. We will confirm on ${read("phone")}.` : `We will reply on ${read("phone")}.`);
    } catch (error) {
      if (error instanceof ApiError && error.field) setErrors({ [error.field]: error.message });
      setProblem(`${error instanceof Error ? error.message : "Please try again."} Nothing was sent, and your answers are still here.`);
    }
    setSending(false);
  };

  return (
    <section class="book" data-pose="book">
      <div>
        <h1>{demo ? "Book a demo" : "Ask us"}</h1>
        <p>{demo ? "Pick a time. We open websites close to your business and talk through yours. No account, nothing to install." : "Write your question and we will reply on WhatsApp."}</p>
      </div>
      <div>
        {sent ? (
          <div class="panel" ref={done} tabIndex={-1} role="status">
            <h2>{demo ? "Request sent" : "Question sent"}</h2>
            <p class="large">{sent}</p>
            <button type="button" class="button start" onClick={() => { setSent(""); tellTiles({ filled: 0 }); }}>Send another</button>
          </div>
        ) : (
          <form class="panel" ref={form} noValidate onSubmit={onSubmit} onInput={onInput}>
            <div class="switch" role="group" aria-label="What would you like to do?">
              <button type="button" aria-pressed={demo} onClick={() => { setKind("demo"); setErrors({}); }}>Book a demo</button>
              <button type="button" aria-pressed={!demo} onClick={() => { setKind("question"); setErrors({}); }}>Ask a question</button>
            </div>
            <div class="pair">
              <Field name="name" label="Your name" autocomplete="name" error={errors.name} />
              <Field name="business" label={demo ? "Business name" : "Business name, optional"} autocomplete="organization" error={errors.business} />
            </div>
            <Field name="phone" label="WhatsApp number" type="tel" inputMode="tel" autocomplete="tel" placeholder="+91" error={errors.phone} />
            {demo && (
              <>
                <fieldset><legend>What do you do?</legend><Choices name="field" options={booking.fields} error={errors.field} /></fieldset>
                <fieldset><legend>What do you need? Choose any</legend><Choices name="needs" options={booking.needs} type="checkbox" /></fieldset>
                <fieldset class="days"><legend>Day</legend><Choices name="day" options={days} error={errors.day} /></fieldset>
                <fieldset><legend>Time, India</legend><Choices name="time" options={booking.times} error={errors.time} /></fieldset>
              </>
            )}
            <div class="field">
              <label for="book-message">{demo ? "Anything we should know? Optional" : "Your question"}</label>
              <textarea id="book-message" name="message" rows={demo ? 3 : 5} maxLength={2000} aria-invalid={!!errors.message} />
              {errors.message && <p class="error">{errors.message}</p>}
            </div>
            <label class="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autocomplete="off" /></label>
            <div>
              <button class="button" disabled={sending}>{sending ? "Sending" : demo ? "Book a demo" : "Send question"}</button>
              {problem && <p class="error" role="alert">{problem}</p>}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
