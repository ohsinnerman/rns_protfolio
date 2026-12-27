// Runs before the page is drawn, so a visitor who chose the light look never sees a dark flash.
try {
  if (localStorage.getItem("rns-look") === "light") {
    document.documentElement.dataset.look = "light";
    document.querySelector('meta[name="theme-color"]').content = "#ffffff";
  }
} catch {}
