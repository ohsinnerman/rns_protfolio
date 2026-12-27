import { useEffect, useRef, useState } from "preact/hooks";
import { Link } from "wouter-preact";
import { Closing } from "../components/Closing";
import { useContent } from "../content/Content";
import { FEATURED } from "../samples/data";
import { TryPicture } from "../samples/TryPicture";
import { kindInView } from "../tiles/poses";

const KIND_LINES = ["Trips, dates and one clear enquiry.", "A menu that makes people hungry.", "Admissions, notices, open days.", "Doctors, hours and appointments.", "Products, prices and payment.", "Specs, capacity and quotes."];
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
  const { try: { title, text, items: all } } = useContent();
  const [chosen, setChosen] = useState("");
  const [phone, setPhone] = useState(false);
  const items = all.filter((i) => !i.hidden);
  const item = items.find((i) => i.id === chosen) ?? items[0];
  if (!item) return null;
  return (
    <section class="solid band pad" id="try">
      <div class="inner try">
        <div>
          <h2>{title}</h2>
          <p class="soft">{text}</p>
          <div class="picker" role="group" aria-label="Type of business">
            {items.map((i) => <button type="button" key={i.id} aria-pressed={i === item} onClick={() => setChosen(i.id)}>{i.label}</button>)}
          </div>
        </div>
        <div>
          <div class={`frame${phone ? " phone" : ""}`} key={item.id}><TryPicture item={item} phone={phone} /></div>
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
  const { hero, statement, portfolio, booking, path } = useContent();
  return (
    <>
      <section class="hero" data-pose="hero" data-turn>
        <div class="inner">
          <h1>{hero.title}</h1>
          <div class="hero-row">
            <p>{hero.text}</p>
            <div class="actions"><Link href="/book" class="button">Book a demo</Link><Link href="/websites" class="link">See the kinds we make</Link></div>
          </div>
        </div>
      </section>

      <Kinds />

      <section class="solid flood pad">
        <div class="inner statement">
          <h2>{statement.title}</h2>
          <p>{statement.text}</p>
          <Link href="/websites" class="link">See what each kind needs</Link>
        </div>
      </section>

      <TryOne />

      <section class="solid pad">
        <div class="inner">
          <div class="two">
            <h2>{portfolio.title}</h2>
            <div>
              <p class="soft">{portfolio.text}</p>
              <h3 class="small-title">I run a business in</h3>
              <div class="chips">{booking.fields.map((f) => <Link key={f} class="chip" href={`/book?for=${encodeURIComponent(f)}`}>{f}</Link>)}</div>
            </div>
          </div>
          <div class="deck" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={FACE_UP[i] ? { background: FACE_UP[i] } : undefined} />)}</div>
        </div>
      </section>

      <section class="solid band pad">
        <div class="inner">
          <h2>{path.title}</h2>
          <ol class="path">{path.steps.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
          <Link href="/how-we-work" class="link">See how we work</Link>
        </div>
      </section>

      <Closing title="Yours could be next" />
    </>
  );
}
