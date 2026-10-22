"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseLockfile } = require("../src/lockfile");
const { diffPackages, summarize, classifyVersionChange } = require("../src/diff");

const fixtures = path.join(__dirname, "fixtures");

function load(name) {
  return parseLockfile(fs.readFileSync(path.join(fixtures, name), "utf8"), name);
}

test("parses v3 packages and v1 nested dependencies", () => {
  const v3 = load("old-lock.json");
  assert.equal(v3.lockfileVersion, 3);
  assert.equal(v3.packages.get("node_modules/left-pad").name, "left-pad");
  const v1 = parseLockfile(JSON.stringify({
    lockfileVersion: 1,
    dependencies: {
      a: { version: "1.0.0", resolved: "https://registry.npmjs.org/a/-/a-1.0.0.tgz", integrity: "sha1-a", dependencies: { b: { version: "2.0.0", integrity: "sha1-b" } } }
    }
  }));
  assert.equal(v1.packages.get("node_modules/a/node_modules/b").name, "b");
  assert.equal(v1.lockfileVersion, 1);
});

test("classifies added, removed, and changed lock entries", () => {
  const changes = diffPackages(load("old-lock.json"), load("new-lock.json"));
  assert.deepEqual(summarize(changes), { total: 4, added: 1, removed: 1, changed: 2 });
  const byPath = new Map(changes.map((change) => [change.path, change]));
  assert.equal(byPath.get("node_modules/left-pad").versionChange, "major");
  assert.equal(byPath.get("node_modules/legacy").versionChange, "downgrade");
  assert.equal(byPath.get("node_modules/fresh").kind, "added");
  assert.equal(byPath.get("node_modules/removed-pkg").kind, "removed");
});

test("handles prerelease and malformed semver changes", () => {
  assert.equal(classifyVersionChange("1.0.0-alpha.1", "1.0.0"), "prerelease");
  assert.equal(classifyVersionChange("1.0.0", "1.0.0-rc.1"), "downgrade");
  assert.equal(classifyVersionChange("v1.2.3", "1.3.0"), "minor");
  assert.equal(classifyVersionChange("workspace:*", "1.0.0"), "unknown");
});

test("reports metadata-only field changes", () => {
  const before = parseLockfile(JSON.stringify({ packages: { "node_modules/a": { version: "1.0.0", resolved: "https://registry.npmjs.org/a/-/a-1.0.0.tgz", integrity: "sha512-a", dev: false } } }));
  const after = parseLockfile(JSON.stringify({ packages: { "node_modules/a": { version: "1.0.0", resolved: "https://registry.npmjs.org/a/-/a-1.0.0.tgz", integrity: "sha512-a", dev: true } } }));
  const changes = diffPackages(before, after);
  assert.equal(changes.length, 1);
  assert.deepEqual(changes[0].fields, ["dev"]);
  assert.equal(changes[0].versionChange, "unchanged");
});
