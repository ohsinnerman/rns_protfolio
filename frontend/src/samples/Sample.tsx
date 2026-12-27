import { useId } from "preact/hooks";
import type { CSSProperties } from "preact";
import type { SampleSite } from "./data";
import "./sample.css";

/** One made-up website in a browser frame. It lays itself out from its own width, so it works at any size. */
export function Sample({ site }: { site: SampleSite }) {
  // gradients need ids of their own when the same drawing is on the page twice
  const own = useId().replace(/\W/g, "");
  const style = {
    "--page": site.colors.page,
    "--page-ink": site.colors.ink,
    "--page-button": site.colors.button,
    "--page-button-ink": site.colors.buttonInk,
    "--page-font": site.font,
  } as CSSProperties;

  return (
    <div class={`sample sample-${site.id}`} role="img" aria-label={`Sample website for ${site.name}`} style={style}>
      <div class="sample-bar"><i /><i /><i /><span>{site.address}</span></div>
      <div class="sample-page">
        <svg viewBox="0 0 1200 640" preserveAspectRatio="xMaxYMax slice" dangerouslySetInnerHTML={{ __html: site.art.replaceAll("g-", `${own}-`) }} />
        <div class="sample-text">
          <div class="sample-menu"><b>{site.name}</b>{site.menu.map((item) => <span key={item}>{item}</span>)}</div>
          <strong>{site.heading}</strong>
          <p>{site.line}</p>
          <em>{site.button}</em>
          <div class="sample-chips">
            {site.chips.map((chip) => <span key={chip}>{chip}</span>)}
            {site.swatches.map((color) => <i key={color} style={{ background: color }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The full computer-size sample, shrunk to fill a card. */
export function SampleThumb({ site }: { site: SampleSite }) {
  return <div class="sample-thumb"><Sample site={site} /></div>;
}
