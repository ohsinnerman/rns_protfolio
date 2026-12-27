import { hydrate, render } from "preact";
import "./styles/fonts.css";
import "./styles/site.css";

const root = document.getElementById("app")!;

if (location.pathname.startsWith("/admin")) {
  // the admin page is a separate download, so visitors never fetch it
  void import("./admin/Admin").then(({ Admin }) => { root.textContent = ""; render(<Admin />, root); });
} else {
  void Promise.all([import("./App"), import("./content/Content")]).then(([{ App }, { ContentProvider, builtContent }]) => {
    const page = <ContentProvider built={builtContent()}><App /></ContentProvider>;
    if (root.firstElementChild) hydrate(page, root);
    else render(page, root);
  });
}
