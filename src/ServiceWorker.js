// ServiceWorker.js: lets the app open without internet.
// It runs apart from the app, only in the published version (npm run build).
//
//   with internet    -> get the newest file from GitHub Pages and keep a copy
//   without internet -> use the copy kept in the cache
//
// The build changes the names of the files every time (index-Dg99by1H.js),
// so the list of files is not written here: vite.config.js replaces the two
// texts below ("BUILT_FILES" and "BUILD_ID") when it builds the app.

const built_files = "BUILT_FILES";
const app_files = [
  "./",
  "./manifest.json",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  ...built_files,
];

// Each build has its own cache. The original TrevoFinance is on the same
// website, so every cache of this app starts with this name, to tell them apart.
const cache_name_start = "TrevoFinance-React-";
const cache_name = cache_name_start + "BUILD_ID";

// 1. Install: save a copy of every file.
self.addEventListener("install", (install_event) => {
  install_event.waitUntil(saveAppFiles());
  self.skipWaiting(); // start working right away
});

async function saveAppFiles() {
  const app_cache = await caches.open(cache_name);
  // "reload" = ask the website, not the browser's own (maybe old) copy
  await app_cache.addAll(
    app_files.map((app_file) => new Request(app_file, { cache: "reload" })),
  );
}

// 2. Activate: delete the copies of older builds of this app.
self.addEventListener("activate", (activate_event) => {
  activate_event.waitUntil(deleteOldCaches());
});

async function deleteOldCaches() {
  const all_names = await caches.keys();
  const old_names = all_names.filter(
    (name) => name.startsWith(cache_name_start) && name !== cache_name,
  );
  await Promise.all(old_names.map((old_name) => caches.delete(old_name)));
  await self.clients.claim();
}

// 3. Fetch: every time the app asks for a file.
self.addEventListener("fetch", (fetch_event) => {
  if (fetch_event.request.method !== "GET") return;
  fetch_event.respondWith(getFile(fetch_event.request));
});

async function getFile(request) {
  const app_cache = await caches.open(cache_name);
  try {
    const network_response = await fetch(request);
    if (network_response.ok) {
      await app_cache.put(request, network_response.clone());
    }
    return network_response;
  } catch (network_error) {
    // No internet: the saved copy
    const saved_response = await app_cache.match(request, {
      ignoreSearch: true,
    });
    if (saved_response) return saved_response;
    // Opening the app at another address: show the app anyway
    if (request.mode === "navigate") return app_cache.match("./");
    throw network_error;
  }
}
