import { hydrate, render } from "preact";
import "./styles/fonts.css";
import "./styles/site.css";

const root = document.getElementById("app")!;

if (location.pathname.startsWith("/admin")) {
  // the admin page is a separate download, so visitors never fetch it
  void import("./admin/Admin").then(({ Admin }) => { root.textContent = ""; render(<Admin />, root); });
} else {
  void import("./App").then(({ App }) => {
    if (root.firstElementChild) hydrate(<App />, root);
    else render(<App />, root);
  });
}
