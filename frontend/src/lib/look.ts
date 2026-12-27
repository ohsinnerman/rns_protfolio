import { useEffect, useState } from "preact/hooks";
import { tellTiles, type Look } from "../tiles/stage";

const read = (): Look => (typeof document !== "undefined" && document.documentElement.dataset.look === "light" ? "light" : "dark");

/** The dark or light look. The choice is remembered on this device. */
export function useLook(): [Look, () => void] {
  const [look, setLook] = useState<Look>("dark");
  useEffect(() => { const saved = read(); setLook(saved); tellTiles({ look: saved }); }, []);
  const change = () => {
    const next = read() === "dark" ? "light" : "dark";
    document.documentElement.dataset.look = next;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = next === "dark" ? "#0a1250" : "#ffffff";
    try { localStorage.setItem("rns-look", next); } catch { /* private browsing */ }
    setLook(next);
    tellTiles({ look: next });
  };
  return [look, change];
}
