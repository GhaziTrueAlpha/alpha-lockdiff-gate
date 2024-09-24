#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const { parseLockfile } = require("./lockfile");
const { diffPackages, summarize } = require("./diff");
const { evaluatePolicy } = require("./policy");

function parseArgs(argv) {
  const options = { blockedHosts: [], failOnMajor: false, requireIntegrity: false, failOnChanges: false, files: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--block-host") options.blockedHosts.push(argv[++i] || "");
    else if (arg === "--fail-on-major") options.failOnMajor = true;
    else if (arg === "--require-integrity") options.requireIntegrity = true;
    else if (arg === "--fail-on-changes") options.failOnChanges = true;
    else options.files.push(arg);
  }
  if (options.files.length !== 2) throw new Error("expected old and new lockfile paths");
  return options;
}

function run(argv) {
  const options = parseArgs(argv);
  const before = parseLockfile(fs.readFileSync(options.files[0], "utf8"));
  const after = parseLockfile(fs.readFileSync(options.files[1], "utf8"));
  const changes = diffPackages(before, after);
  const summary = summarize(changes);
  const violations = evaluatePolicy(changes, options);
  console.log("Lockfile diff: " + summary.total + " change(s) (" + summary.added + " added, " + summary.removed + " removed, " + summary.changed + " changed)");
  for (const change of changes) console.log("  " + change.kind + " " + change.path + " [" + change.versionChange + "]");
  for (const violation of violations) console.log("  ! [" + violation.code + "] " + violation.message);
  const failed = violations.length > 0 || (options.failOnChanges && changes.length > 0);
  console.log("Gate: " + (failed ? "FAIL" : "PASS"));
  return failed ? 1 : 0;
}

try {
  process.exitCode = run(process.argv.slice(2));
} catch (err) {
  console.error("error: " + err.message);
  process.exitCode = 2;
}
