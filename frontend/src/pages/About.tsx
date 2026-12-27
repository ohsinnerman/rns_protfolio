import { Closing } from "../components/Closing";
import { BRAND, COMPANY } from "../lib/brand";

export function About() {
  return (
    <>
      <section class="hero low" data-pose="name" data-turn>
        <div class="inner"><h1>We care about every pixel</h1><p>We are {BRAND}, a small team from Karnataka, India. We design and build websites for businesses of every kind.</p></div>
      </section>

      <section class="solid pad">
        <div class="inner two top">
          <h2>People meet your website before they meet you</h2>
          <div class="reading">
            <p>Someone hears your name and looks you up. In a few seconds they decide whether you seem worth a call.</p>
            <p class="soft">That is the moment we work on. We find out what your customers want to know, put it where they look first and make it feel like you. Then we make sure it opens well on the phone in their hand.</p>
          </div>
        </div>
      </section>

      <section class="solid band pad">
        <div class="inner">
          <h2>How we keep our work straight</h2>
          <div class="habits">
            <div><h3>Two people read every change</h3><p>One of us reviews it first, then the owner of the code. Nothing goes in on one person's word.</p></div>
            <div><h3>Decisions are written down</h3><p>When we choose one way over another, we record why, so nobody has to guess later.</p></div>
            <div><h3>Every week has a plan</h3><p>Work is divided at the start of the week and logged as it is done.</p></div>
          </div>
        </div>
      </section>

      <section class="solid pad">
        <dl class="inner facts">
          <div><dt>Company</dt><dd>{COMPANY}</dd></div>
          <div><dt>Registered</dt><dd>July 2025, Karnataka</dd></div>
          <div><dt>We make</dt><dd>Websites, for every kind of business</dd></div>
        </dl>
      </section>

      <Closing title="Say hello" />
    </>
  );
}
