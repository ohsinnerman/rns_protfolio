import { useEffect, useRef, useState } from "preact/hooks";
import { Link } from "wouter-preact";
import { Closing } from "../components/Closing";
import { BRAND } from "../lib/brand";
import { FIELDS } from "../lib/options";
import { FEATURED } from "../samples/data";
import { Sample } from "../samples/Sample";
import { kindInView } from "../tiles/poses";

const KIND_LINES = ["Trips, dates and one clear enquiry.", "A menu that makes people hungry.", "Admissions, notices, open days.", "Doctors, hours and appointments.", "Products, prices and payment.", "Specs, capacity and quotes."];
const PATH = [
  ["Demo", "We show you websites close to your business. You tell us what yours must do."],
  ["Plan", "You get the list of pages and the price in writing."],
  ["Build", "You see the design first, then the working pages, week by week."],
  ["Launch", "We put it on your domain and stay with it."],
] as const;
const FACE_UP: Record<number, string> = { 3: "#ffdf6b", 12: "#8fb4ff", 20: "#ff4a3d" };

function Kinds() {
  const section = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const onScroll = () => setCurrent(kindInView({ W: innerWidth, H: innerHeight, wide: innerWidth >= 900, box: section.current!.getBoundingClientRect() }));
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  return (
    <section class="kinds" data-pose="kinds" ref={section}>
      <div class="kinds-stage">
        <h2>One pile, any website</h2>
        <ol>{FEATURED.map((s, i) => <li key={s.id} class={i === current ? "on" : ""}><h3>{s.plural}</h3><p>{KIND_LINES[i]}</p></li>)}</ol>
      </div>
    </section>
  );
}

function TryOne() {
  const [chosen, setChosen] = useState(0);
  const [phone, setPhone] = useState(false);
  const site = FEATURED[chosen]!;
  return (
    <section class="solid band pad" id="try">
      <div class="inner try">
        <div>
          <h2>Try one on</h2>
          <p class="soft">Choose a type of business and see how different its website should be. Samples, for businesses we made up.</p>
          <div class="picker" role="group" aria-label="Type of business">
            {FEATURED.map((s, i) => <button type="button" key={s.id} aria-pressed={i === chosen} onClick={() => setChosen(i)}>{s.kind}</button>)}
          </div>
        </div>
        <div>
          <div class={`frame${phone ? " phone" : ""}`} key={site.id}><Sample site={site} /></div>
          <div class="chips centre size-switch" role="group" aria-label="Screen">
            <button type="button" class="chip" aria-pressed={!phone} onClick={() => setPhone(false)}>Computer</button>
            <button type="button" class="chip" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <>
      <section class="hero" data-pose="hero" data-turn>
        <div class="inner">
          <h1>Every pixel finds its place</h1>
          <div class="hero-row">
            <p>{BRAND} designs and builds websites for travel companies, restaurants, schools, clinics, shops and factories.</p>
            <div class="actions"><Link href="/book" class="button">Book a demo</Link><Link href="/websites" class="link">See the kinds we make</Link></div>
          </div>
        </div>
      </section>

      <Kinds />

      <section class="solid flood pad">
        <div class="inner statement">
          <h2>A clinic is not a café</h2>
          <p>So their websites should not look alike. We start with what your customers ask, then design the one website that answers it.</p>
          <Link href="/websites" class="link">See what each kind needs</Link>
        </div>
      </section>

      <TryOne />

      <section class="solid pad">
        <div class="inner">
          <div class="two">
            <h2>Our portfolio stays face down until the demo</h2>
            <div>
              <p class="soft">It is sorted by type of business. Choose yours and we turn those websites over with you, live.</p>
              <h3 class="small-title">I run a business in</h3>
              <div class="chips">{FIELDS.map((f) => <Link key={f} class="chip" href={`/book?for=${encodeURIComponent(f)}`}>{f}</Link>)}</div>
            </div>
          </div>
          <div class="deck" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={FACE_UP[i] ? { background: FACE_UP[i] } : undefined} />)}</div>
        </div>
      </section>

      <section class="solid band pad">
        <div class="inner">
          <h2>Call to live, in four moves</h2>
          <ol class="path">{PATH.map(([title, line]) => <li key={title}><h3>{title}</h3><p>{line}</p></li>)}</ol>
          <Link href="/how-we-work" class="link">See how we work</Link>
        </div>
      </section>

      <Closing title="Yours could be next" />
    </>
  );
}
