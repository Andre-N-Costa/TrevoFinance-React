// Main.jsx: the first file that runs. It applies the saved settings and tells
// React to draw <App /> inside <div id="root"> of index.html.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { applySettings, loadSettings } from "./Settings.js";
import "./Styles.css";

// Theme, colour and language, before anything is drawn
applySettings(loadSettings());

const root_element = document.getElementById("root");

createRoot(root_element).render(
  // StrictMode only adds extra checks while developing (npm run dev)
  <StrictMode>
    <App />
  </StrictMode>,
);

// Lets the app open without internet (see ServiceWorker.js).
// PROD = only in the published version, not while developing.
// BASE_URL = "/TrevoFinance-React/", from vite.config.js.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register(
    `${import.meta.env.BASE_URL}ServiceWorker.js`,
  );
}
