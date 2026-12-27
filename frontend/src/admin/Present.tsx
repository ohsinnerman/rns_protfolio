import { useEffect, useRef, useState } from "preact/hooks";
import { imageUrl } from "../lib/api";
import { findSample } from "../samples/data";
import { Sample } from "../samples/Sample";
import type { Domain, Site } from "./types";

/** One website at a time, full screen, for showing in a demo. */
export function Present({ sites, domains, start, onClose }: { sites: Site[]; domains: Domain[]; start: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(Math.max(0, sites.findIndex((s) => s.id === start)));
  const [phone, setPhone] = useState(false);
  const [live, setLive] = useState(false);

  const site = sites[at]!;
  const sample = findSample(site.sample);
  const canGoLive = site.url.startsWith("https:");
  const showLive = canGoLive && (live || !site.image);
  const move = (by: number) => { setAt((at + by + sites.length) % sites.length); setLive(false); };

  useEffect(() => { dialog.current!.showModal(); }, []);
  const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };

  return (
    <dialog ref={dialog} class="present" aria-label="Showing websites" onClose={onClose} onKeyDown={onKey}>
      <div class={`screen${phone ? " phone" : ""}`} key={`${site.id}${showLive}`}>
        {showLive ? <iframe src={site.url} title={site.name} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerpolicy="no-referrer" />
          : site.image ? <div class="scroller"><img src={imageUrl(site.image)} alt={`Screenshot of ${site.name}`} /></div>
          : sample ? <div class="sample-holder"><Sample site={sample} /></div>
          : <span class="name-card">{site.name}</span>}
      </div>
      <div class="caption">
        <div>
          <h2>{site.name}</h2>
          <p class="soft">{domains.find((d) => d.id === site.domain)?.name}{site.sample && ". Sample"}{site.note && `. ${site.note}`}</p>
          {showLive && <p class="soft small">Blank? Some websites do not allow this. Use Open website.</p>}
        </div>
        <div class="chips">
          <button type="button" class="chip wide-only" aria-pressed={phone} onClick={() => setPhone(!phone)}>Phone size</button>
          {canGoLive && site.image && <button type="button" class="chip" aria-pressed={live} onClick={() => setLive(!live)}>Live website</button>}
          {site.url && <a class="chip" href={site.url} target="_blank" rel="noopener noreferrer">Open website</a>}
        </div>
        <div class="caption-moves">
          <button type="button" class="chip" onClick={() => move(-1)} disabled={sites.length < 2}>Back</button>
          <span>{at + 1} of {sites.length}</span>
          <button type="button" class="chip" onClick={() => move(1)} disabled={sites.length < 2}>Next</button>
          <button type="button" class="button small" onClick={() => dialog.current!.close()}>Close</button>
        </div>
      </div>
    </dialog>
  );
}
