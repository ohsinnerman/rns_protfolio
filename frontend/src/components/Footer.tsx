import { Link } from "wouter-preact";
import { BRAND, COMPANY } from "../lib/brand";
import { FEATURED } from "../samples/data";

export function Footer() {
  return (
    <footer class="footer">
      <div class="inner footer-grid">
        <strong>{BRAND}</strong>
        <ul>
          <li><Link href="/">Home</Link></li>
          <li><Link href="/how-we-work">How we work</Link></li>
          <li><Link href="/about">About</Link></li>
          <li><Link href="/book">Book a demo</Link></li>
          <li><Link href="/book?ask">Ask a question</Link></li>
        </ul>
        <ul>{FEATURED.map((s) => <li key={s.id}><Link href={`/websites#${s.id}`}>{s.plural}</Link></li>)}</ul>
        <p>{COMPANY}, Karnataka, India. <a href="/admin">Team login</a></p>
      </div>
    </footer>
  );
}
