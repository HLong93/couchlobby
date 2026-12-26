/* CouchLobby 14.0 — Progressive Lazy Bundle Loader
 * Zero-overhead no-op in single-file offline play-100.html; dynamic chunk loader
 * when window.__CL_LAZY_MANIFEST__ is provided by the split production build.
 */
(function (root) {
  "use strict";

  const scriptPromises = new Map();
  let decksPromise = null;
  let prefetchScheduled = false;

  function getManifest() {
    const m = root && root.__CL_LAZY_MANIFEST__;
    return m && typeof m === "object" ? m : null;
  }

  function loadScript(url) {
    if (!url || typeof url !== "string") return Promise.resolve(false);
    if (scriptPromises.has(url)) return scriptPromises.get(url);

    const p = new Promise(function (resolve, reject) {
      if (typeof document === "undefined" || !document.head) {
        resolve(true);
        return;
      }
      const existing = document.querySelector('script[data-cl-src="' + url.replace(/"/g, '\\"') + '"]');
      if (existing && existing.getAttribute("data-cl-loaded") === "1") {
        resolve(true);
        return;
      }
      const el = document.createElement("script");
      el.src = url;
      el.async = true;
      el.setAttribute("data-cl-src", url);
      el.onload = function () {
        el.setAttribute("data-cl-loaded", "1");
        resolve(true);
      };
      el.onerror = function () {
        scriptPromises.delete(url);
        reject(new Error("Failed to load script chunk: " + url));
      };
      document.head.appendChild(el);
    });

    scriptPromises.set(url, p);
    return p;
  }

  function engineGroupFor(engineId) {
    const id = String(engineId || "").toUpperCase();
    if (id === "E09") return "daily";
    if (id === "E01" || id === "E02" || id === "E03" || id === "E04" || id === "E05") return "social";
    if (id === "E06" || id === "E07" || id === "E08" || id === "E10") return "tabletop";
    return null;
  }

  function hydrateDict() {
    if (typeof root.__CL_INIT_DICT__ === "function" && root.__CL_DICT_DATA__) {
      root.__CL_INIT_DICT__(root.__CL_DICT_DATA__);
    } else if (typeof root.__CL_INIT_DICT__ === "function" && root.CL_DICT_DATA) {
      root.__CL_INIT_DICT__(root.CL_DICT_DATA);
    }
  }

  function ensureDecks() {
    const m = getManifest();
    if (!m) {
      hydrateDict();
      return Promise.resolve(true);
    }
    const urls = [];
    if (Array.isArray(m.decks)) urls.push.apply(urls, m.decks);
    else if (typeof m.decks === "string") urls.push(m.decks);
    if (Array.isArray(m.dict)) urls.push.apply(urls, m.dict);
    else if (typeof m.dict === "string") urls.push(m.dict);
    if (!urls.length) {
      hydrateDict();
      return Promise.resolve(true);
    }
    if (decksPromise) return decksPromise;

    decksPromise = Promise.all(urls.map(loadScript))
      .then(function () {
        if (typeof root.__CL_MERGE_DECKS__ === "function") {
          root.__CL_MERGE_DECKS__();
        }
        hydrateDict();
        return true;
      })
      .catch(function (err) {
        decksPromise = null;
        throw err;
      });
    return decksPromise;
  }

  function ensureEngine(engineId) {
    const m = getManifest();
    if (!m) return Promise.resolve(true);
    if (engineId && root.CL_ENGINES && root.CL_ENGINES[engineId]) {
      return Promise.resolve(true);
    }
    const group = engineGroupFor(engineId);
    const engMap = m.engines && typeof m.engines === "object" ? m.engines : null;
    const url = group && engMap ? engMap[group] : null;
    if (!url) return Promise.resolve(true);
    return loadScript(url);
  }

  function ensureForGame(game) {
    const m = getManifest();
    if (!m) return Promise.resolve(true);
    const engineId = game && typeof game === "object" ? game.engine : game;
    return Promise.all([ensureDecks(), ensureEngine(engineId)]).then(function () {
      return true;
    });
  }

  function prefetchAllIdle() {
    const m = getManifest();
    if (!m || prefetchScheduled) return Promise.resolve(true);
    prefetchScheduled = true;

    return new Promise(function (resolve) {
      function run() {
        const tasks = [ensureDecks()];
        const engMap = m.engines && typeof m.engines === "object" ? m.engines : {};
        Object.keys(engMap).forEach(function (k) {
          if (engMap[k]) tasks.push(loadScript(engMap[k]));
        });
        Promise.all(tasks)
          .then(function () { resolve(true); })
          .catch(function () { resolve(false); });
      }
      if (typeof root.requestIdleCallback === "function") {
        root.requestIdleCallback(run, { timeout: 2200 });
      } else {
        setTimeout(run, 1600);
      }
    });
  }

  if (root && typeof root.addEventListener === "function") {
    root.addEventListener("load", function () {
      if (getManifest()) prefetchAllIdle();
    });
  }

  const CL_LOADER = {
    ensureDecks: ensureDecks,
    ensureEngine: ensureEngine,
    ensureForGame: ensureForGame,
    prefetchAllIdle: prefetchAllIdle,
    isLazyMode: function () { return !!getManifest(); },
  };

  if (root) {
    root.CL_LOADER = CL_LOADER;
  }
})(typeof window !== "undefined" ? window : globalThis);
