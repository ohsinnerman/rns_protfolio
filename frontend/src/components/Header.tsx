import { useEffect, useState } from "preact/hooks";
import { Link, useLocation } from "wouter-preact";
import { BRAND } from "../lib/brand";
import { useLook } from "../lib/look";

const LINKS = [["/websites", "Websites"], ["/how-we-work", "How we work"], ["/about", "About"]] as const;

export function LookButton() {
  const [look, change] = useLook();
  return (
    <button type="button" class="icon-button" onClick={change} aria-label={look === "dark" ? "Switch to the light look" : "Switch to the dark look"}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M10 2.4a7.6 7.6 0 0 1 0 15.2z" fill="currentColor" /></svg>
    </button>
  );
}

export function Header() {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 30);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("keydown", onKey);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("keydown", onKey); };
  }, []);

  return (
    <header class={`header${scrolled || open ? " solid" : ""}`}>
      <Link href="/" class="wordmark">{BRAND}</Link>
      <nav id="menu" class={open ? "open" : ""} aria-label="Main">
        {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <LookButton />
      <Link href="/book" class="button small">Book a demo</Link>
      <button type="button" class="icon-button menu-button" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d={open ? "M4 4l12 12M16 4L4 16" : "M2 7h16M2 13h16"} stroke="currentColor" stroke-width="1.8" /></svg>
      </button>
    </header>
  );
}
