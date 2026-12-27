import { Closing } from "../components/Closing";

const STEPS = [
  ["Demo", "We open websites close to your business and walk through them with you. You tell us what you like, what you do not, and what yours must do.", "You leave with a clear yes, no or not yet."],
  ["Plan", "We write down every page, what goes on it and what we need from you: logo, photos, prices.", "You leave with a quotation you can compare."],
  ["Design", "You see the home page first, on a computer and on a phone. We change it until it feels like your business.", "You leave with a look you have agreed to."],
  ["Build", "We make the real pages and send you a link each week. Two people read every change before it goes in.", "You leave with a website you can open and press."],
  ["Launch", "We put it on your domain, check it on real phones and show you how to ask for changes.", "You leave with a website you can send to anyone."],
] as const;

const QUESTIONS = [
  ["Do I need an account to see your portfolio?", "No. Book a demo and we open the websites for you on the call."],
  ["I already have a website. Can you redo it?", "Yes. Bring the link to the demo. We keep what works and rebuild the rest."],
  ["I do not have photos or text. Is that a problem?", "No. We help you write the pages and tell you which photos to take."],
  ["Can people buy or book on the website?", "Yes. Shops, table bookings and appointment requests can all be part of it."],
  ["What does it cost?", "It depends on the pages you need, so the price comes with the written plan after the demo."],
] as const;

export function HowWeWork() {
  return (
    <>
      <section class="steps" data-pose="steps">
        <div class="hero low"><div class="inner"><h1>One step, then the next</h1><p>You always know what we are making this week and what comes after it.</p></div></div>
        <ol>{STEPS.map(([title, what, leave]) => <li key={title}><h2>{title}</h2><p>{what}</p><p class="soft">{leave}</p></li>)}</ol>
      </section>

      <section class="solid band pad">
        <div class="inner questions">
          <h2>Before you book</h2>
          <div>{QUESTIONS.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <Closing title="The first move is a call" />
    </>
  );
}
