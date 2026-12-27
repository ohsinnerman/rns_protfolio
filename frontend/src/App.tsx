import { useEffect } from "preact/hooks";
import { Link, Route, Switch, useLocation } from "wouter-preact";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { PAGES } from "./lib/brand";
import { About } from "./pages/About";
import { Book } from "./pages/Book";
import { Home } from "./pages/Home";
import { HowWeWork } from "./pages/HowWeWork";
import { Websites } from "./pages/Websites";
import { TileCanvas } from "./tiles/TileCanvas";

function useScroll() {
  useEffect(() => {
    // wouter announces its own navigation with this event. The back button keeps the browser's own scroll position.
    const go = () => requestAnimationFrame(() => {
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
      else scrollTo(0, 0);
    });
    addEventListener("pushState", go);
    return () => removeEventListener("pushState", go);
  }, []);
}

export function App() {
  const [path] = useLocation();
  useScroll();
  useEffect(() => { document.title = (PAGES[path] ?? PAGES["/"]!).title; }, [path]);

  return (
    <>
      <a class="skip" href="#main">Skip to the page</a>
      <TileCanvas />
      <Header />
      <main id="main" key={path}>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/websites" component={Websites} />
          <Route path="/how-we-work" component={HowWeWork} />
          <Route path="/about" component={About} />
          <Route path="/book" component={Book} />
          <Route>
            <section class="closing" data-pose="close"><div class="inner"><h1>This page is not here</h1><Link href="/" class="button">Go to the home page</Link></div></section>
          </Route>
        </Switch>
      </main>
      <Footer />
    </>
  );
}
