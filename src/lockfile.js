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

function flattenV1(deps, prefix, out) {
  for (const [name, entry] of Object.entries(deps || {})) {
    if (!entry || typeof entry !== "object") continue;
    const installPath = prefix ? prefix + "/node_modules/" + name : "node_modules/" + name;
    out.set(installPath, normalizeEntry(installPath, name, entry));
    if (entry.dependencies && typeof entry.dependencies === "object") {
      flattenV1(entry.dependencies, installPath, out);
    }
  }
}

function parseLockfile(text) {
  const data = JSON.parse(text);
  const out = new Map();
  if (data.packages && typeof data.packages === "object") {
    for (const [installPath, entry] of Object.entries(data.packages)) {
      if (!installPath || !entry || typeof entry !== "object") continue;
      out.set(installPath, normalizeEntry(installPath, nameFromPath(installPath, entry), entry));
    }
  } else if (data.dependencies && typeof data.dependencies === "object") {
    flattenV1(data.dependencies, "", out);
  } else {
    throw new Error("lockfile has no packages or dependencies map");
  }
  const version = Number(data.lockfileVersion || (data.packages ? 2 : 1));
  return { lockfileVersion: version, packages: out };
}

const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

function parseSemver(value) {
  const match = SEMVER.exec(String(value || "").trim());
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] || ""
  };
}

module.exports = { parseLockfile, parseSemver };
