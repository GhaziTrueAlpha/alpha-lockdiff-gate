#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const { parseLockfile } = require("./lockfile");
const { diffPackages, summarize } = require("./diff");
const { evaluatePolicy } = require("./policy");
const { renderText, renderJson } = require("./report");

const USAGE = [
  "Usage: node src/cli.js <old-lock.json> <new-lock.json> [options]",
  "",
  "Options:",
  "  --block-host <host>       Fail when a changed package resolves from host (repeatable)",
  "  --fail-on-major           Fail on major version bumps",
  "  --fail-on-downgrade       Fail on version downgrades",
  "  --require-integrity       Fail when a changed package has no integrity hash",
  "  --fail-on-changes         Fail on any dependency change",
  "  --json                    Print a JSON report",
  "  -h, --help                Show this help"
].join("\n");

function parseArgs(argv) {
  const options = {
    blockedHosts: [], failOnMajor: false, failOnDowngrade: false, requireIntegrity: false,
    failOnChanges: false, json: false, help: false, files: []
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") options.json = true;
    else if (arg === "--fail-on-major") options.failOnMajor = true;
    else if (arg === "--fail-on-downgrade") options.failOnDowngrade = true;
    else if (arg === "--require-integrity") options.requireIntegrity = true;
    else if (arg === "--fail-on-changes") options.failOnChanges = true;
    else if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg === "--block-host") {
      if (i + 1 >= argv.length) throw new Error("--block-host requires a value");
      options.blockedHosts.push(argv[++i]);
    } else if (arg.startsWith("--block-host=")) {
      const value = arg.slice("--block-host=".length);
      if (!value) throw new Error("--block-host requires a value");
      options.blockedHosts.push(value);
    } else if (arg.startsWith("-")) {
      throw new Error("unknown option: " + arg);
    } else {
      options.files.push(arg);
    }
  }
  if (!options.help && options.files.length !== 2) {
    throw new Error("expected <old-lock.json> and <new-lock.json>");
  }
  return options;
}

function run(argv, io = { stdout: process.stdout, stderr: process.stderr }) {
  let options;
  try {
    options = parseArgs(argv);
  } catch (err) {
    io.stderr.write("error: " + err.message + "\n");
    return 2;
  }
  if (options.help) {
    io.stdout.write(USAGE + "\n");
    return 0;
  }
  try {
    const oldText = fs.readFileSync(options.files[0], "utf8");
    const newText = fs.readFileSync(options.files[1], "utf8");
    const before = parseLockfile(oldText, options.files[0]);
    const after = parseLockfile(newText, options.files[1]);
    const changes = diffPackages(before, after);
    const summary = summarize(changes);
    const violations = evaluatePolicy(changes, options);
    const failed = violations.length > 0 || (options.failOnChanges && changes.length > 0);
    const exitCode = failed ? 1 : 0;
    const report = { summary, changes, violations, failed, exitCode };
    io.stdout.write((options.json ? renderJson(report) : renderText(report)) + "\n");
    return exitCode;
  } catch (err) {
    io.stderr.write("error: " + err.message + "\n");
    return 2;
  }
}

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2));
}

module.exports = { run, parseArgs };
