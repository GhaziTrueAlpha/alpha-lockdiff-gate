"use strict";

function hostOf(resolved) {
  if (!resolved) return "";
  try {
    return new URL(resolved).hostname.toLowerCase();
  } catch (err) {
    return "";
  }
}

function evaluatePolicy(changes, options = {}) {
  const blocked = new Set((options.blockedHosts || []).map((host) => String(host).toLowerCase()));
  const violations = [];
  for (const change of changes) {
    if (change.kind === "removed") continue;
    const entry = change.after;
    const host = hostOf(entry.resolved);
    if (host && blocked.has(host)) {
      violations.push({ code: "blocked-host", path: change.path, name: entry.name, message: entry.name + " resolves from blocked host " + host });
    }
    if (options.requireIntegrity && !entry.integrity) {
      violations.push({ code: "missing-integrity", path: change.path, name: entry.name, message: entry.name + "@" + entry.version + " has no integrity hash" });
    }
    if (options.failOnMajor && change.versionChange === "major") {
      violations.push({ code: "major-bump", path: change.path, name: entry.name, message: entry.name + " " + change.before.version + " -> " + entry.version + " crosses a major version" });
    }
    if (options.failOnDowngrade && change.versionChange === "downgrade") {
      violations.push({ code: "version-downgrade", path: change.path, name: entry.name, message: entry.name + " " + change.before.version + " -> " + entry.version + " is a downgrade" });
    }
  }
  return violations;
}

module.exports = { evaluatePolicy, hostOf };
