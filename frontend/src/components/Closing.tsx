import { Link } from "wouter-preact";

/** The last section of each page: the tiles again, one line and one button. */
export function Closing({ title }: { title: string }) {
  return (
    <section class="closing" data-pose="close" data-turn>
      <div class="inner"><h2>{title}</h2><Link href="/book" class="button">Book a demo</Link></div>
    </section>
  );
}
