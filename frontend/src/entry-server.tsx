import { renderToString } from "preact-render-to-string";
import { Router } from "wouter-preact";
import { App } from "./App";
import { ContentProvider } from "./content/Content";
import type { Content } from "./content/defaults";
export { PAGES } from "./lib/brand";

export const render = (path: string, content: Partial<Content> | null) =>
  renderToString(<Router ssrPath={path}><ContentProvider built={content}><App /></ContentProvider></Router>);
