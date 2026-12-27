import { useEffect } from "preact/hooks";
import { Closing } from "../components/Closing";
import { FEATURED } from "../samples/data";
import { Sample } from "../samples/Sample";
import { tellTiles } from "../tiles/stage";

const INCLUDED = [
  ["A design of its own", "Colours, type and pictures chosen for your business."],
  ["A phone version that works", "Most visitors will open it there first."],
  ["A way to reach you", "An enquiry form, a call button and WhatsApp."],
  ["Your own domain", "We connect it and take care of the hosting."],
  ["A basic search setup", "So Google can read your pages and show them."],
  ["Changes after launch", "New photos, new prices, a new page when you need one."],
] as const;

export function Websites() {
  useEffect(() => () => tellTiles({ selected: 0 }), []);
  return (
    <>
      <section class="hero low" data-pose="list" data-turn>
        <div class="inner">
          <h1 class="intro">We make websites for all kinds of business. Start with yours.</h1>
          <ul class="big-links">
            {FEATURED.map((s, i) => (
              <li key={s.id}><a href={`#${s.id}`} onPointerEnter={() => tellTiles({ selected: i })} onFocus={() => tellTiles({ selected: i })}>{s.plural}</a></li>
            ))}
          </ul>
        </div>
      </section>

      <section class="solid pad">
        <div class="inner samples">
          {FEATURED.map((s) => (
            <article key={s.id} id={s.id}>
              <Sample site={s} />
              <h2>{s.plural}</h2>
              <ul>{s.includes.map((line) => <li key={line}>{line}</li>)}</ul>
            </article>
          ))}
          <p class="soft">These six are samples for businesses we made up. The websites we have built are shown in the demo.</p>
        </div>
      </section>

      <section class="solid flood pad">
        <div class="inner included">
          <h2>Every website comes with</h2>
          <dl>{INCLUDED.map(([title, line]) => <div key={title}><dt>{title}</dt><dd>{line}</dd></div>)}</dl>
        </div>
      </section>

      <Closing title="See the real ones in a demo" />
    </>
  );
}
