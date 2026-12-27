import { renderToString } from "preact-render-to-string";
import { Router } from "wouter-preact";
import { App } from "./App";
export { PAGES } from "./lib/brand";

export const render = (path: string) => renderToString(<Router ssrPath={path}><App /></Router>);
