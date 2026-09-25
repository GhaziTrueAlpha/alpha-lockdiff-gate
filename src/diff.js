"use strict";

const { parseSemver } = require("./lockfile");

function classifyVersionChange(oldVersion, newVersion) {
  if (oldVersion === newVersion) return "unchanged";
  const before = parseSemver(oldVersion);
  const after = parseSemver(newVersion);
  if (!before || !after) return "unknown";
  if (after.major !== before.major) return after.major > before.major ? "major" : "downgrade";
  if (after.minor !== before.minor) return after.minor > before.minor ? "minor" : "downgrade";
  if (after.patch !== before.patch) return after.patch > before.patch ? "patch" : "downgrade";
  if (before.prerelease !== after.prerelease) {
    if (after.prerelease && !before.prerelease) return "downgrade";
    return "prerelease";
  }
  return "unknown";
}

"use strict";

function changedFields(before, after) {
  const fields = [];
  for (const key of ["name", "version", "resolved", "integrity", "dev", "optional"]) {
    if (before[key] !== after[key]) fields.push(key);
  }
  return fields;
}

function diffPackages(before, after) {
  const changes = [];
  const paths = new Set([...before.packages.keys(), ...after.packages.keys()]);
  for (const installPath of [...paths].sort()) {
    const oldEntry = before.packages.get(installPath);
    const newEntry = after.packages.get(installPath);
    if (!oldEntry) {
      changes.push({ kind: "added", path: installPath, name: newEntry.name, before: null, after: newEntry, fields: ["*"], versionChange: "added" });
    } else if (!newEntry) {
      changes.push({ kind: "removed", path: installPath, name: oldEntry.name, before: oldEntry, after: null, fields: ["*"], versionChange: "removed" });
    } else {
      const fields = changedFields(oldEntry, newEntry);
      if (fields.length) {
        changes.push({ kind: "changed", path: installPath, name: newEntry.name, before: oldEntry, after: newEntry, fields, versionChange: fields.includes("version") ? classifyVersionChange(oldEntry.version, newEntry.version) : "unchanged" });
      }
    }
  }
  return changes;
}

function summarize(changes) {
  const summary = { total: changes.length, added: 0, removed: 0, changed: 0 };
  for (const change of changes) summary[change.kind] += 1;
  return summary;
}

module.exports = { diffPackages, summarize, classifyVersionChange };
