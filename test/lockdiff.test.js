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


const { evaluatePolicy } = require("../src/policy");
const { spawnSync } = require("node:child_process");
const cli = path.join(__dirname, "..", "src", "cli.js");

test("evaluates registry, integrity, major, and downgrade policies", () => {
  const changes = diffPackages(load("old-lock.json"), load("new-lock.json"));
  const violations = evaluatePolicy(changes, {
    blockedHosts: ["mirror.example.test"], requireIntegrity: true, failOnMajor: true, failOnDowngrade: true
  });
  assert.deepEqual(violations.map((item) => item.code).sort(), [
    "blocked-host", "major-bump", "missing-integrity", "missing-integrity", "version-downgrade"
  ]);
});

test("CLI emits JSON and enforces policy flags", () => {
  const args = [
    cli, path.join(fixtures, "old-lock.json"), path.join(fixtures, "new-lock.json"),
    "--json", "--block-host", "mirror.example.test", "--require-integrity", "--fail-on-major", "--fail-on-downgrade"
  ];
  const result = spawnSync(process.execPath, args, { encoding: "utf8" });
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  assert.equal(report.summary.total, 4);
  assert.equal(report.failed, true);
  assert.equal(report.violations.length, 5);
});

test("CLI fails on changes when requested and passes for identical lockfiles", () => {
  const oldPath = path.join(fixtures, "old-lock.json");
  const newPath = path.join(fixtures, "new-lock.json");
  let result = spawnSync(process.execPath, [cli, oldPath, newPath, "--fail-on-changes"], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /Gate: FAIL/);
  result = spawnSync(process.execPath, [cli, oldPath, oldPath], { encoding: "utf8" });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /No dependency changes/);
});


test("CLI reports usage and malformed lockfile errors with exit code 2", () => {
  const oldPath = path.join(fixtures, "old-lock.json");
  const newPath = path.join(fixtures, "new-lock.json");
  let result = spawnSync(process.execPath, [cli, oldPath], { encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /expected/);
  result = spawnSync(process.execPath, [cli, path.join(fixtures, "not-json.lock"), oldPath], { encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /invalid JSON/);
  result = spawnSync(process.execPath, [cli, oldPath, newPath, "--block-host=mirror.example.test", "--require-integrity", "--json"], { encoding: "utf8" });
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  assert.ok(report.violations.some((item) => item.code === "missing-integrity" && item.name === "legacy"));
});
