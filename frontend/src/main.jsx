import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
// Self-hosted variable fonts: Mona Sans with its width axis, Martian Mono for measured values.
import "@fontsource-variable/mona-sans/wdth.css";
import "@fontsource-variable/martian-mono";
import App from "./App";
import "./index.css";

// Production pages arrive with their HTML already in #prerender (scripts/prerender.mjs). The app
// renders in #root, hidden, and takes over once this page's content is there, so nothing flickers.
// The page's own <head> tags are rendered by then too, so the built-in ones can go.
function takeOver() {
  const root = document.getElementById("root");
  const finish = () => {
    clearTimeout(giveUp);
    observer.disconnect();
    const prerendered = document.getElementById("prerender");
    if (prerendered?.firstChild) {
      // It's already on screen, so don't fade it in a second time
      root.querySelectorAll(".route-view, .hero-settle").forEach((el) => (el.style.animation = "none"));
    }
    prerendered?.remove();
    document.head.querySelectorAll("[data-prerender]").forEach((tag) => tag.remove());
  };
  const observer = new MutationObserver(() => {
    if (root.querySelector("main h1") && !root.querySelector('main [aria-busy="true"]')) finish();
  });
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-busy"] });
  // If the page's code can't be loaded, keep showing the prerendered page
  const giveUp = setTimeout(() => observer.disconnect(), 60000);
}
takeOver();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>,
);
