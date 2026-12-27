import { imageUrl } from "../lib/api";
import { findSample } from "../samples/data";
import { SampleThumb } from "../samples/Sample";
import type { Site } from "./types";

/** What a website looks like in the list: its screenshot, its sample drawing, or just its name. */
export function Preview({ site }: { site: Site }) {
  const sample = findSample(site.sample);
  if (site.image) return <img src={imageUrl(site.image)} alt="" loading="lazy" decoding="async" />;
  if (sample) return <SampleThumb site={sample} />;
  return <span class="name-card">{site.name}</span>;
}
