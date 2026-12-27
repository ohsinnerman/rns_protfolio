import { createContext, type ComponentChildren } from "preact";
import { useContext, useEffect, useState } from "preact/hooks";
import { api } from "../lib/api";
import { complete, DEFAULTS, type Content } from "./defaults";

const Current = createContext<Content>(DEFAULTS);
export const useContent = () => useContext(Current);

/** Shows the text the page was built with, then swaps in anything the admin changed since. */
export function ContentProvider({ built, children }: { built: Partial<Content> | null; children: ComponentChildren }) {
  const [content, setContent] = useState(() => complete(built));
  useEffect(() => {
    api<{ content: Partial<Content> | null }>("/content")
      .then(({ content: saved }) => { if (JSON.stringify(saved) !== JSON.stringify(built)) setContent(complete(saved)); })
      .catch(() => { /* the built text is fine */ });
  }, []);
  return <Current.Provider value={content}>{children}</Current.Provider>;
}

/** The text baked into the page by scripts/prerender.mjs. */
export function builtContent(): Partial<Content> | null {
  try { return JSON.parse(document.getElementById("content")?.textContent || "null"); } catch { return null; }
}
