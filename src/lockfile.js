"use strict";

function nameFromPath(installPath, entry) {
  if (entry && typeof entry.name === "string" && entry.name) return entry.name;
  const marker = "node_modules/";
  const idx = installPath.lastIndexOf(marker);
  return idx === -1 ? installPath : installPath.slice(idx + marker.length);
}

function normalizeEntry(installPath, name, entry) {
  return {
    path: installPath,
    name,
    version: typeof entry.version === "string" ? entry.version : "",
    resolved: typeof entry.resolved === "string" ? entry.resolved : "",
    integrity: typeof entry.integrity === "string" ? entry.integrity : "",
    dev: Boolean(entry.dev),
    optional: Boolean(entry.optional),
    engines: entry.engines && typeof entry.engines === "object" ? entry.engines : null
  };
}

function parseLockfile(text) {
  const data = JSON.parse(text);
  const out = new Map();
  if (!data.packages || typeof data.packages !== "object") {
    throw new Error("lockfile has no packages map");
  }
  for (const [installPath, entry] of Object.entries(data.packages)) {
    if (!installPath || !entry || typeof entry !== "object") continue;
    out.set(installPath, normalizeEntry(installPath, nameFromPath(installPath, entry), entry));
  }
  return { lockfileVersion: Number(data.lockfileVersion || 2), packages: out };
}

module.exports = { parseLockfile };
