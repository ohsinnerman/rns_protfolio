import { useEffect, useRef } from "preact/hooks";

/** The canvas behind the page. Its code loads after the words are readable, so it never holds the page up. */
export function TileCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    let stop: (() => void) | null = null, gone = false;

    const start = async () => {
      const [{ startTiles }] = await Promise.all([import("./scene"), document.fonts?.load('800 40px "Sofia Sans Extra Condensed"').catch(() => [])]);
      if (gone) return;
      stop = startTiles(el);
      document.documentElement.classList.toggle("no-tiles", !stop);
    };
    const restart = () => { stop?.(); void start(); };
    el.addEventListener("webglcontextrestored", restart);

    const wait = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 120));
    wait(() => void start(), { timeout: 600 });
    return () => { gone = true; el.removeEventListener("webglcontextrestored", restart); stop?.(); };
  }, []);

  return <canvas ref={canvas} class="tiles" aria-hidden="true" />;
}
