import { useState } from "preact/hooks";
import { Present } from "./Present";
import { Preview } from "./Preview";
import type { Portfolio } from "./types";

const HIDE = "rns-hide-samples";
const read = () => { try { return localStorage.getItem(HIDE) === "yes"; } catch { return false; } };

/** The first tab, and the one to have open on a call: every website by type, with nothing to edit and no client details. */
export function Demo({ data, onManage }: { data: Portfolio; onManage: () => void }) {
  const [only, setOnly] = useState("");
  const [showing, setShowing] = useState<string | null>(null);
  const [realOnly, setRealOnly] = useState(read);

  const sites = data.sites.filter((s) => !realOnly || !s.sample);
  const groups = data.domains
    .map((domain) => ({ domain, sites: sites.filter((s) => s.domain === domain.id) }))
    .filter((g) => g.sites.length);
  const chosen = groups.some((g) => g.domain.id === only) ? only : "";
  const shown = groups.filter((g) => !chosen || g.domain.id === chosen);
  const inOrder = shown.flatMap((g) => g.sites);
  const toggle = () => { try { localStorage.setItem(HIDE, realOnly ? "no" : "yes"); } catch { /* private browsing */ } setRealOnly(!realOnly); };

  return (
    <>
      <div class="admin-head">
        <h1>Our websites</h1>
        <button type="button" class="button" disabled={!inOrder.length} onClick={() => setShowing(inOrder[0]!.id)}>Start showing</button>
      </div>
      <div class="filter-row demo-filters" role="group" aria-label="Type of business">
        <button type="button" class="chip" aria-pressed={!chosen} onClick={() => setOnly("")}>All</button>
        {groups.map(({ domain }) => <button type="button" class="chip" key={domain.id} aria-pressed={chosen === domain.id} onClick={() => setOnly(domain.id)}>{domain.name}</button>)}
      </div>

      <div class="demo-grid">
        {shown.flatMap(({ domain, sites: list }) => list.map((site) => (
          <button type="button" class="demo-card" key={site.id} onClick={() => setShowing(site.id)}>
            <span class="card-preview"><Preview site={site} /></span>
            <strong>{site.name}</strong>
            <span class="soft">{domain.name}</span>
            {site.sample && <span class="tag">Sample</span>}
          </button>
        )))}
      </div>
      {!shown.length && <div class="admin-note"><p>{realOnly && data.sites.length ? "Only samples so far, and they are hidden." : "No websites yet."}</p><button type="button" class="button" onClick={onManage}>Add a website</button></div>}

      {data.sites.some((s) => s.sample) && <label class="check"><input type="checkbox" checked={realOnly} onChange={toggle} /> Hide samples</label>}
      {showing && <Present sites={inOrder} domains={data.domains} start={showing} onClose={() => setShowing(null)} />}
    </>
  );
}
