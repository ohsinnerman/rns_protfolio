import type { TryItem } from "../content/defaults";
import { imageUrl } from "../lib/api";
import { findSample, SAMPLES } from "./data";
import { Sample } from "./Sample";

/** One website in the "Try one on" frame: a drawing with the admin's words, or a screenshot. */
export function TryPicture({ item, phone = false }: { item: TryItem; phone?: boolean }) {
  if (item.show === "picture" && item.image)
    return (
      <div class="sample shot">
        <div class="sample-bar"><i /><i /><i /><span>{item.address}</span></div>
        <div class="sample-page"><img src={imageUrl((phone && item.phoneImage) || item.image)} alt={`Website of ${item.name || item.label}`} /></div>
      </div>
    );
  const base = findSample(item.drawing) ?? SAMPLES[0]!;
  const { name, address, menu, heading, line, button, chips, colors } = item;
  return <Sample site={{ ...base, name, address, menu, heading, line, button, chips, colors }} />;
}
