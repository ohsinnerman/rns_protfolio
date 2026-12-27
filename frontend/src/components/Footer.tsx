import { Link } from "wouter-preact";
import { useContent } from "../content/Content";
import { BRAND, COMPANY } from "../lib/brand";
import { callLink, whatsappLink } from "../lib/phone";
import { FEATURED } from "../samples/data";

export function Footer() {
  const { contact } = useContent();
  const anyContact = contact.phone || contact.whatsapp || contact.email || contact.address;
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
        {anyContact && (
          <address>
            {contact.phone && <a href={callLink(contact.phone)}>Call {contact.phone}</a>}
            {contact.whatsapp && <a href={whatsappLink(contact.whatsapp)}>WhatsApp {contact.whatsapp}</a>}
            {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
            {contact.address && <span>{contact.address}</span>}
          </address>
        )}
        <p>{COMPANY}, Karnataka, India. <a href="/admin">Team login</a></p>
      </div>
    </footer>
  );
}
