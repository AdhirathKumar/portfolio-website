import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
// Self-hosted variable fonts: Mona Sans with its width axis, Martian Mono for measured values.
import "@fontsource-variable/mona-sans/wdth.css";
import "@fontsource-variable/martian-mono";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>,
);
