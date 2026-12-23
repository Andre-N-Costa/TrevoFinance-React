// vite.config.js: settings for Vite, the tool that runs and builds the app.
//   npm run dev   -> opens the app at http://localhost:5173 and reloads on save
//   npm run build -> puts the finished app in the dist/ folder

import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A small Vite plugin, used only by "npm run build". It puts
// src/ServiceWorker.js in dist/, with the names of the files just built:
//   "BUILT_FILES" -> ["./assets/index-Dg99by1H.js", ...]
//   "BUILD_ID"    -> the time of the build, different every time
function addServiceWorker() {
  return {
    name: "add-service-worker",
    apply: "build",
    generateBundle(output_options, bundle) {
      const built_files = Object.keys(bundle).map((file_name) => `./${file_name}`);
      const worker_code = readFileSync("src/ServiceWorker.js", "utf-8")
        .replace('= "BUILT_FILES"', `= ${JSON.stringify(built_files)}`)
        .replace('+ "BUILD_ID"', `+ "${Date.now()}"`);
      this.emitFile({
        type: "asset",
        fileName: "ServiceWorker.js",
        source: worker_code,
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(), // lets Vite understand .jsx files
    addServiceWorker(),
  ],
  // The app lives at https://andre-n-costa.github.io/TrevoFinance-React/
  // so every file path must start with /TrevoFinance-React/
  base: "/TrevoFinance-React/",
});
