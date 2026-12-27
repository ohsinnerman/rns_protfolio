import { useMemo, useRef, useState } from "preact/hooks";
import { Arrange } from "./Arrange";
import { Preview } from "./Preview";
import { Present } from "./Present";
import { SiteForm } from "./SiteForm";
import type { Call, Domain, Portfolio, Site } from "./types";

type Editing = { site?: Site; domain?: string } | null;

function DomainTitle({ domain, count, call, reload, onArrange }: { domain: Domain; count: number; call: Call; reload: () => Promise<void>; onArrange: () => void }) {
  const [editing, setEditing] = useState(false);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const run = async (work: () => Promise<unknown>) => {
    setProblem("");
    try { await work(); await reload(); setEditing(false); } catch (error) { setProblem(error instanceof Error ? error.message : "Try again."); }
  };

  if (!editing)
    return <div class="domain-title"><h2>{domain.name}</h2><span class="soft">{count === 1 ? "1 website" : `${count} websites`}</span><span class="domain-actions">{count > 1 && <button type="button" class="text-button" onClick={onArrange}>Arrange</button>}<button type="button" class="text-button" onClick={() => setEditing(true)}>Rename</button></span></div>;
  return (
    <form class="domain-title" onSubmit={(e) => { e.preventDefault(); void run(() => call(`/domains/${domain.id}`, { method: "PATCH", body: { name: input.current!.value } })); }}>
      <input ref={input} aria-label="Name of this type" defaultValue={domain.name} maxLength={40} autofocus />
      <button class="chip">Save</button>
      <button type="button" class="chip" onClick={() => setEditing(false)}>Cancel</button>
      {count === 0 && <button type="button" class="chip" onClick={() => void run(() => call(`/domains/${domain.id}`, { method: "DELETE" }))}>Remove type</button>}
      {problem && <p class="error" role="alert">{problem}</p>}
    </form>
  );
}

type Props = { data: Portfolio; call: Call; reload: () => Promise<void>; fresh: number; unsaved: boolean; onRequests: () => void; onEdit: () => void };

/** The second tab, for making changes: every website grouped by type, plus the way to Requests and the website's own text. */
export function Websites({ data, call, reload, fresh, unsaved, onRequests, onEdit }: Props) {
  // "types", or the id of the type whose websites are being arranged
  const [arranging, setArranging] = useState("");
  const [only, setOnly] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [showing, setShowing] = useState<string | null>(null);

  const words = search.trim().toLowerCase();
  const groups = useMemo(
    () => data.domains
      .filter((d) => !only || d.id === only)
      .map((domain) => ({ domain, sites: data.sites.filter((s) => s.domain === domain.id && `${s.name} ${s.note} ${domain.name}`.toLowerCase().includes(words)) }))
      .filter(({ sites }) => !words || sites.length),
    [data, only, words],
  );
  const inOrder = groups.flatMap((g) => g.sites);
  const placeholders = data.sites.filter((s) => s.sample).length;

  return (
    <>
      <div class="admin-head">
        <h1>All websites</h1>
        <div class="actions">
          <button type="button" class="button" onClick={() => setEditing({ domain: only })}>Add a website</button><button type="button" class="button quiet" onClick={onRequests}>Requests{fresh > 0 && <span class="count">{fresh} new</span>}</button>
          <button type="button" class="button quiet" onClick={onEdit}>Edit our website{unsaved && <span class="count">Not saved</span>}</button>
          <button type="button" class="button quiet" onClick={() => setArranging("types")}>Arrange types</button>
        </div>
        {placeholders > 0 && <p class="soft">{placeholders === 1 ? "1 is a placeholder" : `${placeholders} are placeholders`}, with made-up names. Edit one and add a real link to replace it.</p>}
      </div>

      <div class="filters">
        <div class="filter-row" role="group" aria-label="Type of business">
          <button type="button" class="chip" aria-pressed={!only} onClick={() => setOnly("")}>All {data.sites.length}</button>
          {data.domains.map((d) => <button type="button" class="chip" key={d.id} aria-pressed={only === d.id} onClick={() => setOnly(d.id)}>{d.name} {data.sites.filter((s) => s.domain === d.id).length}</button>)}
        </div>
        <div class="search"><input type="search" placeholder="Find a website" aria-label="Find a website" value={search} onInput={(e) => setSearch(e.currentTarget.value)} /></div>
      </div>

      {groups.map(({ domain, sites }) => (
        <section class="domain" key={domain.id} aria-label={domain.name}>
          <DomainTitle domain={domain} count={data.sites.filter((s) => s.domain === domain.id).length} call={call} reload={reload} onArrange={() => setArranging(domain.id)} />
          <div class="cards">
            {sites.map((site) => (
              <article class="card" key={site.id}>
                <button type="button" class="card-preview" onClick={() => setShowing(site.id)} aria-label={`Show ${site.name}`}><Preview site={site} /></button>
                <div class="card-text">
                  <h3>{site.name}</h3>
                  {site.sample && <span class="tag">Placeholder</span>}
                  {site.note && <p class="soft">{site.note}</p>}
                </div>
                <div class="card-actions">
                  <button type="button" class="text-button" onClick={() => setShowing(site.id)}>Show</button>
                  <button type="button" class="text-button" onClick={() => setEditing({ site })}>Edit</button>
                  {site.url && <a class="text-button" href={site.url} target="_blank" rel="noopener noreferrer">Open website</a>}
                </div>
              </article>
            ))}
            {!words && <button type="button" class="card-add" onClick={() => setEditing({ domain: domain.id })}>Add to {domain.name}</button>}
          </div>
        </section>
      ))}
      {!groups.length && <p class="admin-note">No website matches that.</p>}

      {arranging && (
        <Arrange title={arranging === "types" ? "Arrange types" : `Arrange ${data.domains.find((d) => d.id === arranging)?.name}`} kind={arranging === "types" ? "domains" : "sites"}
          list={arranging === "types" ? data.domains : data.sites.filter((s) => s.domain === arranging)} call={call} onClose={() => setArranging("")} onSaved={async () => { await reload(); setArranging(""); }} />
      )}
      {editing && <SiteForm site={editing.site} startIn={editing.domain} domains={data.domains} call={call} onClose={() => setEditing(null)} onSaved={async () => { await reload(); setEditing(null); }} />}
      {showing && <Present sites={inOrder} domains={data.domains} start={showing} onClose={() => setShowing(null)} />}
    </>
  );
}
